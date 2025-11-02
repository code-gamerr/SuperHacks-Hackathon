/**
 * Forecast Lambda Handler
 * 
 * Generates spending forecasts using ML models:
 * - GET /forecast - Get spending forecast for next month
 * 
 * Uses linear regression for demo purposes.
 * In production, this would invoke a SageMaker endpoint.
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb';
import * as AWSXRay from 'aws-xray-sdk-core';

const ddbClient = AWSXRay.captureAWSv3Client(new DynamoDBClient({}));
const docClient = DynamoDBDocumentClient.from(ddbClient);

const BUDGETS_TABLE = process.env.BUDGETS_TABLE!;
const CLIENTS_TABLE = process.env.CLIENTS_TABLE!;

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  console.log('Event:', JSON.stringify(event, null, 2));

  // Handle OPTIONS preflight requests
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: '',
    };
  }

  try {
    const queryParams = event.queryStringParameters || {};
    const type = queryParams.type || 'spending'; // 'spending' or 'revenue'
    const months = parseInt(queryParams.months || '3'); // Forecast horizon

    if (type === 'spending') {
      return await forecastSpending(months);
    } else if (type === 'revenue') {
      return await forecastRevenue(months);
    }

    return {
      statusCode: 400,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Invalid forecast type. Use "spending" or "revenue"' }),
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
 * Forecast spending based on historical budget data
 */
async function forecastSpending(forecastMonths: number): Promise<APIGatewayProxyResult> {
  console.log('=== FORECAST SPENDING ===');
  console.log('Forecast months requested:', forecastMonths);
  console.log('Budgets table:', BUDGETS_TABLE);
  
  // Get historical budget data
  const budgetsResult = await docClient.send(new ScanCommand({
    TableName: BUDGETS_TABLE,
  }));

  const budgets = budgetsResult.Items || [];
  console.log('Total budgets found:', budgets.length);
  console.log('Sample budget:', budgets[0]);

  if (budgets.length === 0) {
    console.log('No budgets found - returning empty forecast');
    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify({
        message: 'No historical data available',
        forecast: [],
      }),
    };
  }

  // Group by month and sum spending
  const monthlySpending = new Map<string, number>();
  budgets.forEach((budget: any) => {
    const month = budget.month;
    const spent = budget.spent || 0;
    monthlySpending.set(month, (monthlySpending.get(month) || 0) + spent);
  });

  console.log('Monthly spending map:', Array.from(monthlySpending.entries()));

  // Sort by month
  const sortedData = Array.from(monthlySpending.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, spending]) => ({ month, spending }));

  console.log('Sorted historical data:', sortedData);

  if (sortedData.length < 2) {
    console.log('Insufficient data points:', sortedData.length);
    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify({
        message: 'Insufficient data for forecasting',
        historical: sortedData,
        forecast: [],
      }),
    };
  }

  console.log('Proceeding with forecast generation');

  // Simple linear regression
  const { slope, intercept } = linearRegression(sortedData.map((d, i) => ({ x: i, y: d.spending })));

  // Generate forecast
  const forecast = [];
  const lastDate = new Date(sortedData[sortedData.length - 1].month + '-01');
  
  for (let i = 1; i <= forecastMonths; i++) {
    const forecastDate = new Date(lastDate);
    forecastDate.setMonth(lastDate.getMonth() + i);
    const forecastMonth = forecastDate.toISOString().substring(0, 7);
    
    const x = sortedData.length + i - 1;
    const predicted = slope * x + intercept;
    
    // Add confidence interval (simplified - normally would use statistical methods)
    const stdDev = calculateStdDev(sortedData.map(d => d.spending));
    const lowerBound = Math.max(0, predicted - 1.96 * stdDev);
    const upperBound = predicted + 1.96 * stdDev;

    forecast.push({
      month: forecastMonth,
      predicted: Math.round(predicted),
      lowerBound: Math.round(lowerBound),
      upperBound: Math.round(upperBound),
      confidence: 95,
    });
  }

  // Calculate trend
  const trend = slope > 0 ? 'increasing' : slope < 0 ? 'decreasing' : 'stable';
  const trendPercent = sortedData.length > 0 
    ? ((slope / sortedData[0].spending) * 100).toFixed(2) 
    : '0';

  return {
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify({
      type: 'spending',
      historical: sortedData,
      forecast,
      analysis: {
        trend,
        trendPercent: `${trendPercent}%`,
        averageMonthlySpending: Math.round(sortedData.reduce((sum: number, d: any) => sum + d.spending, 0) / sortedData.length),
        dataPoints: sortedData.length,
      },
      model: {
        type: 'linear_regression',
        slope: slope.toFixed(2),
        intercept: intercept.toFixed(2),
      },
    }),
  };
}

/**
 * Forecast revenue based on historical client data
 */
async function forecastRevenue(forecastMonths: number): Promise<APIGatewayProxyResult> {
  // Get historical client revenue data
  const clientsResult = await docClient.send(new ScanCommand({
    TableName: CLIENTS_TABLE,
  }));

  const clients = clientsResult.Items || [];

  if (clients.length === 0) {
    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify({
        message: 'No historical data available',
        forecast: [],
      }),
    };
  }

  // Group by timestamp and sum revenue
  const monthlyRevenue = new Map<string, number>();
  clients.forEach((client: any) => {
    const date = new Date(client.timestamp);
    const month = date.toISOString().substring(0, 7);
    const revenue = client.revenue || 0;
    monthlyRevenue.set(month, (monthlyRevenue.get(month) || 0) + revenue);
  });

  const sortedData = Array.from(monthlyRevenue.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, revenue]) => ({ month, revenue }));

  if (sortedData.length < 2) {
    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify({
        message: 'Insufficient data for forecasting',
        historical: sortedData,
        forecast: [],
      }),
    };
  }

  // Simple linear regression
  const { slope, intercept } = linearRegression(sortedData.map((d, i) => ({ x: i, y: d.revenue })));

  // Generate forecast
  const forecast = [];
  const lastDate = new Date(sortedData[sortedData.length - 1].month + '-01');
  
  for (let i = 1; i <= forecastMonths; i++) {
    const forecastDate = new Date(lastDate);
    forecastDate.setMonth(lastDate.getMonth() + i);
    const forecastMonth = forecastDate.toISOString().substring(0, 7);
    
    const x = sortedData.length + i - 1;
    const predicted = slope * x + intercept;
    
    const stdDev = calculateStdDev(sortedData.map(d => d.revenue));
    const lowerBound = Math.max(0, predicted - 1.96 * stdDev);
    const upperBound = predicted + 1.96 * stdDev;

    forecast.push({
      month: forecastMonth,
      predicted: Math.round(predicted),
      lowerBound: Math.round(lowerBound),
      upperBound: Math.round(upperBound),
      confidence: 95,
    });
  }

  const trend = slope > 0 ? 'increasing' : slope < 0 ? 'decreasing' : 'stable';
  const trendPercent = sortedData.length > 0 
    ? ((slope / sortedData[0].revenue) * 100).toFixed(2) 
    : '0';

  return {
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify({
      type: 'revenue',
      historical: sortedData,
      forecast,
      analysis: {
        trend,
        trendPercent: `${trendPercent}%`,
        averageMonthlyRevenue: Math.round(sortedData.reduce((sum: number, d: any) => sum + d.revenue, 0) / sortedData.length),
        dataPoints: sortedData.length,
      },
      model: {
        type: 'linear_regression',
        slope: slope.toFixed(2),
        intercept: intercept.toFixed(2),
      },
    }),
  };
}

/**
 * Simple linear regression implementation
 */
function linearRegression(data: { x: number; y: number }[]): { slope: number; intercept: number } {
  const n = data.length;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  data.forEach(point => {
    sumX += point.x;
    sumY += point.y;
    sumXY += point.x * point.y;
    sumXX += point.x * point.x;
  });

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return { slope, intercept };
}

/**
 * Calculate standard deviation
 */
function calculateStdDev(values: number[]): number {
  const n = values.length;
  if (n === 0) return 0;

  const mean = values.reduce((sum, val) => sum + val, 0) / n;
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / n;
  
  return Math.sqrt(variance);
}

function corsHeaders() {
  return {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  };
}
