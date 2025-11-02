/**
 * User Profile Lambda Handler
 * 
 * Handles user profile and onboarding operations:
 * - POST /user/onboarding - Save initial company setup data
 * - GET /user/profile - Get user profile and company info
 * - PUT /user/profile - Update user profile
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import * as AWSXRay from 'aws-xray-sdk-core';

// Wrap DynamoDB client with X-Ray for tracing
const ddbClient = AWSXRay.captureAWSv3Client(new DynamoDBClient({}));
const docClient = DynamoDBDocumentClient.from(ddbClient);

const USER_PROFILES_TABLE = process.env.USER_PROFILES_TABLE || 'ProfitPilot-UserProfiles';

interface UserProfile {
  userId: string;
  email: string;
  companyName: string;
  industry: string;
  companySize: string;
  annualRevenue: string;
  numberOfClients: string;
  monthlyBudget: string;
  softwareLicenses: string;
  goals: string[];
  onboardingComplete: boolean;
  onboardingCompletedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  console.log('Event:', JSON.stringify(event, null, 2));

  const httpMethod = event.httpMethod;
  const path = event.path;

  // Extract userId from Cognito token
  const userId = event.requestContext.authorizer?.claims?.sub || 
                 event.requestContext.authorizer?.claims?.['cognito:username'];
  const email = event.requestContext.authorizer?.claims?.email;

  if (!userId) {
    return {
      statusCode: 401,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Unauthorized - No user ID found' }),
    };
  }

  try {
    // Handle OPTIONS preflight requests
    if (httpMethod === 'OPTIONS') {
      return {
        statusCode: 200,
        headers: corsHeaders(),
        body: '',
      };
    }

    // POST /user/onboarding - Save onboarding data
    if (httpMethod === 'POST' && path.endsWith('/onboarding')) {
      const body = JSON.parse(event.body || '{}');
      
      const profile: UserProfile = {
        userId,
        email: email || body.email || '',
        companyName: body.companyName,
        industry: body.industry,
        companySize: body.companySize,
        annualRevenue: body.annualRevenue,
        numberOfClients: body.numberOfClients,
        monthlyBudget: body.monthlyBudget,
        softwareLicenses: body.softwareLicenses,
        goals: body.goals || [],
        onboardingComplete: true,
        onboardingCompletedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await docClient.send(new PutCommand({
        TableName: USER_PROFILES_TABLE,
        Item: profile,
      }));

      return {
        statusCode: 201,
        headers: corsHeaders(),
        body: JSON.stringify({
          message: 'Onboarding data saved successfully',
          profile,
        }),
      };
    }

    // GET /user/profile - Get user profile
    if (httpMethod === 'GET' && path.endsWith('/profile')) {
      const result = await docClient.send(new GetCommand({
        TableName: USER_PROFILES_TABLE,
        Key: { userId },
      }));

      if (!result.Item) {
        return {
          statusCode: 404,
          headers: corsHeaders(),
          body: JSON.stringify({ 
            error: 'Profile not found',
            onboardingComplete: false 
          }),
        };
      }

      return {
        statusCode: 200,
        headers: corsHeaders(),
        body: JSON.stringify({
          profile: result.Item,
        }),
      };
    }

    // PUT /user/profile - Update user profile
    if (httpMethod === 'PUT' && path.endsWith('/profile')) {
      const body = JSON.parse(event.body || '{}');
      
      // Build update expression dynamically
      const updateExpressions: string[] = [];
      const expressionAttributeNames: Record<string, string> = {};
      const expressionAttributeValues: Record<string, any> = {};

      const updatableFields = [
        'companyName', 'industry', 'companySize', 'annualRevenue',
        'numberOfClients', 'monthlyBudget', 'softwareLicenses', 'goals'
      ];

      updatableFields.forEach(field => {
        if (body[field] !== undefined) {
          updateExpressions.push(`#${field} = :${field}`);
          expressionAttributeNames[`#${field}`] = field;
          expressionAttributeValues[`:${field}`] = body[field];
        }
      });

      if (updateExpressions.length === 0) {
        return {
          statusCode: 400,
          headers: corsHeaders(),
          body: JSON.stringify({ error: 'No valid fields to update' }),
        };
      }

      // Always update the updatedAt timestamp
      updateExpressions.push('#updatedAt = :updatedAt');
      expressionAttributeNames['#updatedAt'] = 'updatedAt';
      expressionAttributeValues[':updatedAt'] = new Date().toISOString();

      await docClient.send(new UpdateCommand({
        TableName: USER_PROFILES_TABLE,
        Key: { userId },
        UpdateExpression: `SET ${updateExpressions.join(', ')}`,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: 'ALL_NEW',
      }));

      return {
        statusCode: 200,
        headers: corsHeaders(),
        body: JSON.stringify({
          message: 'Profile updated successfully',
        }),
      };
    }

    return {
      statusCode: 404,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Not found' }),
    };

  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders(),
      body: JSON.stringify({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      }),
    };
  }
};

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Content-Type': 'application/json',
  };
}
