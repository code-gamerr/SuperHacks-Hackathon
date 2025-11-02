/**
 * Budgets Lambda Handler
 * 
 * Manages departmental budgets and spend tracking:
 * - GET /budgets - List all budgets
 * - GET /budgets/{id} - Get budget details
 * - POST /budgets - Create new budget
 * - PUT /budgets/{id} - Update budget
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import * as AWSXRay from 'aws-xray-sdk-core';

const ddbClient = AWSXRay.captureAWSv3Client(new DynamoDBClient({}));
const docClient = DynamoDBDocumentClient.from(ddbClient);

const BUDGETS_TABLE = process.env.BUDGETS_TABLE!;

interface Budget {
  budgetId: string;
  month: string; // YYYY-MM format
  department: string;
  allocated: number;
  spent: number;
  remaining: number;
  utilizationPercent: number;
  category: string;
  owner: string;
  status: 'on-track' | 'warning' | 'over-budget';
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
    if (httpMethod === 'GET' && path === '/budgets') {
      return await listBudgets(event);
    } else if (httpMethod === 'GET' && pathParameters?.budgetId) {
      return await getBudget(pathParameters.budgetId);
    } else if (httpMethod === 'POST' && path === '/budgets') {
      return await createBudget(event);
    } else if (httpMethod === 'PUT' && pathParameters?.budgetId) {
      return await updateBudget(pathParameters.budgetId, event);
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

async function listBudgets(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const queryParams = event.queryStringParameters || {};
  const month = queryParams.month; // Filter by month (YYYY-MM)
  const department = queryParams.department;

  const params: any = {
    TableName: BUDGETS_TABLE,
  };

  // Add filters
  const filters: string[] = [];
  const expressionValues: any = {};
  const expressionNames: any = {};

  if (month) {
    filters.push('#month = :month');
    expressionNames['#month'] = 'month';
    expressionValues[':month'] = month;
  }

  if (department) {
    filters.push('department = :department');
    expressionValues[':department'] = department;
  }

  if (filters.length > 0) {
    params.FilterExpression = filters.join(' AND ');
    params.ExpressionAttributeValues = expressionValues;
    if (Object.keys(expressionNames).length > 0) {
      params.ExpressionAttributeNames = expressionNames;
    }
  }

  const result = await docClient.send(new ScanCommand(params));

  // Calculate summary statistics
  const totalAllocated = result.Items?.reduce((sum, item) => sum + (item.allocated || 0), 0) || 0;
  const totalSpent = result.Items?.reduce((sum, item) => sum + (item.spent || 0), 0) || 0;
  const totalRemaining = totalAllocated - totalSpent;
  const overallUtilization = totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0;

  return {
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify({
      budgets: result.Items || [],
      count: result.Items?.length || 0,
      summary: {
        totalAllocated,
        totalSpent,
        totalRemaining,
        overallUtilization,
      },
    }),
  };
}

async function getBudget(budgetId: string): Promise<APIGatewayProxyResult> {
  // Query to get all months for this budget
  const result = await docClient.send(new QueryCommand({
    TableName: BUDGETS_TABLE,
    KeyConditionExpression: 'budgetId = :budgetId',
    ExpressionAttributeValues: {
      ':budgetId': budgetId,
    },
    ScanIndexForward: false, // Most recent first
  }));

  if (!result.Items || result.Items.length === 0) {
    return {
      statusCode: 404,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Budget not found' }),
    };
  }

  return {
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify({
      current: result.Items[0],
      history: result.Items,
    }),
  };
}

async function createBudget(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  if (!event.body) {
    return {
      statusCode: 400,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Request body is required' }),
    };
  }

  const data = JSON.parse(event.body);
  const now = new Date().toISOString();
  
  const allocated = data.allocated || 0;
  const spent = data.spent || 0;
  const remaining = allocated - spent;
  const utilizationPercent = allocated > 0 ? (spent / allocated) * 100 : 0;

  // Determine status based on utilization
  let status: 'on-track' | 'warning' | 'over-budget' = 'on-track';
  if (utilizationPercent > 100) {
    status = 'over-budget';
  } else if (utilizationPercent > 80) {
    status = 'warning';
  }

  const budget: Budget = {
    budgetId: data.budgetId || uuidv4(),
    month: data.month || new Date().toISOString().substring(0, 7), // YYYY-MM
    department: data.department,
    allocated,
    spent,
    remaining,
    utilizationPercent,
    category: data.category || 'General',
    owner: data.owner || 'Unassigned',
    status,
    createdAt: now,
    updatedAt: now,
  };

  await docClient.send(new PutCommand({
    TableName: BUDGETS_TABLE,
    Item: budget,
  }));

  return {
    statusCode: 201,
    headers: corsHeaders(),
    body: JSON.stringify(budget),
  };
}

async function updateBudget(budgetId: string, event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  if (!event.body) {
    return {
      statusCode: 400,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Request body is required' }),
    };
  }

  const data = JSON.parse(event.body);
  const month = data.month;

  if (!month) {
    return {
      statusCode: 400,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Month is required' }),
    };
  }

  // Get existing budget
  const result = await docClient.send(new GetCommand({
    TableName: BUDGETS_TABLE,
    Key: { budgetId, month },
  }));

  if (!result.Item) {
    return {
      statusCode: 404,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Budget not found' }),
    };
  }

  const existing = result.Item;
  const allocated = data.allocated !== undefined ? data.allocated : existing.allocated;
  const spent = data.spent !== undefined ? data.spent : existing.spent;
  const remaining = allocated - spent;
  const utilizationPercent = allocated > 0 ? (spent / allocated) * 100 : 0;

  let status: 'on-track' | 'warning' | 'over-budget' = 'on-track';
  if (utilizationPercent > 100) {
    status = 'over-budget';
  } else if (utilizationPercent > 80) {
    status = 'warning';
  }

  const updatedBudget: Budget = {
    ...existing,
    ...data,
    budgetId,
    month,
    allocated,
    spent,
    remaining,
    utilizationPercent,
    status,
    updatedAt: new Date().toISOString(),
  };

  await docClient.send(new PutCommand({
    TableName: BUDGETS_TABLE,
    Item: updatedBudget,
  }));

  return {
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify(updatedBudget),
  };
}

function corsHeaders() {
  return {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  };
}
