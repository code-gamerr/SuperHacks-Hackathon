# 📊 ProfitPilot - MSP Profitability Dashboard

A unified analytics dashboard for Managed Service Providers (MSPs) and enterprise IT teams to analyze profitability, monitor budgets, track software usage, and receive AI-driven growth recommendations.

## 🏗️ Architecture

### AWS Services Used:
- **Frontend**: Next.js on AWS Amplify / S3 + CloudFront
- **Backend**: AWS Lambda (Node.js) + API Gateway
- **Database**: Amazon DynamoDB
- **Authentication**: Amazon Cognito
- **AI/ML**: Amazon SageMaker (forecasting & recommendations)
- **Analytics**: Amazon QuickSight (optional)
- **Storage**: Amazon S3 (reports & assets)
- **Monitoring**: CloudWatch + X-Ray
- **IaC**: AWS CDK (TypeScript)

## 📁 Project Structure

```
profitpilot/
├── frontend/                 # Next.js React application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Next.js pages
│   │   ├── services/       # AWS SDK integrations
│   │   ├── contexts/       # React contexts (Auth, etc.)
│   │   └── utils/          # Helper functions
│   └── public/             # Static assets
├── backend/                 # Lambda functions
│   ├── src/
│   │   ├── handlers/       # Lambda function handlers
│   │   ├── services/       # Business logic
│   │   ├── models/         # Data models
│   │   └── utils/          # Utilities
│   └── layers/             # Lambda layers (shared code)
├── infrastructure/          # AWS CDK code
│   ├── lib/
│   │   ├── stacks/         # CDK stacks
│   │   └── constructs/     # Reusable constructs
│   └── bin/                # CDK app entry point
├── scripts/                 # Utility scripts
│   ├── seed-dynamodb.js    # Seed database with mock data
│   └── deploy.sh           # Deployment script
└── docs/                    # Documentation
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- AWS CLI configured with appropriate credentials
- AWS CDK CLI: `npm install -g aws-cdk`

### Installation

1. **Clone and install dependencies:**
```bash
npm run install:all
```

2. **Configure environment variables:**
```bash
# Copy example env files
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env
```

3. **Deploy infrastructure:**
```bash
cd infrastructure
npm run deploy
```

4. **Seed database with mock data:**
```bash
npm run seed:data
```

5. **Run frontend locally:**
```bash
npm run dev:frontend
```

## 🔧 Configuration

### Frontend Environment Variables
Create `frontend/.env.local`:
```
NEXT_PUBLIC_API_URL=https://your-api-gateway-url
NEXT_PUBLIC_USER_POOL_ID=your-cognito-user-pool-id
NEXT_PUBLIC_USER_POOL_CLIENT_ID=your-cognito-client-id
NEXT_PUBLIC_REGION=us-east-1
```

### Backend Environment Variables
Automatically configured via CDK deployment.

## 📊 Features

### 1. Dashboard
- Real-time profit margins visualization
- Spend vs budget comparison
- Key performance indicators (KPIs)
- Interactive charts (Chart.js)

### 2. Client Insights
- Per-client revenue and cost analysis
- Profit margin calculations
- Client profitability ranking
- Historical trends

### 3. Software Usage Analyzer
- Active vs used license comparison
- Optimization recommendations
- Cost savings opportunities
- Usage patterns

### 4. Forecast Engine
- Next month spend predictions
- SageMaker-powered ML models
- Confidence intervals
- Trend analysis

### 5. AI Insights
- Cost reduction recommendations
- Upsell potential identification
- Churn risk alerts
- Growth opportunities

### 6. Reports
- PDF export functionality
- S3-stored reports
- Email distribution (optional)
- Scheduled reports

## 👥 Role-Based Access Control

- **Admin**: Full access to all features
- **Finance**: Access to financial data and reports
- **Analyst**: Read-only access to analytics

## 🔐 Authentication Flow

1. User signs in via Cognito hosted UI
2. Receives JWT tokens
3. Frontend stores tokens securely
4. API Gateway validates tokens
5. Lambda functions access user context

## 📦 Deployment

### Deploy to AWS Amplify
```bash
cd frontend
amplify init
amplify add hosting
amplify publish
```

### Deploy Infrastructure Only
```bash
cd infrastructure
cdk deploy --all
```

### Update Backend Functions
```bash
cd backend
npm run deploy
```

## 🧪 Testing

```bash
# Frontend tests
cd frontend
npm test

# Backend tests
cd backend
npm test
```

## 📈 Monitoring

- CloudWatch Logs: Lambda function logs
- CloudWatch Metrics: API Gateway, DynamoDB metrics
- X-Ray: Distributed tracing
- CloudWatch Alarms: Error rate, latency alerts

## 🛠️ Development

### Local Development
```bash
# Run frontend dev server
npm run dev:frontend

# Test Lambda functions locally
cd backend
sam local start-api
```

## 📝 API Endpoints

- `GET /clients` - List all clients
- `GET /clients/{id}` - Get client details
- `GET /clients/{id}/metrics` - Get client profitability metrics
- `GET /budgets` - List all budgets
- `GET /budgets/{id}` - Get budget details
- `GET /software` - List software licenses
- `GET /forecast` - Get spending forecast
- `GET /insights` - Get AI-driven recommendations
- `POST /reports` - Generate report

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions, please open a GitHub issue.

## 🎯 Roadmap

- [ ] Multi-tenancy support
- [ ] Advanced QuickSight integration
- [ ] Mobile app (React Native)
- [ ] Slack/Teams notifications
- [ ] Advanced ML models (churn prediction)
- [ ] API rate limiting
- [ ] GraphQL API option

---

Built with ❤️ using AWS Cloud Services
