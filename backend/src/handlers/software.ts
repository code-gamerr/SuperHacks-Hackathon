/**
 * Software Lambda Handler
 * 
 * Tracks software license usage and optimization:
 * - GET /software - List all software licenses
 * - POST /software - Add new software license
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, ScanCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import * as AWSXRay from 'aws-xray-sdk-core';

const ddbClient = AWSXRay.captureAWSv3Client(new DynamoDBClient({}));
const docClient = DynamoDBDocumentClient.from(ddbClient);

const SOFTWARE_TABLE = process.env.SOFTWARE_TABLE!;

interface SoftwareLicense {
  softwareId: string;
  clientId: string;
  softwareName: string;
  vendor: string;
  licensesTotal: number;
  licensesUsed: number;
  licensesAvailable: number;
  utilizationPercent: number;
  costPerLicense: number;
  totalCost: number;
  potentialSavings: number;
  renewalDate: string;
  status: 'optimized' | 'under-utilized' | 'over-utilized';
  createdAt: string;
  updatedAt: string;
}

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  console.log('Event:', JSON.stringify(event, null, 2));

  const httpMethod = event.httpMethod;
  const path = event.path;

  // Handle OPTIONS preflight requests
  if (httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: '',
    };
  }

  try {
    if (httpMethod === 'GET' && path === '/software') {
      return await listSoftware(event);
    } else if (httpMethod === 'POST' && path === '/software') {
      return await createSoftware(event);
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

async function listSoftware(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const queryParams = event.queryStringParameters || {};
  const clientId = queryParams.clientId;

  let result;

  if (clientId) {
    // Query by clientId using GSI or scan with filter
    result = await docClient.send(new ScanCommand({
      TableName: SOFTWARE_TABLE,
      FilterExpression: 'clientId = :clientId',
      ExpressionAttributeValues: {
        ':clientId': clientId,
      },
    }));
  } else {
    result = await docClient.send(new ScanCommand({
      TableName: SOFTWARE_TABLE,
    }));
  }

  const licenses = result.Items || [];

  // Calculate aggregate metrics
  const totalLicenses = licenses.reduce((sum: number, item: any) => sum + (item.licensesTotal || 0), 0);
  const totalUsed = licenses.reduce((sum: number, item: any) => sum + (item.licensesUsed || 0), 0);
  const totalCost = licenses.reduce((sum: number, item: any) => sum + (item.totalCost || 0), 0);
  const totalSavings = licenses.reduce((sum: number, item: any) => sum + (item.potentialSavings || 0), 0);
  const overallUtilization = totalLicenses > 0 ? (totalUsed / totalLicenses) * 100 : 0;

  // Count by status
  const statusCounts = {
    optimized: licenses.filter((l: any) => l.status === 'optimized').length,
    underUtilized: licenses.filter((l: any) => l.status === 'under-utilized').length,
    overUtilized: licenses.filter((l: any) => l.status === 'over-utilized').length,
  };

  return {
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify({
      licenses,
      count: licenses.length,
      summary: {
        totalLicenses,
        totalUsed,
        totalAvailable: totalLicenses - totalUsed,
        overallUtilization,
        totalCost,
        totalPotentialSavings: totalSavings,
        statusCounts,
      },
    }),
  };
}

async function createSoftware(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  if (!event.body) {
    return {
      statusCode: 400,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Request body is required' }),
    };
  }

  const data = JSON.parse(event.body);
  const now = new Date().toISOString();
  
  const licensesTotal = data.licensesTotal || 0;
  const licensesUsed = data.licensesUsed || 0;
  const licensesAvailable = licensesTotal - licensesUsed;
  const utilizationPercent = licensesTotal > 0 ? (licensesUsed / licensesTotal) * 100 : 0;
  const costPerLicense = data.costPerLicense || 0;
  const totalCost = licensesTotal * costPerLicense;

  // Calculate potential savings (unused licenses)
  const potentialSavings = licensesAvailable * costPerLicense;

  // Determine status
  let status: 'optimized' | 'under-utilized' | 'over-utilized' = 'optimized';
  if (utilizationPercent < 70) {
    status = 'under-utilized';
  } else if (utilizationPercent > 95) {
    status = 'over-utilized';
  }

  const software: SoftwareLicense = {
    softwareId: uuidv4(),
    clientId: data.clientId,
    softwareName: data.softwareName,
    vendor: data.vendor || 'Unknown',
    licensesTotal,
    licensesUsed,
    licensesAvailable,
    utilizationPercent,
    costPerLicense,
    totalCost,
    potentialSavings,
    renewalDate: data.renewalDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    status,
    createdAt: now,
    updatedAt: now,
  };

  await docClient.send(new PutCommand({
    TableName: SOFTWARE_TABLE,
    Item: software,
  }));

  return {
    statusCode: 201,
    headers: corsHeaders(),
    body: JSON.stringify(software),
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
