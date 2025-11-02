# 🚀 ProfitPilot Deployment Guide

Complete step-by-step guide to deploy ProfitPilot to AWS.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Manual Deployment](#manual-deployment)
- [Post-Deployment](#post-deployment)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
1. **Node.js 18+** and **npm**
   ```bash
   node --version  # Should be 18.x or higher
   npm --version
   ```

2. **AWS CLI**
   ```bash
   aws --version
   ```
   Configure with credentials:
   ```bash
   aws configure
   ```

3. **AWS CDK**
   ```bash
   npm install -g aws-cdk
   cdk --version
   ```

### AWS Account Requirements
- Active AWS account with appropriate permissions
- IAM permissions for:
  - DynamoDB (CreateTable, PutItem, etc.)
  - Lambda (CreateFunction, InvokeFunction)
  - API Gateway (CreateRestApi)
  - Cognito (CreateUserPool)
  - S3 (CreateBucket, PutObject)
  - CloudFormation (CreateStack)
  - IAM (CreateRole, AttachRolePolicy)

---

## Quick Start

### Option 1: Automated Deployment (Recommended)

**For Windows (PowerShell):**
```powershell
.\scripts\deploy.ps1
```

**For Linux/Mac:**
```bash
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

This script will:
1. ✅ Check prerequisites
2. 📦 Install all dependencies
3. 🔨 Build backend and frontend
4. 🏗️ Deploy infrastructure to AWS
5. ⚙️ Configure environment variables
6. 🌱 Seed database with mock data

---

## Manual Deployment

### Step 1: Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install infrastructure dependencies
cd infrastructure
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### Step 2: Build Backend

```bash
cd backend
npm run build
cd ..
```

### Step 3: Deploy Infrastructure

```bash
cd infrastructure
npm run build

# Bootstrap CDK (first time only)
cdk bootstrap

# Deploy all stacks
cdk deploy --all --require-approval never

cd ..
```

### Step 4: Retrieve Deployment Outputs

After deployment, get the stack outputs:

```bash
# Get API URL
aws cloudformation describe-stacks \
  --stack-name ProfitPilotStack \
  --query "Stacks[0].Outputs[?OutputKey=='ApiUrl'].OutputValue" \
  --output text

# Get User Pool ID
aws cloudformation describe-stacks \
  --stack-name ProfitPilotStack \
  --query "Stacks[0].Outputs[?OutputKey=='UserPoolId'].OutputValue" \
  --output text

# Get User Pool Client ID
aws cloudformation describe-stacks \
  --stack-name ProfitPilotStack \
  --query "Stacks[0].Outputs[?OutputKey=='UserPoolClientId'].OutputValue" \
  --output text
```

### Step 5: Configure Frontend

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=<your-api-url-from-step-4>
NEXT_PUBLIC_USER_POOL_ID=<your-user-pool-id>
NEXT_PUBLIC_USER_POOL_CLIENT_ID=<your-client-id>
NEXT_PUBLIC_REGION=us-east-1
```

### Step 6: Seed Database

```bash
node scripts/seed-dynamodb.js
```

### Step 7: Run Frontend Locally

```bash
cd frontend
npm run dev
```

Visit http://localhost:3000

---

## Post-Deployment

### Create Your First User

1. Navigate to http://localhost:3000
2. Click "Create Account"
3. Enter email and password
4. Verify email (check inbox)
5. Sign in

### Add User to Admin Group (Optional)

```bash
aws cognito-idp admin-add-user-to-group \
  --user-pool-id <your-user-pool-id> \
  --username <your-username> \
  --group-name Admin
```

### Test API Endpoints

```bash
# Get JWT token from Cognito (after login)
TOKEN="<your-jwt-token>"

# Test clients endpoint
curl -H "Authorization: Bearer $TOKEN" \
  https://your-api-url/clients

# Test insights endpoint
curl -H "Authorization: Bearer $TOKEN" \
  https://your-api-url/insights
```

---

## Production Deployment

### Deploy Frontend to AWS Amplify

```bash
cd frontend

# Install Amplify CLI
npm install -g @aws-amplify/cli

# Initialize Amplify
amplify init

# Add hosting
amplify add hosting

# Choose options:
# - Hosting with Amplify Console
# - Manual deployment

# Publish
amplify publish
```

### Deploy Frontend to S3 + CloudFront

```bash
cd frontend

# Build production
npm run build

# Deploy to S3
aws s3 sync out/ s3://your-bucket-name \
  --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id YOUR_DIST_ID \
  --paths "/*"
```

---

## Monitoring & Logs

### View Lambda Logs

```bash
# View logs for specific function
aws logs tail /aws/lambda/ProfitPilot-Clients --follow

# Search logs
aws logs filter-log-events \
  --log-group-name /aws/lambda/ProfitPilot-Clients \
  --filter-pattern "ERROR"
```

### View API Gateway Logs

```bash
aws logs tail ProfitPilotApi-AccessLogs --follow
```

### CloudWatch Dashboard

1. Navigate to CloudWatch Console
2. View metrics for:
   - API Gateway requests
   - Lambda invocations
   - DynamoDB operations
   - Error rates

---

## Troubleshooting

### Issue: CDK Bootstrap Failed

**Solution:**
```bash
cdk bootstrap aws://ACCOUNT-ID/REGION
```

### Issue: Lambda Function Timeout

**Solution:** Increase timeout in `infrastructure/lib/stacks/profitpilot-stack.ts`:
```typescript
timeout: cdk.Duration.seconds(60), // Increase from 30
```

### Issue: CORS Errors

**Solution:** Check API Gateway CORS configuration in CDK stack.

### Issue: Cognito Authentication Fails

**Solution:**
1. Verify User Pool ID and Client ID in `.env.local`
2. Check user is verified
3. Ensure user is in correct group

### Issue: DynamoDB Access Denied

**Solution:** Verify Lambda execution role has DynamoDB permissions.

### Issue: Frontend Build Fails

**Solution:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

## Cleanup

### Delete All Resources

**⚠️ Warning: This will delete all data!**

```bash
cd infrastructure
cdk destroy --all
```

### Manual Cleanup

1. Delete CloudFormation stacks
2. Empty S3 buckets
3. Delete Cognito User Pool
4. Delete DynamoDB tables
5. Delete CloudWatch Log Groups

---

## Cost Estimation

### Monthly Costs (Estimated)

- **DynamoDB:** $0-5 (Pay-per-request)
- **Lambda:** $0-10 (Free tier: 1M requests)
- **API Gateway:** $0-5 (Free tier: 1M requests)
- **Cognito:** $0 (Free tier: 50,000 MAUs)
- **S3:** $0-1
- **CloudWatch:** $0-3

**Total: $0-25/month** (mostly covered by AWS Free Tier)

---

## Security Best Practices

1. **Enable MFA** for AWS root account
2. **Use IAM roles** with least privilege
3. **Enable CloudTrail** for audit logging
4. **Encrypt data** at rest and in transit
5. **Rotate credentials** regularly
6. **Use Secrets Manager** for sensitive data
7. **Enable WAF** for API Gateway
8. **Set up CloudWatch Alarms** for anomalies

---

## Next Steps

1. ✅ Customize branding and UI
2. ✅ Add more dashboard widgets
3. ✅ Integrate with real data sources
4. ✅ Set up CI/CD pipeline
5. ✅ Add automated testing
6. ✅ Configure custom domain
7. ✅ Enable SSL/TLS
8. ✅ Set up monitoring alerts

---

## Support

For issues or questions:
- Check [README.md](../README.md)
- Review AWS documentation
- Check CloudWatch logs
- Open a GitHub issue

---

**Happy Deploying! 🚀**
