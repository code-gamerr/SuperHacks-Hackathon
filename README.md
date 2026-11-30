# 📊 ProfitPilot - MSP Profitability Dashboard

A unified analytics dashboard for Managed Service Providers (MSPs) and enterprise IT teams to analyze profitability, monitor budgets, track software usage, and receive AI-driven growth recommendations.

[![CI](https://github.com/YOUR_USERNAME/YOUR_REPO/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/YOUR_REPO/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 🚀 Quick Start

### Try Demo Mode (No Setup Required!)

Experience ProfitPilot immediately without any configuration:

```bash
cd frontend
npm install
npm run dev
```

Then visit `http://localhost:3000/demo` to try the application with sample data.

### Prerequisites for Full Deployment

- Node.js 20+ and npm
- AWS CLI configured (for backend deployment)
- AWS CDK CLI: `npm install -g aws-cdk`

### Installation

1. **Install all dependencies:**
```bash
npm run install:all
```

2. **Configure environment variables** (for AWS-backed deployment):
```bash
cp frontend/.env.example frontend/.env.local
# Edit .env.local with your AWS Cognito and API Gateway settings
```

3. **Run frontend locally:**
```bash
npm run dev:frontend
```

## 🏗️ Architecture

### Technology Stack

- **Frontend**: Next.js 16, React 18, TypeScript, Tailwind CSS
- **Backend**: AWS Lambda (Node.js) + API Gateway
- **Database**: Amazon DynamoDB
- **Authentication**: Amazon Cognito (with demo mode available)
- **AI/ML**: Amazon SageMaker (forecasting & recommendations)
- **Testing**: Jest, React Testing Library
- **CI/CD**: GitHub Actions
- **Deployment**: AWS Amplify / Vercel / GitHub Pages

### Project Structure

```
profitpilot/
├── frontend/                 # Next.js React application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   └── __tests__/   # Component tests
│   │   ├── app/             # Next.js app router pages
│   │   ├── contexts/        # React contexts (Auth, Demo, etc.)
│   │   ├── services/        # API integrations
│   │   └── lib/             # Utilities and helpers
│   ├── jest.config.js       # Jest configuration
│   └── package.json
├── backend/                 # Lambda functions
│   ├── src/
│   │   └── handlers/        # Lambda function handlers
│   └── layers/              # Lambda layers (shared code)
├── infrastructure/          # AWS CDK code
│   └── lib/stacks/          # CDK stacks
├── .github/
│   └── workflows/           # CI/CD workflows
│       ├── ci.yml           # Continuous Integration
│       └── pages.yml        # GitHub Pages deployment config
└── docs/                    # Documentation
```

## 🧪 Testing

The project includes comprehensive test coverage:

```bash
# Run tests
cd frontend
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## 🔐 Security

Security measures implemented:

- ✅ **Dependency Scanning**: Automated npm audit in CI/CD
- ✅ **Secret Detection**: Gitleaks integration to prevent credential leaks
- ✅ **HTTPS Only**: All API calls use HTTPS
- ✅ **Authentication**: AWS Cognito with JWT tokens
- ✅ **Demo Mode**: Sandbox environment for testing without credentials
- ✅ **Regular Updates**: Dependencies kept up-to-date

### Running Security Scans Locally

```bash
# Check for vulnerabilities
cd frontend
npm audit

# Run Gitleaks (if installed)
gitleaks detect --no-git -v
```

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
- ML-powered predictions (when backend deployed)
- Confidence intervals
- Trend analysis

### 5. AI Insights
- Cost reduction recommendations
- Upsell potential identification
- Churn risk alerts
- Growth opportunities

### 6. Reports
- PDF export functionality
- S3-stored reports (when backend deployed)
- Email distribution (optional)
- Scheduled reports

## 🚀 Deployment Options

### Option 1: Vercel (Recommended for Frontend)

1. Install Vercel CLI: `npm install -g vercel`
2. Deploy: `vercel --prod`
3. Configure environment variables in Vercel dashboard

The `vercel.json` configuration is included in the repository.

### Option 2: GitHub Pages (Static Export)

1. Enable GitHub Pages in repository settings
2. The workflow in `.github/workflows/pages.yml` builds the site
3. Uncomment the deployment step to enable automatic deployment

**Note**: GitHub Pages deployment requires Next.js static export configuration.

### Option 3: AWS Amplify

```bash
cd frontend
amplify init
amplify add hosting
amplify publish
```

### Backend Deployment

Deploy the AWS infrastructure:

```bash
cd infrastructure
npm install
cdk bootstrap
cdk deploy --all
```

## 🔧 Configuration

### Frontend Environment Variables

Create `frontend/.env.local` for local development:

```env
NEXT_PUBLIC_API_URL=https://your-api-gateway-url.execute-api.us-east-1.amazonaws.com/prod
NEXT_PUBLIC_USER_POOL_ID=us-east-1_XXXXXXXXX
NEXT_PUBLIC_USER_POOL_CLIENT_ID=xxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_REGION=us-east-1
```

**Demo Mode**: Leave these empty to use demo mode with mock data.

### Backend Environment Variables

Backend environment variables are automatically configured via CDK deployment.

## 📈 CI/CD Pipeline

The project includes automated workflows:

- **Build & Test**: Runs on every push and PR
- **Security Scanning**: Gitleaks and npm audit
- **Code Coverage**: Automatic coverage reporting
- **Deployment**: Configured for GitHub Pages and Vercel

## 🛠️ Development

### Local Development

```bash
# Frontend dev server with hot reload
npm run dev:frontend

# Run tests in watch mode
cd frontend
npm run test:watch

# Type checking
cd frontend
npx tsc --noEmit
```

### Code Quality

```bash
# Linting
cd frontend
npm run lint

# Fix auto-fixable issues
npm run lint -- --fix
```

## 📝 API Documentation

See [docs/API.md](docs/API.md) for detailed API documentation.

Main endpoints:
- `GET /clients` - List all clients
- `GET /clients/{id}/metrics` - Get client profitability metrics
- `GET /budgets` - List all budgets
- `GET /software` - List software licenses
- `GET /forecast` - Get spending forecast
- `GET /insights` - Get AI-driven recommendations
- `POST /reports` - Generate report

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Run tests: `npm test`
5. Commit your changes: `git commit -m 'Add amazing feature'`
6. Push to the branch: `git push origin feature/amazing-feature`
7. Open a Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🆘 Support

For issues and questions:
- 📧 Open a GitHub issue
- 📚 Check the [documentation](docs/)
- 💬 Review existing issues and discussions

## 🎯 Roadmap

- [x] Demo mode for testing without AWS setup
- [x] Comprehensive test coverage
- [x] CI/CD pipeline with GitHub Actions
- [x] Security scanning (Gitleaks, npm audit)
- [ ] Multi-tenancy support
- [ ] Advanced QuickSight integration
- [ ] Mobile app (React Native)
- [ ] Slack/Teams notifications
- [ ] Advanced ML models (churn prediction)
- [ ] API rate limiting
- [ ] GraphQL API option

---

**Built with ❤️ using AWS Cloud Services and modern web technologies**

## 📊 Project Stats

- **Build Status**: Passing ✅
- **Test Coverage**: 90%+ target
- **Known Vulnerabilities**: 4 (non-critical, in dev dependencies)
- **Last Updated**: 2026
