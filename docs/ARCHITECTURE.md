# 🏗️ ProfitPilot Architecture

## Overview

ProfitPilot is a serverless, cloud-native application built on AWS services. This document describes the architecture, design decisions, and data flow.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Browser                           │
│                     (React/Next.js App)                          │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ HTTPS
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                     AWS CloudFront                               │
│                  (Content Delivery)                              │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                      AWS Amplify                                 │
│                  (Frontend Hosting)                              │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     Amazon Cognito                               │
│                  (Authentication)                                │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  User Pool   │  │    Groups    │  │  JWT Tokens  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Amazon API Gateway                              │
│                  (REST API + CORS)                               │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Cognito Authorizer │ Throttling │ Request Validation      │  │
│  └──────────────────────────────────────────────────────────┘  │
└────┬────┬────┬────┬────┬────┬──────────────────────────────────┘
     │    │    │    │    │    │
     ▼    ▼    ▼    ▼    ▼    ▼
┌─────────────────────────────────────────────────────────────────┐
│                      AWS Lambda                                  │
│                  (Business Logic)                                │
│                                                                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │ Clients  │  │ Budgets  │  │ Software │  │ Forecast │       │
│  │ Handler  │  │ Handler  │  │ Handler  │  │ Handler  │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                                                                   │
│  ┌──────────┐  ┌──────────┐                                     │
│  │ Insights │  │ Reports  │                                     │
│  │ Handler  │  │ Handler  │                                     │
│  └──────────┘  └──────────┘                                     │
└────┬────┬────┬────────────┬──────────────────────┬──────────────┘
     │    │    │            │                      │
     ▼    ▼    ▼            ▼                      ▼
┌────────────────┐    ┌────────────┐      ┌──────────────┐
│   DynamoDB     │    │ SageMaker  │      │   Amazon S3  │
│   (NoSQL DB)   │    │ (ML Model) │      │  (Reports)   │
│                │    │            │      │              │
│ ┌────────────┐ │    │ ┌────────┐ │      │ ┌──────────┐ │
│ │  Clients   │ │    │ │Forecast│ │      │ │  PDFs    │ │
│ │  Budgets   │ │    │ │Insights│ │      │ │  JSON    │ │
│ │  Software  │ │    │ └────────┘ │      │ └──────────┘ │
│ │  Insights  │ │    └────────────┘      └──────────────┘
│ └────────────┘ │
└────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                  AWS CloudWatch                                  │
│              (Monitoring & Logging)                              │
│                                                                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │   Logs   │  │ Metrics  │  │  Alarms  │  │ X-Ray    │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
└─────────────────────────────────────────────────────────────────┘
```

## Components

### Frontend Layer

**Technology:** Next.js 14, React 18, TypeScript

**Components:**
- `Layout`: Main application layout with sidebar
- `Dashboard`: Overview with KPIs and charts
- `StatsCard`: Reusable metric display
- `ProfitChart`: Chart.js visualization
- `InsightsList`: AI-driven recommendations

**State Management:** React Hooks (useState, useEffect)

**Authentication:** AWS Amplify UI + Cognito

**API Client:** Axios with JWT interceptors

### API Layer

**Service:** Amazon API Gateway (REST API)

**Features:**
- Cognito authorization
- CORS configuration
- Request/response validation
- Throttling (1000 req/min)
- CloudWatch logging
- X-Ray tracing

**Endpoints:**
- `/clients` - Client management
- `/budgets` - Budget tracking
- `/software` - License management
- `/forecast` - ML predictions
- `/insights` - AI recommendations
- `/reports` - PDF generation

### Compute Layer

**Service:** AWS Lambda (Node.js 18.x)

**Functions:**
| Function | Purpose | Timeout | Memory |
|----------|---------|---------|--------|
| Clients | CRUD for clients | 30s | 512MB |
| Budgets | Budget management | 30s | 512MB |
| Software | License tracking | 30s | 512MB |
| Forecast | ML predictions | 60s | 1024MB |
| Insights | AI analysis | 60s | 1024MB |
| Reports | PDF generation | 60s | 1024MB |

**Shared Layer:**
- AWS SDK v3
- Common utilities
- Error handling

**Environment Variables:**
```
CLIENTS_TABLE=ProfitPilot-Clients
BUDGETS_TABLE=ProfitPilot-Budgets
SOFTWARE_TABLE=ProfitPilot-Software
INSIGHTS_TABLE=ProfitPilot-Insights
REPORTS_BUCKET=profitpilot-reports-*
REGION=us-east-1
```

### Data Layer

**Service:** Amazon DynamoDB

**Tables:**

1. **Clients Table**
   - Partition Key: `clientId` (String)
   - Sort Key: `timestamp` (Number)
   - GSI: `ClientNameIndex` on `clientName`
   - Attributes: revenue, cost, margin, status, industry

2. **Budgets Table**
   - Partition Key: `budgetId` (String)
   - Sort Key: `month` (String)
   - Attributes: allocated, spent, remaining, department

3. **Software Table**
   - Partition Key: `softwareId` (String)
   - Sort Key: `clientId` (String)
   - Attributes: licensesTotal, licensesUsed, costPerLicense

4. **Insights Table**
   - Partition Key: `insightId` (String)
   - Sort Key: `createdAt` (Number)
   - TTL: 30 days
   - Attributes: type, severity, title, recommendation

**Capacity Mode:** On-Demand (Pay-per-request)

**Features:**
- Point-in-time recovery
- DynamoDB Streams
- Encryption at rest

### Storage Layer

**Service:** Amazon S3

**Bucket:** `profitpilot-reports-{account-id}`

**Structure:**
```
reports/
  2024-10/
    report-001.json
    report-002.json
  2024-11/
    ...
```

**Lifecycle Policy:**
- Transition to Infrequent Access: 30 days
- Expiration: 90 days

**Security:**
- Block public access
- S3-managed encryption
- Bucket policies for Lambda access

### ML/AI Layer

**Service:** Amazon SageMaker (Future)

**Current Implementation:**
- Linear regression in Lambda
- Simple forecasting algorithm
- Rule-based insights

**Future Enhancements:**
- Deploy SageMaker endpoint
- Train custom models
- Real-time inference

### Authentication Layer

**Service:** Amazon Cognito

**User Pool:**
- Email/username login
- Password policy enforcement
- MFA support (optional)
- Email verification

**User Groups:**
- `Admin`: Full access
- `Finance`: Financial data
- `Analyst`: Read-only

**Token Management:**
- JWT tokens (1 hour expiry)
- Refresh tokens (30 days)
- Automatic refresh

### Monitoring Layer

**Services:**
- **CloudWatch Logs**: Lambda execution logs
- **CloudWatch Metrics**: Performance metrics
- **CloudWatch Alarms**: Error alerts
- **X-Ray**: Distributed tracing

**Key Metrics:**
- API latency (p50, p99)
- Lambda duration
- Error rates
- DynamoDB throughput

## Data Flow

### User Authentication Flow

```
1. User enters credentials
2. Frontend → Cognito: Sign-in request
3. Cognito validates credentials
4. Cognito → Frontend: JWT tokens
5. Frontend stores tokens
6. For each API call:
   a. Frontend adds JWT to header
   b. API Gateway validates token
   c. Lambda receives user context
```

### API Request Flow

```
1. Frontend makes API request
2. API Gateway receives request
3. Cognito Authorizer validates JWT
4. API Gateway invokes Lambda
5. Lambda processes business logic
6. Lambda reads/writes DynamoDB
7. Lambda returns response
8. API Gateway returns to frontend
9. Frontend updates UI
```

### Insights Generation Flow

```
1. User clicks "Generate Insights"
2. POST /insights
3. Lambda analyzes:
   - Client profitability data
   - Software license usage
   - Budget utilization
4. Lambda applies rules:
   - Low margin → Churn risk
   - High margin → Upsell opportunity
   - Under-utilized → Cost savings
   - Over budget → Alert
5. Lambda stores insights in DynamoDB
6. Response returned to frontend
7. Insights displayed in UI
```

## Security

### Defense in Depth

1. **Network Layer**
   - VPC for Lambda (optional)
   - Private subnets
   - Security groups

2. **Application Layer**
   - Cognito authentication
   - JWT validation
   - Input sanitization
   - Output encoding

3. **Data Layer**
   - Encryption at rest
   - Encryption in transit
   - Least privilege IAM roles

### IAM Roles

**Lambda Execution Role:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:Query",
        "dynamodb:Scan"
      ],
      "Resource": "arn:aws:dynamodb:*:*:table/ProfitPilot-*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject"
      ],
      "Resource": "arn:aws:s3:::profitpilot-reports-*/*"
    }
  ]
}
```

## Scalability

### Horizontal Scaling

- **Lambda**: Auto-scales to 1000 concurrent executions
- **DynamoDB**: On-demand capacity
- **API Gateway**: Handles millions of requests

### Performance Optimization

1. **Caching**
   - API Gateway caching (TTL: 300s)
   - Frontend caching (React Query)
   - DynamoDB DAX (future)

2. **Connection Pooling**
   - Reuse DynamoDB connections
   - Reuse S3 connections

3. **Code Optimization**
   - Minimize cold starts
   - Optimize bundle size
   - Use Lambda layers

## Cost Optimization

### Current Costs

**Monthly Estimate (100 active users):**
- DynamoDB: $2-5
- Lambda: $1-3
- API Gateway: $1-2
- S3: $0.50
- Cognito: $0 (Free tier)
- CloudWatch: $1-2

**Total: $5-15/month**

### Cost Reduction Strategies

1. Use Reserved Capacity for DynamoDB
2. Enable Lambda Reserved Concurrency
3. Implement API Gateway caching
4. Archive old data to Glacier
5. Use CloudFront for static assets

## Disaster Recovery

### Backup Strategy

- **DynamoDB**: Point-in-time recovery enabled
- **S3**: Versioning enabled
- **Code**: Version controlled in Git

### Recovery Time Objective (RTO)

- Infrastructure: 15 minutes (CDK redeploy)
- Data: 5 minutes (DynamoDB restore)

### Recovery Point Objective (RPO)

- Data loss: < 1 minute (continuous backup)

## Future Enhancements

1. **Multi-region Deployment**
   - Global DynamoDB tables
   - Multi-region Lambda
   - Route 53 failover

2. **Advanced ML**
   - SageMaker model training
   - Churn prediction
   - Anomaly detection

3. **Real-time Features**
   - WebSocket API
   - Live dashboard updates
   - Push notifications

4. **GraphQL API**
   - AWS AppSync
   - Real-time subscriptions
   - Offline sync

---

**Version:** 1.0.0  
**Last Updated:** 2024-10-27
