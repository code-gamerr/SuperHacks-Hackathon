/**
 * Reports Lambda Handler
 * 
 * Generates and stores PDF reports in S3:
 * - POST /reports - Generate new report
 * - GET /reports - List available reports
 * 
 * For demo purposes, this creates JSON reports.
 * In production, use a library like puppeteer or pdfkit to generate PDFs.
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { S3Client, PutObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import * as AWSXRay from 'aws-xray-sdk-core';

const ddbClient = AWSXRay.captureAWSv3Client(new DynamoDBClient({}));
const docClient = DynamoDBDocumentClient.from(ddbClient);
const s3Client = AWSXRay.captureAWSv3Client(new S3Client({}));

const CLIENTS_TABLE = process.env.CLIENTS_TABLE!;
const BUDGETS_TABLE = process.env.BUDGETS_TABLE!;
const SOFTWARE_TABLE = process.env.SOFTWARE_TABLE!;
const REPORTS_BUCKET = process.env.REPORTS_BUCKET!;

interface ReportData {
  reportId: string;
  type: string;
  generatedAt: string;
  generatedBy: string;
  summary: any;
  data: any;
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
    if (httpMethod === 'POST' && path === '/reports') {
      return await generateReport(event);
    } else if (httpMethod === 'GET' && path === '/reports') {
      return await listReports();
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
 * Generate a new report
 */
async function generateReport(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  if (!event.body) {
    return {
      statusCode: 400,
      headers: corsHeaders(),
      body: JSON.stringify({ message: 'Request body is required' }),
    };
  }

  const data = JSON.parse(event.body);
  const reportType = data.type || 'profitability'; // Types: profitability, budget, software, comprehensive
  const reportId = uuidv4();
  const timestamp = new Date().toISOString();

  // Get user info from Cognito token (simplified for demo)
  const requestContext = event.requestContext as any;
  const generatedBy = requestContext?.authorizer?.claims?.email || 'system';

  let reportData: ReportData;

  switch (reportType) {
    case 'profitability':
      reportData = await generateProfitabilityReport(reportId, timestamp, generatedBy);
      break;
    case 'budget':
      reportData = await generateBudgetReport(reportId, timestamp, generatedBy);
      break;
    case 'software':
      reportData = await generateSoftwareReport(reportId, timestamp, generatedBy);
      break;
    case 'comprehensive':
      reportData = await generateComprehensiveReport(reportId, timestamp, generatedBy);
      break;
    default:
      return {
        statusCode: 400,
        headers: corsHeaders(),
        body: JSON.stringify({ message: 'Invalid report type' }),
      };
  }

  // Store report in S3
  const key = `reports/${timestamp.substring(0, 7)}/${reportId}.json`;
  await s3Client.send(new PutObjectCommand({
    Bucket: REPORTS_BUCKET,
    Key: key,
    Body: JSON.stringify(reportData, null, 2),
    ContentType: 'application/json',
    Metadata: {
      reportType,
      generatedBy,
      generatedAt: timestamp,
    },
  }));

  return {
    statusCode: 201,
    headers: corsHeaders(),
    body: JSON.stringify({
      message: 'Report generated successfully',
      reportId,
      type: reportType,
      s3Key: key,
      bucket: REPORTS_BUCKET,
      summary: reportData.summary,
    }),
  };
}

/**
 * Generate profitability report
 */
async function generateProfitabilityReport(reportId: string, timestamp: string, generatedBy: string): Promise<ReportData> {
  const result = await docClient.send(new ScanCommand({
    TableName: CLIENTS_TABLE,
  }));

  const clients = result.Items || [];

  // Group by clientId and get latest
  const clientsMap = new Map<string, any>();
  clients.forEach(client => {
    const existing = clientsMap.get(client.clientId);
    if (!existing || client.timestamp > existing.timestamp) {
      clientsMap.set(client.clientId, client);
    }
  });

  const latestClients = Array.from(clientsMap.values());

  // Calculate totals
  const totalRevenue = latestClients.reduce((sum: number, c: any) => sum + (c.revenue || 0), 0);
  const totalCost = latestClients.reduce((sum: number, c: any) => sum + (c.cost || 0), 0);
  const totalMargin = totalRevenue - totalCost;
  const avgMarginPercent = totalRevenue > 0 ? (totalMargin / totalRevenue) * 100 : 0;

  // Find top and bottom performers
  const sortedByMargin = [...latestClients].sort((a, b) => b.marginPercent - a.marginPercent);

  return {
    reportId,
    type: 'profitability',
    generatedAt: timestamp,
    generatedBy,
    summary: {
      totalClients: latestClients.length,
      totalRevenue,
      totalCost,
      totalMargin,
      avgMarginPercent,
      topPerformer: sortedByMargin[0]?.clientName || 'N/A',
      bottomPerformer: sortedByMargin[sortedByMargin.length - 1]?.clientName || 'N/A',
    },
    data: {
      clients: latestClients.map(c => ({
        clientName: c.clientName,
        revenue: c.revenue,
        cost: c.cost,
        margin: c.margin,
        marginPercent: c.marginPercent,
        status: c.status,
      })),
      topPerformers: sortedByMargin.slice(0, 5),
      bottomPerformers: sortedByMargin.slice(-5).reverse(),
    },
  };
}

/**
 * Generate budget report
 */
async function generateBudgetReport(reportId: string, timestamp: string, generatedBy: string): Promise<ReportData> {
  const result = await docClient.send(new ScanCommand({
    TableName: BUDGETS_TABLE,
  }));

  const budgets = result.Items || [];

  const totalAllocated = budgets.reduce((sum: number, b: any) => sum + (b.allocated || 0), 0);
  const totalSpent = budgets.reduce((sum: number, b: any) => sum + (b.spent || 0), 0);
  const totalRemaining = totalAllocated - totalSpent;

  const byStatus = {
    onTrack: budgets.filter((b: any) => b.status === 'on-track').length,
    warning: budgets.filter((b: any) => b.status === 'warning').length,
    overBudget: budgets.filter((b: any) => b.status === 'over-budget').length,
  };

  return {
    reportId,
    type: 'budget',
    generatedAt: timestamp,
    generatedBy,
    summary: {
      totalBudgets: budgets.length,
      totalAllocated,
      totalSpent,
      totalRemaining,
      utilizationPercent: totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0,
      statusBreakdown: byStatus,
    },
    data: {
      budgets: budgets.map((b: any) => ({
        department: b.department,
        month: b.month,
        allocated: b.allocated,
        spent: b.spent,
        remaining: b.remaining,
        utilizationPercent: b.utilizationPercent,
        status: b.status,
      })),
    },
  };
}

/**
 * Generate software license report
 */
async function generateSoftwareReport(reportId: string, timestamp: string, generatedBy: string): Promise<ReportData> {
  const result = await docClient.send(new ScanCommand({
    TableName: SOFTWARE_TABLE,
  }));

  const software = result.Items || [];

  const totalLicenses = software.reduce((sum: number, s: any) => sum + (s.licensesTotal || 0), 0);
  const totalUsed = software.reduce((sum: number, s: any) => sum + (s.licensesUsed || 0), 0);
  const totalCost = software.reduce((sum: number, s: any) => sum + (s.totalCost || 0), 0);
  const potentialSavings = software.reduce((sum: number, s: any) => sum + (s.potentialSavings || 0), 0);

  const byStatus = {
    optimized: software.filter((s: any) => s.status === 'optimized').length,
    underUtilized: software.filter((s: any) => s.status === 'under-utilized').length,
    overUtilized: software.filter((s: any) => s.status === 'over-utilized').length,
  };

  return {
    reportId,
    type: 'software',
    generatedAt: timestamp,
    generatedBy,
    summary: {
      totalSoftware: software.length,
      totalLicenses,
      totalUsed,
      totalAvailable: totalLicenses - totalUsed,
      utilizationPercent: totalLicenses > 0 ? (totalUsed / totalLicenses) * 100 : 0,
      totalCost,
      potentialSavings,
      statusBreakdown: byStatus,
    },
    data: {
      licenses: software.map((s: any) => ({
        softwareName: s.softwareName,
        vendor: s.vendor,
        licensesTotal: s.licensesTotal,
        licensesUsed: s.licensesUsed,
        utilizationPercent: s.utilizationPercent,
        totalCost: s.totalCost,
        potentialSavings: s.potentialSavings,
        status: s.status,
      })),
    },
  };
}

/**
 * Generate comprehensive report (all data)
 */
async function generateComprehensiveReport(reportId: string, timestamp: string, generatedBy: string): Promise<ReportData> {
  const profitability = await generateProfitabilityReport(reportId, timestamp, generatedBy);
  const budget = await generateBudgetReport(reportId, timestamp, generatedBy);
  const software = await generateSoftwareReport(reportId, timestamp, generatedBy);

  return {
    reportId,
    type: 'comprehensive',
    generatedAt: timestamp,
    generatedBy,
    summary: {
      profitability: profitability.summary,
      budget: budget.summary,
      software: software.summary,
    },
    data: {
      profitability: profitability.data,
      budget: budget.data,
      software: software.data,
    },
  };
}

/**
 * List available reports
 */
async function listReports(): Promise<APIGatewayProxyResult> {
  try {
    // List objects from S3 bucket
    const result = await s3Client.send(new ListObjectsV2Command({
      Bucket: REPORTS_BUCKET,
      Prefix: 'reports/',
    }));

    const reports = (result.Contents || []).map((object) => {
      const key = object.Key || '';
      const reportId = key.split('/').pop()?.replace('.json', '') || '';
      const sizeKB = ((object.Size || 0) / 1024).toFixed(1);

      return {
        reportId,
        type: 'comprehensive',
        title: `Business Report - ${reportId}`,
        description: 'Comprehensive analysis of business metrics and performance',
        format: 'json',
        size: `${sizeKB} KB`,
        createdAt: object.LastModified?.toISOString() || new Date().toISOString(),
        status: 'ready',
        downloadUrl: `https://${REPORTS_BUCKET}.s3.amazonaws.com/${key}`,
      };
    });

    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify({
        reports,
        count: reports.length,
      }),
    };
  } catch (error) {
    console.error('Error listing reports:', error);
    // Return empty list if bucket is empty or error occurs
    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify({
        reports: [],
        count: 0,
      }),
    };
  }
}

function corsHeaders() {
  return {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  };
}
