/**
 * Insights Lambda Handler
 * 
 * Generates AI-driven business recommendations:
 * - GET /insights - Get all insights
 * - POST /insights - Generate new insights
 * 
 * Analyzes client profitability, software usage, and budget data
 * to provide actionable recommendations.
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, ScanCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import * as AWSXRay from 'aws-xray-sdk-core';

const ddbClient = AWSXRay.captureAWSv3Client(new DynamoDBClient({}));
const docClient = DynamoDBDocumentClient.from(ddbClient);

const INSIGHTS_TABLE = process.env.INSIGHTS_TABLE!;
const CLIENTS_TABLE = process.env.CLIENTS_TABLE!;
const SOFTWARE_TABLE = process.env.SOFTWARE_TABLE!;
const BUDGETS_TABLE = process.env.BUDGETS_TABLE!;

interface Insight {
  insightId: string;
  createdAt: number;
  type: 'cost-reduction' | 'upsell' | 'churn-risk' | 'license-optimization' | 'budget-alert';
  severity: 'low' | 'medium' | 'high';
  title: string;
  description: string;
  recommendation: string;
  potentialImpact: string;
  dataSource: string;
  ttl: number; // 30 days expiry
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
    if (httpMethod === 'GET' && path === '/insights') {
      return await getInsights(event);
    } else if (httpMethod === 'POST' && path === '/insights') {
      return await generateInsights();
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
 * Get existing insights
 */
async function getInsights(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const queryParams = event.queryStringParameters || {};
  const type = queryParams.type;
  const severity = queryParams.severity;

  const params: any = {
    TableName: INSIGHTS_TABLE,
  };

  const filters: string[] = [];
  const expressionValues: any = {};

  if (type) {
    filters.push('#type = :type');
    expressionValues[':type'] = type;
  }

  if (severity) {
    filters.push('severity = :severity');
    expressionValues[':severity'] = severity;
  }

  if (filters.length > 0) {
    params.FilterExpression = filters.join(' AND ');
    params.ExpressionAttributeValues = expressionValues;
    if (type) {
      params.ExpressionAttributeNames = { '#type': 'type' };
    }
  }

  const result = await docClient.send(new ScanCommand(params));

  // Sort by createdAt descending
  const insights = (result.Items || []).sort((a: any, b: any) => b.createdAt - a.createdAt);

  return {
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify({
      insights,
      count: insights.length,
    }),
  };
}

/**
 * Generate new insights by analyzing all data sources
 */
async function generateInsights(): Promise<APIGatewayProxyResult> {
  const insights: Insight[] = [];
  const now = Date.now();
  const ttl = Math.floor(now / 1000) + (30 * 24 * 60 * 60); // 30 days

  // Analyze clients for churn risk and upsell opportunities
  const clientInsights = await analyzeClients();
  insights.push(...clientInsights.map(i => ({ ...i, createdAt: now, ttl } as Insight)));

  // Analyze software licenses for optimization
  const softwareInsights = await analyzeSoftware();
  insights.push(...softwareInsights.map(i => ({ ...i, createdAt: now, ttl } as Insight)));

  // Analyze budgets for overspending alerts
  const budgetInsights = await analyzeBudgets();
  insights.push(...budgetInsights.map(i => ({ ...i, createdAt: now, ttl } as Insight)));

  // Store insights in DynamoDB
  for (const insight of insights) {
    await docClient.send(new PutCommand({
      TableName: INSIGHTS_TABLE,
      Item: insight,
    }));
  }

  return {
    statusCode: 201,
    headers: corsHeaders(),
    body: JSON.stringify({
      message: 'Insights generated successfully',
      insights,
      count: insights.length,
    }),
  };
}

/**
 * Analyze client data for churn risk and upsell opportunities
 */
async function analyzeClients(): Promise<Partial<Insight>[]> {
  const result = await docClient.send(new ScanCommand({
    TableName: CLIENTS_TABLE,
  }));

  const clients = result.Items || [];
  const insights: Partial<Insight>[] = [];

  // Group by clientId and get latest
  const clientsMap = new Map<string, any>();
  clients.forEach(client => {
    const existing = clientsMap.get(client.clientId);
    if (!existing || client.timestamp > existing.timestamp) {
      clientsMap.set(client.clientId, client);
    }
  });

  clientsMap.forEach((client, clientId) => {
    // Churn risk: Low margin or at-risk status
    if (client.marginPercent < 15 || client.status === 'at-risk') {
      insights.push({
        insightId: uuidv4(),
        type: 'churn-risk',
        severity: client.marginPercent < 10 ? 'high' : 'medium',
        title: `Churn Risk: ${client.clientName}`,
        description: `Client ${client.clientName} has a low profit margin of ${client.marginPercent.toFixed(1)}% and may be at risk of churning.`,
        recommendation: 'Consider reviewing service delivery costs, renegotiating contracts, or implementing value-added services to improve retention.',
        potentialImpact: `Potential revenue loss: $${client.revenue.toLocaleString()}/month`,
        dataSource: 'clients',
      });
    }

    // Upsell opportunity: High margin and active status
    if (client.marginPercent > 40 && client.status === 'active') {
      insights.push({
        insightId: uuidv4(),
        type: 'upsell',
        severity: 'medium',
        title: `Upsell Opportunity: ${client.clientName}`,
        description: `Client ${client.clientName} has a healthy profit margin of ${client.marginPercent.toFixed(1)}% and may be open to additional services.`,
        recommendation: 'Engage with this client to discuss additional services, premium support tiers, or complementary solutions.',
        potentialImpact: `Potential revenue increase: $${(client.revenue * 0.2).toLocaleString()}/month (20% growth)`,
        dataSource: 'clients',
      });
    }
  });

  return insights;
}

/**
 * Analyze software licenses for optimization opportunities
 */
async function analyzeSoftware(): Promise<Partial<Insight>[]> {
  const result = await docClient.send(new ScanCommand({
    TableName: SOFTWARE_TABLE,
  }));

  const software = result.Items || [];
  const insights: Partial<Insight>[] = [];

  software.forEach((license: any) => {
    // Under-utilized licenses
    if (license.utilizationPercent < 70 && license.potentialSavings > 1000) {
      insights.push({
        insightId: uuidv4(),
        type: 'license-optimization',
        severity: license.potentialSavings > 5000 ? 'high' : 'medium',
        title: `License Optimization: ${license.softwareName}`,
        description: `${license.softwareName} has ${license.licensesAvailable} unused licenses (${(100 - license.utilizationPercent).toFixed(1)}% unutilized).`,
        recommendation: `Consider reducing license count by ${license.licensesAvailable} licenses to optimize costs.`,
        potentialImpact: `Potential savings: $${license.potentialSavings.toLocaleString()}/year`,
        dataSource: 'software',
      });
    }

    // Over-utilized licenses (capacity risk)
    if (license.utilizationPercent > 95) {
      insights.push({
        insightId: uuidv4(),
        type: 'license-optimization',
        severity: 'high',
        title: `License Capacity Risk: ${license.softwareName}`,
        description: `${license.softwareName} is at ${license.utilizationPercent.toFixed(1)}% capacity. This may impact user productivity.`,
        recommendation: `Consider purchasing ${Math.ceil(license.licensesTotal * 0.2)} additional licenses to maintain headroom.`,
        potentialImpact: `Avoid productivity loss and support issues`,
        dataSource: 'software',
      });
    }
  });

  return insights;
}

/**
 * Analyze budgets for overspending alerts
 */
async function analyzeBudgets(): Promise<Partial<Insight>[]> {
  const result = await docClient.send(new ScanCommand({
    TableName: BUDGETS_TABLE,
  }));

  const budgets = result.Items || [];
  const insights: Partial<Insight>[] = [];

  budgets.forEach((budget: any) => {
    // Over budget
    if (budget.status === 'over-budget') {
      insights.push({
        insightId: uuidv4(),
        type: 'budget-alert',
        severity: 'high',
        title: `Budget Exceeded: ${budget.department}`,
        description: `${budget.department} has exceeded their budget by $${(-budget.remaining).toLocaleString()} (${budget.utilizationPercent.toFixed(1)}% utilization).`,
        recommendation: 'Investigate overspending causes and implement cost controls. Review and approve additional budget allocation if justified.',
        potentialImpact: `Budget overrun: $${(-budget.remaining).toLocaleString()}`,
        dataSource: 'budgets',
      });
    }

    // Warning (approaching budget limit)
    if (budget.status === 'warning') {
      insights.push({
        insightId: uuidv4(),
        type: 'budget-alert',
        severity: 'medium',
        title: `Budget Warning: ${budget.department}`,
        description: `${budget.department} has used ${budget.utilizationPercent.toFixed(1)}% of their budget with $${budget.remaining.toLocaleString()} remaining.`,
        recommendation: 'Monitor spending closely and consider implementing cost optimization measures.',
        potentialImpact: `Risk of budget overrun: $${budget.allocated.toLocaleString()} allocated`,
        dataSource: 'budgets',
      });
    }
  });

  return insights;
}

function corsHeaders() {
  return {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  };
}
