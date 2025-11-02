/**
 * Clients Lambda Handler
 * 
 * Handles all client-related operations:
 * - GET /clients - List all clients
 * - GET /clients/{id} - Get client details
 * - GET /clients/{id}/metrics - Get profitability metrics
 * - POST /clients - Create new client
 * - PUT /clients/{id} - Update client
 * - DELETE /clients/{id} - Delete client
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, DeleteCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import * as AWSXRay from 'aws-xray-sdk-core';

// Wrap DynamoDB client with X-Ray for tracing
const ddbClient = AWSXRay.captureAWSv3Client(new DynamoDBClient({}));
const docClient = DynamoDBDocumentClient.from(ddbClient);

const CLIENTS_TABLE = process.env.CLIENTS_TABLE!;

interface Client {
  clientId: string;
  clientName: string;
  timestamp: number;
  revenue: number;
  cost: number;
  margin: number;
  marginPercent: number;
  industry: string;
  status: 'active' | 'inactive' | 'at-risk';
  createdAt: string;
  updatedAt: string;
}

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  console.log('Event:', JSON.stringify(event, null, 2));

  const httpMethod = event.httpMethod;
  const path = event.path;
  const pathParameters = event.pathParameters;

  // Handle OPTIONS preflight requests
  if (httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: '',
    };
  }

  try {
    // Route based on HTTP method and path
    if (httpMethod === 'GET' && path === '/clients') {
      return await listClients(event);
    } else if (httpMethod === 'GET' && pathParameters?.clientId && path.includes('/metrics')) {
      return await getClientMetrics(pathParameters.clientId);
    } else if (httpMethod === 'GET' && pathParameters?.clientId) {
      return await getClient(pathParameters.clientId);
    } else if (httpMethod === 'POST' && path === '/clients') {
      return await createClient(event);
    } else if (httpMethod === 'PUT' && pathParameters?.clientId) {
      return await updateClient(pathParameters.clientId, event);
    } else if (httpMethod === 'DELETE' && pathParameters?.clientId) {
      return await deleteClient(pathParameters.clientId);
    }

    return {
      statusCode: 404,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Route not found' }),
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ 
        message: 'Internal server error',
        error: error instanceof Error ? error.message : 'Unknown error'
      }),
    };
  }
};

/**
 * List all clients with optional filtering
 */
async function listClients(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const queryParams = event.queryStringParameters || {};
  const status = queryParams.status;
  const limit = parseInt(queryParams.limit || '50');

  const params: any = {
    TableName: CLIENTS_TABLE,
    Limit: limit,
  };

  // Apply filter if status is specified
  if (status) {
    params.FilterExpression = '#status = :status';
    params.ExpressionAttributeNames = { '#status': 'status' };
    params.ExpressionAttributeValues = { ':status': status };
  }

  const result = await docClient.send(new ScanCommand(params));

  // Group by clientId and get latest record for each
  const clientsMap = new Map<string, any>();
  result.Items?.forEach(item => {
    const existing = clientsMap.get(item.clientId);
    if (!existing || item.timestamp > existing.timestamp) {
      clientsMap.set(item.clientId, item);
    }
  });

  const clients = Array.from(clientsMap.values());

  return {
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify({
      clients,
      count: clients.length,
    }),
  };
}

/**
 * Get a specific client by ID
 */
async function getClient(clientId: string): Promise<APIGatewayProxyResult> {
  // Query to get the latest record for this client
  const result = await docClient.send(new QueryCommand({
    TableName: CLIENTS_TABLE,
    KeyConditionExpression: 'clientId = :clientId',
    ExpressionAttributeValues: {
      ':clientId': clientId,
    },
    ScanIndexForward: false, // Sort descending by timestamp
    Limit: 1,
  }));

  if (!result.Items || result.Items.length === 0) {
    return {
      statusCode: 404,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Client not found' }),
    };
  }

  return {
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify(result.Items[0]),
  };
}

/**
 * Get profitability metrics for a client
 */
async function getClientMetrics(clientId: string): Promise<APIGatewayProxyResult> {
  // Get historical data for the client
  const result = await docClient.send(new QueryCommand({
    TableName: CLIENTS_TABLE,
    KeyConditionExpression: 'clientId = :clientId',
    ExpressionAttributeValues: {
      ':clientId': clientId,
    },
    ScanIndexForward: false, // Most recent first
    Limit: 12, // Last 12 months
  }));

  if (!result.Items || result.Items.length === 0) {
    return {
      statusCode: 404,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Client not found' }),
    };
  }

  const items = result.Items;
  const latest = items[0];

  // Calculate aggregate metrics
  const totalRevenue = items.reduce((sum, item) => sum + (item.revenue || 0), 0);
  const totalCost = items.reduce((sum, item) => sum + (item.cost || 0), 0);
  const avgMargin = totalRevenue - totalCost;
  const avgMarginPercent = totalRevenue > 0 ? (avgMargin / totalRevenue) * 100 : 0;

  // Calculate trend (comparing first vs last month)
  const revenueGrowth = items.length > 1 
    ? ((latest.revenue - items[items.length - 1].revenue) / items[items.length - 1].revenue) * 100 
    : 0;

  const metrics = {
    clientId,
    clientName: latest.clientName,
    current: {
      revenue: latest.revenue,
      cost: latest.cost,
      margin: latest.margin,
      marginPercent: latest.marginPercent,
    },
    aggregate: {
      totalRevenue,
      totalCost,
      avgMargin,
      avgMarginPercent,
    },
    trends: {
      revenueGrowth,
      months: items.length,
    },
    history: items.map(item => ({
      timestamp: item.timestamp,
      date: new Date(item.timestamp).toISOString(),
      revenue: item.revenue,
      cost: item.cost,
      margin: item.margin,
    })),
  };

  return {
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify(metrics),
  };
}

/**
 * Create a new client
 */
async function createClient(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  if (!event.body) {
    return {
      statusCode: 400,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Request body is required' }),
    };
  }

  const data = JSON.parse(event.body);
  const timestamp = Date.now();
  
  const client: Client = {
    clientId: uuidv4(),
    clientName: data.clientName,
    timestamp,
    revenue: data.revenue || 0,
    cost: data.cost || 0,
    margin: (data.revenue || 0) - (data.cost || 0),
    marginPercent: data.revenue > 0 ? (((data.revenue - data.cost) / data.revenue) * 100) : 0,
    industry: data.industry || 'Unknown',
    status: data.status || 'active',
    createdAt: new Date(timestamp).toISOString(),
    updatedAt: new Date(timestamp).toISOString(),
  };

  await docClient.send(new PutCommand({
    TableName: CLIENTS_TABLE,
    Item: client,
  }));

  return {
    statusCode: 201,
    headers: corsHeaders(),
    body: JSON.stringify(client),
  };
}

/**
 * Update an existing client
 */
async function updateClient(clientId: string, event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  if (!event.body) {
    return {
      statusCode: 400,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Request body is required' }),
    };
  }

  const data = JSON.parse(event.body);
  const timestamp = Date.now();

  // Get the existing client to merge data
  const existing = await docClient.send(new QueryCommand({
    TableName: CLIENTS_TABLE,
    KeyConditionExpression: 'clientId = :clientId',
    ExpressionAttributeValues: { ':clientId': clientId },
    ScanIndexForward: false,
    Limit: 1,
  }));

  if (!existing.Items || existing.Items.length === 0) {
    return {
      statusCode: 404,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Client not found' }),
    };
  }

  const oldClient = existing.Items[0];
  const revenue = data.revenue !== undefined ? data.revenue : oldClient.revenue;
  const cost = data.cost !== undefined ? data.cost : oldClient.cost;

  const updatedClient: Client = {
    ...oldClient,
    ...data,
    clientId,
    timestamp,
    revenue,
    cost,
    margin: revenue - cost,
    marginPercent: revenue > 0 ? ((revenue - cost) / revenue) * 100 : 0,
    updatedAt: new Date(timestamp).toISOString(),
  };

  await docClient.send(new PutCommand({
    TableName: CLIENTS_TABLE,
    Item: updatedClient,
  }));

  return {
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify(updatedClient),
  };
}

/**
 * Delete a client (soft delete by marking inactive)
 */
async function deleteClient(clientId: string): Promise<APIGatewayProxyResult> {
  // Get current client
  const result = await docClient.send(new QueryCommand({
    TableName: CLIENTS_TABLE,
    KeyConditionExpression: 'clientId = :clientId',
    ExpressionAttributeValues: { ':clientId': clientId },
    ScanIndexForward: false,
    Limit: 1,
  }));

  if (!result.Items || result.Items.length === 0) {
    return {
      statusCode: 404,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Client not found' }),
    };
  }

  // Soft delete by updating status
  const client = result.Items[0];
  client.status = 'inactive';
  client.timestamp = Date.now();
  client.updatedAt = new Date().toISOString();

  await docClient.send(new PutCommand({
    TableName: CLIENTS_TABLE,
    Item: client,
  }));

  return {
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify({ message: 'Client deleted successfully' }),
  };
}

/**
 * CORS headers
 */
function corsHeaders() {
  return {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  };
}
