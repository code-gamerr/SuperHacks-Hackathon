# 🚀 ProfitPilot - MSP Analytics Dashboard

A comprehensive Managed Service Provider (MSP) analytics and profitability dashboard built with Next.js and AWS serverless architecture.

## 🌟 Features

- **Real-time Analytics** - Track client profitability and performance metrics
- **Budget Management** - Monitor and forecast departmental budgets
- **Client Management** - Comprehensive client relationship tracking
- **Software License Tracking** - Monitor software usage and costs
- **AI-Powered Insights** - Automated business intelligence recommendations
- **Financial Forecasting** - Predict revenue and spending trends
- **Custom Reports** - Generate detailed business reports

## 🏗️ Architecture

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling with dark theme
- **Framer Motion** - Smooth animations and transitions
- **AWS Amplify UI** - Authentication components

### Backend (AWS Serverless)
- **API Gateway** - RESTful API endpoints
- **Lambda Functions** - Serverless compute for business logic
- **DynamoDB** - NoSQL database for data storage
- **AWS Cognito** - User authentication and management
- **S3** - File storage for reports and assets
- **CloudWatch** - Monitoring and logging

## 🚀 Live Demo

**Production URL:** [Your Vercel Deployment]

## 📋 Environment Variables

The following environment variables are required for deployment:

```bash
NEXT_PUBLIC_API_URL=https://your-api-gateway-url/prod/
NEXT_PUBLIC_USER_POOL_ID=your-cognito-user-pool-id
NEXT_PUBLIC_USER_POOL_CLIENT_ID=your-cognito-client-id
NEXT_PUBLIC_REGION=us-east-1
NEXT_PUBLIC_CLIENTS_TABLE=your-dynamodb-table-name
NEXT_PUBLIC_REPORTS_BUCKET=your-s3-bucket-name
```

## 🛠️ Deployment

### Vercel Deployment (Recommended)

1. **Fork this repository** to your GitHub account
2. **Connect to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Set the root directory to `frontend`
3. **Add Environment Variables** in Vercel dashboard
4. **Deploy!**

### AWS Backend Deployment

1. **Prerequisites**:
   ```bash
   npm install -g aws-cdk
   aws configure
   ```

2. **Deploy Infrastructure**:
   ```bash
   cd infrastructure
   npm install
   cdk bootstrap
   cdk deploy
   ```

3. **Update Environment Variables** with the deployment outputs

## 📁 Project Structure

```
├── frontend/                 # Next.js frontend application
│   ├── src/
│   │   ├── app/             # App Router pages
│   │   ├── components/      # Reusable React components
│   │   ├── lib/            # Utility libraries and config
│   │   └── services/       # API service layer
├── backend/                 # Lambda function source code
├── infrastructure/          # AWS CDK infrastructure code
├── scripts/                # Deployment and utility scripts
└── docs/                   # Documentation
```

## 🎨 Design System

- **Dark Theme** - Professional glass morphism design
- **Responsive Layout** - Mobile-first responsive design
- **Component Library** - Reusable UI components
- **Animation System** - Smooth micro-interactions
- **Typography** - Consistent text styling

## 🔐 Authentication

- **AWS Cognito** integration
- **JWT token** management
- **Multi-factor authentication** support
- **Password reset** functionality
- **Social login** options

## 📊 Data Management

- **Real-time updates** with DynamoDB
- **Data validation** and sanitization
- **Automated backups** and recovery
- **GDPR compliance** features
- **Export capabilities**

## 🧪 Testing

```bash
# Run frontend tests
cd frontend
npm test

# Run backend tests
cd backend
npm test
```

## 📈 Monitoring

- **CloudWatch** logs and metrics
- **Error tracking** and alerting
- **Performance monitoring**
- **User analytics**

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

## 🆘 Support

For support and questions:
- Check the [Documentation](docs/)
- Review [Troubleshooting Guide](TROUBLESHOOTING.md)
- Open an issue on GitHub

## 🔗 Links

- [Live Demo](your-vercel-url)
- [Documentation](docs/)
- [AWS Architecture Diagram](docs/ARCHITECTURE.md)
- [API Documentation](docs/API.md)

---

Built with ❤️ for MSP businesses worldwide