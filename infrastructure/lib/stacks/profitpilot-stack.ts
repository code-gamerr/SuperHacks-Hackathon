import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as path from 'path';

/**
 * ProfitPilot Stack
 * 
 * This stack creates all AWS resources needed for the ProfitPilot application:
 * - DynamoDB tables for clients, budgets, and software licenses
 * - Lambda functions for backend API
 * - API Gateway REST API
 * - Cognito User Pool for authentication
 * - S3 bucket for reports and static assets
 * - IAM roles and policies
 * - CloudWatch log groups
 */
export class ProfitPilotStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // ==================== DynamoDB Tables ====================

    // Clients table - stores client information and metrics
    const clientsTable = new dynamodb.Table(this, 'ClientsTable', {
      tableName: 'ProfitPilot-Clients',
      partitionKey: { name: 'clientId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'timestamp', type: dynamodb.AttributeType.NUMBER },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // For demo - use RETAIN in production
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: true },
      stream: dynamodb.StreamViewType.NEW_AND_OLD_IMAGES,
    });

    // Add GSI for querying by client name
    clientsTable.addGlobalSecondaryIndex({
      indexName: 'ClientNameIndex',
      partitionKey: { name: 'clientName', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // Budgets table - stores departmental budgets
    const budgetsTable = new dynamodb.Table(this, 'BudgetsTable', {
      tableName: 'ProfitPilot-Budgets',
      partitionKey: { name: 'budgetId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'month', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: true },
    });

    // Software licenses table - tracks license usage
    const softwareTable = new dynamodb.Table(this, 'SoftwareTable', {
      tableName: 'ProfitPilot-Software',
      partitionKey: { name: 'softwareId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'clientId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: true },
    });

    // Insights table - stores AI-generated recommendations
    const insightsTable = new dynamodb.Table(this, 'InsightsTable', {
      tableName: 'ProfitPilot-Insights',
      partitionKey: { name: 'insightId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.NUMBER },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      timeToLiveAttribute: 'ttl', // Auto-delete old insights
    });

    // User Profiles table - stores user onboarding and company data
    const userProfilesTable = new dynamodb.Table(this, 'UserProfilesTable', {
      tableName: 'ProfitPilot-UserProfiles',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: true },
    });

    // ==================== S3 Buckets ====================

    // Reports bucket - stores generated PDF reports
    const reportsBucket = new s3.Bucket(this, 'ReportsBucket', {
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      lifecycleRules: [
        {
          id: 'DeleteOldReports',
          expiration: cdk.Duration.days(90),
          transitions: [
            {
              storageClass: s3.StorageClass.INFREQUENT_ACCESS,
              transitionAfter: cdk.Duration.days(30),
            },
          ],
        },
      ],
    });

    // ==================== Cognito Authentication ====================

    // User Pool for authentication
    const userPool = new cognito.UserPool(this, 'UserPool', {
      userPoolName: 'ProfitPilot-Users',
      selfSignUpEnabled: true,
      signInAliases: {
        email: true,
        preferredUsername: false,
      },
      autoVerify: {
        email: true,
      },
      standardAttributes: {
        email: {
          required: true,
          mutable: true,
        },
      },
      passwordPolicy: {
        minLength: 8,
        requireLowercase: true,
        requireUppercase: false,
        requireDigits: true,
        requireSymbols: false,
      },
      accountRecovery: cognito.AccountRecovery.EMAIL_ONLY,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      // Custom attributes for role-based access
      customAttributes: {
        role: new cognito.StringAttribute({ mutable: true }),
      },
    });

    // User Pool Client for frontend
    const userPoolClient = userPool.addClient('WebClient', {
      userPoolClientName: 'ProfitPilot-Web',
      authFlows: {
        userPassword: true,
        userSrp: true,
      },
      oAuth: {
        flows: {
          authorizationCodeGrant: true,
          implicitCodeGrant: true,
        },
        scopes: [
          cognito.OAuthScope.EMAIL,
          cognito.OAuthScope.OPENID,
          cognito.OAuthScope.PROFILE,
        ],
      },
    });

    // User Pool Groups for RBAC
    new cognito.CfnUserPoolGroup(this, 'AdminGroup', {
      userPoolId: userPool.userPoolId,
      groupName: 'Admin',
      description: 'Administrator with full access',
    });

    new cognito.CfnUserPoolGroup(this, 'FinanceGroup', {
      userPoolId: userPool.userPoolId,
      groupName: 'Finance',
      description: 'Finance team with access to financial data',
    });

    new cognito.CfnUserPoolGroup(this, 'AnalystGroup', {
      userPoolId: userPool.userPoolId,
      groupName: 'Analyst',
      description: 'Analysts with read-only access',
    });

    // ==================== Lambda Layer ====================

    // Shared layer for common dependencies
    const sharedLayer = new lambda.LayerVersion(this, 'SharedLayer', {
      code: lambda.Code.fromAsset(path.join(__dirname, '../../../backend/layers/shared')),
      compatibleRuntimes: [lambda.Runtime.NODEJS_18_X],
      description: 'Shared utilities and AWS SDK',
    });

    // ==================== Lambda Functions ====================

    // Common Lambda environment variables
    const commonEnv = {
      CLIENTS_TABLE: clientsTable.tableName,
      BUDGETS_TABLE: budgetsTable.tableName,
      SOFTWARE_TABLE: softwareTable.tableName,
      INSIGHTS_TABLE: insightsTable.tableName,
      USER_PROFILES_TABLE: userProfilesTable.tableName,
      REPORTS_BUCKET: reportsBucket.bucketName,
      REGION: this.region,
    };

    // Common Lambda props
    const commonLambdaProps = {
      runtime: lambda.Runtime.NODEJS_18_X,
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
      tracing: lambda.Tracing.ACTIVE, // Enable X-Ray tracing
      layers: [sharedLayer],
      environment: commonEnv,
    };

    // Clients Lambda
    const clientsLogGroup = logs.LogGroup.fromLogGroupName(this, 'ClientsLogGroup', '/aws/lambda/ProfitPilot-Clients');

    const clientsLambda = new lambda.Function(this, 'ClientsFunction', {
      ...commonLambdaProps,
      functionName: 'ProfitPilot-Clients',
      handler: 'clients.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../../backend/dist/handlers')),
      description: 'Handles client data and profitability metrics',
      logGroup: clientsLogGroup,
    });

    // Budgets Lambda
    const budgetsLogGroup = logs.LogGroup.fromLogGroupName(this, 'BudgetsLogGroup', '/aws/lambda/ProfitPilot-Budgets');

    const budgetsLambda = new lambda.Function(this, 'BudgetsFunction', {
      ...commonLambdaProps,
      functionName: 'ProfitPilot-Budgets',
      handler: 'budgets.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../../backend/dist/handlers')),
      description: 'Manages departmental budgets and spend tracking',
      logGroup: budgetsLogGroup,
    });

    // Software Lambda
    const softwareLogGroup = logs.LogGroup.fromLogGroupName(this, 'SoftwareLogGroup', '/aws/lambda/ProfitPilot-Software');

    const softwareLambda = new lambda.Function(this, 'SoftwareFunction', {
      ...commonLambdaProps,
      functionName: 'ProfitPilot-Software',
      handler: 'software.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../../backend/dist/handlers')),
      description: 'Tracks software license usage and optimization',
      logGroup: softwareLogGroup,
    });

    // Forecast Lambda (with SageMaker access)
    const forecastLogGroup = logs.LogGroup.fromLogGroupName(this, 'ForecastLogGroup', '/aws/lambda/ProfitPilot-Forecast');

    const forecastLambda = new lambda.Function(this, 'ForecastFunction', {
      ...commonLambdaProps,
      functionName: 'ProfitPilot-Forecast',
      handler: 'forecast.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../../backend/dist/handlers')),
      description: 'Generates spending forecasts using ML models',
      timeout: cdk.Duration.seconds(60), // Longer timeout for ML inference
      memorySize: 1024,
      logGroup: forecastLogGroup,
    });

    // Insights Lambda (AI recommendations)
    const insightsLogGroup = logs.LogGroup.fromLogGroupName(this, 'InsightsLogGroup', '/aws/lambda/ProfitPilot-Insights');

    const insightsLambda = new lambda.Function(this, 'InsightsFunction', {
      ...commonLambdaProps,
      functionName: 'ProfitPilot-Insights',
      handler: 'insights.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../../backend/dist/handlers')),
      description: 'Generates AI-driven business recommendations',
      timeout: cdk.Duration.seconds(60),
      memorySize: 1024,
      logGroup: insightsLogGroup,
    });

    // Reports Lambda (PDF generation)
    const reportsLogGroup = logs.LogGroup.fromLogGroupName(this, 'ReportsLogGroup', '/aws/lambda/ProfitPilot-Reports');

    const reportsLambda = new lambda.Function(this, 'ReportsFunction', {
      ...commonLambdaProps,
      functionName: 'ProfitPilot-Reports',
      handler: 'reports.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../../backend/dist/handlers')),
      description: 'Generates and stores PDF reports in S3',
      timeout: cdk.Duration.seconds(60),
      memorySize: 1024,
      logGroup: reportsLogGroup,
    });

    // User Profile Lambda (onboarding and profile management)
    const userProfileLogGroup = logs.LogGroup.fromLogGroupName(this, 'UserProfileLogGroup', '/aws/lambda/ProfitPilot-UserProfile');

    const userProfileLambda = new lambda.Function(this, 'UserProfileFunction', {
      ...commonLambdaProps,
      functionName: 'ProfitPilot-UserProfile',
      handler: 'user-profile.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../../backend/dist/handlers')),
      description: 'Manages user profiles and onboarding data',
      logGroup: userProfileLogGroup,
    });

    // ==================== IAM Permissions ====================

    // Grant DynamoDB permissions
    clientsTable.grantReadWriteData(clientsLambda);
    clientsTable.grantReadData(forecastLambda);
    clientsTable.grantReadData(insightsLambda);
    clientsTable.grantReadData(reportsLambda);

    budgetsTable.grantReadWriteData(budgetsLambda);
    budgetsTable.grantReadData(forecastLambda);
    budgetsTable.grantReadData(reportsLambda);

    softwareTable.grantReadWriteData(softwareLambda);
    softwareTable.grantReadData(insightsLambda);
    softwareTable.grantReadData(reportsLambda);

    insightsTable.grantReadWriteData(insightsLambda);
    insightsTable.grantReadData(clientsLambda);

    userProfilesTable.grantReadWriteData(userProfileLambda);

    // Grant S3 permissions
    reportsBucket.grantReadWrite(reportsLambda);
    reportsBucket.grantRead(clientsLambda);

    // Grant SageMaker permissions for ML inference
    const sagemakerPolicy = new iam.PolicyStatement({
      actions: [
        'sagemaker:InvokeEndpoint',
        'sagemaker:DescribeEndpoint',
      ],
      resources: [`arn:aws:sagemaker:${this.region}:${this.account}:endpoint/*`],
    });
    forecastLambda.addToRolePolicy(sagemakerPolicy);
    insightsLambda.addToRolePolicy(sagemakerPolicy);

    // ==================== API Gateway ====================

    // REST API with Cognito authorization
    const api = new apigateway.RestApi(this, 'ProfitPilotApi', {
      restApiName: 'ProfitPilot-API',
      description: 'API for ProfitPilot MSP Analytics Dashboard',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: [
          'Content-Type',
          'X-Amz-Date',
          'Authorization',
          'X-Api-Key',
          'X-Amz-Security-Token',
        ],
      },
      deployOptions: {
        stageName: 'prod',
        tracingEnabled: true, // Enable X-Ray tracing
        loggingLevel: apigateway.MethodLoggingLevel.INFO,
        dataTraceEnabled: true,
        metricsEnabled: true,
      },
    });

    // Cognito authorizer
    const authorizer = new apigateway.CognitoUserPoolsAuthorizer(this, 'CognitoAuthorizer', {
      cognitoUserPools: [userPool],
      authorizerName: 'CognitoAuthorizer',
      identitySource: 'method.request.header.Authorization',
    });

    // Lambda integrations
    const clientsIntegration = new apigateway.LambdaIntegration(clientsLambda);
    const budgetsIntegration = new apigateway.LambdaIntegration(budgetsLambda);
    const softwareIntegration = new apigateway.LambdaIntegration(softwareLambda);
    const forecastIntegration = new apigateway.LambdaIntegration(forecastLambda);
    const insightsIntegration = new apigateway.LambdaIntegration(insightsLambda);
    const reportsIntegration = new apigateway.LambdaIntegration(reportsLambda);
    const userProfileIntegration = new apigateway.LambdaIntegration(userProfileLambda);

    // API Resources and Methods

    // /clients
    const clients = api.root.addResource('clients');
    clients.addMethod('GET', clientsIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    clients.addMethod('POST', clientsIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    const client = clients.addResource('{clientId}');
    client.addMethod('GET', clientsIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    client.addMethod('PUT', clientsIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    client.addMethod('DELETE', clientsIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    const clientMetrics = client.addResource('metrics');
    clientMetrics.addMethod('GET', clientsIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // /budgets
    const budgets = api.root.addResource('budgets');
    budgets.addMethod('GET', budgetsIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    budgets.addMethod('POST', budgetsIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    const budget = budgets.addResource('{budgetId}');
    budget.addMethod('GET', budgetsIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    budget.addMethod('PUT', budgetsIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // /software
    const software = api.root.addResource('software');
    software.addMethod('GET', softwareIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    software.addMethod('POST', softwareIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // /forecast
    const forecast = api.root.addResource('forecast');
    forecast.addMethod('GET', forecastIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // /insights
    const insights = api.root.addResource('insights');
    insights.addMethod('GET', insightsIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    insights.addMethod('POST', insightsIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // /reports
    const reports = api.root.addResource('reports');
    reports.addMethod('POST', reportsIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    reports.addMethod('GET', reportsIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // /user
    const user = api.root.addResource('user');
    
    // /user/profile
    const profile = user.addResource('profile');
    profile.addMethod('GET', userProfileIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    profile.addMethod('PUT', userProfileIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    
    // /user/onboarding
    const onboarding = user.addResource('onboarding');
    onboarding.addMethod('POST', userProfileIntegration, {
      authorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // ==================== CloudWatch Alarms ====================

    // API Gateway 5xx errors alarm
    api.metricServerError().createAlarm(this, 'ApiServerErrorAlarm', {
      threshold: 10,
      evaluationPeriods: 2,
      alarmDescription: 'Alert when API has too many 5xx errors',
      alarmName: 'ProfitPilot-Api-ServerErrors',
    });

    // Lambda errors alarm
    clientsLambda.metricErrors().createAlarm(this, 'ClientsLambdaErrorAlarm', {
      threshold: 5,
      evaluationPeriods: 2,
      alarmDescription: 'Alert when Clients Lambda has errors',
      alarmName: 'ProfitPilot-Clients-Errors',
    });

    // ==================== Outputs ====================

    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway URL',
      exportName: 'ProfitPilot-ApiUrl',
    });

    new cdk.CfnOutput(this, 'UserPoolId', {
      value: userPool.userPoolId,
      description: 'Cognito User Pool ID',
      exportName: 'ProfitPilot-UserPoolId',
    });

    new cdk.CfnOutput(this, 'UserPoolClientId', {
      value: userPoolClient.userPoolClientId,
      description: 'Cognito User Pool Client ID',
      exportName: 'ProfitPilot-UserPoolClientId',
    });

    new cdk.CfnOutput(this, 'ReportsBucketName', {
      value: reportsBucket.bucketName,
      description: 'S3 Reports Bucket Name',
      exportName: 'ProfitPilot-ReportsBucket',
    });

    new cdk.CfnOutput(this, 'ClientsTableName', {
      value: clientsTable.tableName,
      description: 'DynamoDB Clients Table Name',
      exportName: 'ProfitPilot-ClientsTable',
    });

    new cdk.CfnOutput(this, 'Region', {
      value: this.region,
      description: 'AWS Region',
      exportName: 'ProfitPilot-Region',
    });
  }
}
