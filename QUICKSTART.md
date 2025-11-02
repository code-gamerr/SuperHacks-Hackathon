# 🚀 Quick Start Guide - ProfitPilot

## Current Status

✅ **Frontend Running**: http://localhost:3000  
✅ **Dependencies Installed**: All packages ready  
✅ **Backend Built**: TypeScript compiled successfully  

---

## Option 1: Run Frontend Locally (Current Setup)

The frontend is now running at **http://localhost:3000**

**Note**: Without AWS deployment, authentication and API calls won't work yet. You'll see the login screen but cannot authenticate.

---

## Option 2: Full AWS Deployment

To deploy the complete application to AWS with all features working:

### Step 1: Verify AWS CLI Configuration

```powershell
aws configure
# Enter your AWS Access Key ID
# Enter your AWS Secret Access Key
# Enter default region (e.g., us-east-1)
```

### Step 2: Bootstrap CDK (First Time Only)

```powershell
cd C:\dev\Amazon\tester\infrastructure
cdk bootstrap
```

### Step 3: Deploy Infrastructure

```powershell
cd C:\dev\Amazon\tester\infrastructure
npm run build
cdk deploy --all --require-approval never
```

This will create:
- DynamoDB tables
- Lambda functions
- API Gateway
- Cognito User Pool
- S3 bucket
- CloudWatch logs

**Time**: ~10-15 minutes

### Step 4: Get Deployment Outputs

After deployment completes, run:

```powershell
$API_URL = aws cloudformation describe-stacks --stack-name ProfitPilotStack --query "Stacks[0].Outputs[?OutputKey=='ApiUrl'].OutputValue" --output text

$USER_POOL_ID = aws cloudformation describe-stacks --stack-name ProfitPilotStack --query "Stacks[0].Outputs[?OutputKey=='UserPoolId'].OutputValue" --output text

$USER_POOL_CLIENT_ID = aws cloudformation describe-stacks --stack-name ProfitPilotStack --query "Stacks[0].Outputs[?OutputKey=='UserPoolClientId'].OutputValue" --output text

Write-Host "API URL: $API_URL"
Write-Host "User Pool ID: $USER_POOL_ID"
Write-Host "User Pool Client ID: $USER_POOL_CLIENT_ID"
```

### Step 5: Update Frontend Environment

Update `frontend\.env.local` with the real values:

```env
NEXT_PUBLIC_API_URL=<API_URL from above>
NEXT_PUBLIC_USER_POOL_ID=<USER_POOL_ID from above>
NEXT_PUBLIC_USER_POOL_CLIENT_ID=<USER_POOL_CLIENT_ID from above>
NEXT_PUBLIC_REGION=us-east-1
```

### Step 6: Seed Database

```powershell
cd C:\dev\Amazon\tester
node scripts\seed-dynamodb.js
```

### Step 7: Restart Frontend

```powershell
# Stop the current dev server (Ctrl+C in the terminal)
cd C:\dev\Amazon\tester\frontend
npm run dev
```

Visit http://localhost:3000 and create an account!

---

## Testing the Application

### 1. Create Account
- Go to http://localhost:3000
- Click "Create Account"
- Enter email and password
- Verify email (check inbox)

### 2. Sign In
- Use your credentials to sign in
- You'll be redirected to the dashboard

### 3. Explore Features
- **Dashboard**: View KPIs and charts
- **Clients**: See mock client data
- **Budgets**: Check budget utilization
- **Software**: License optimization
- **Forecast**: Spending predictions
- **Insights**: AI recommendations

---

## Add User to Admin Group (Optional)

```powershell
aws cognito-idp admin-add-user-to-group `
  --user-pool-id <YOUR_USER_POOL_ID> `
  --username <YOUR_EMAIL> `
  --group-name Admin
```

---

## Costs Estimate

**Monthly costs for light usage (~100 users):**
- DynamoDB: $2-5
- Lambda: $1-3 (mostly free tier)
- API Gateway: $1-2
- S3: $0.50
- Cognito: $0 (free tier)
- **Total: $5-15/month**

---

## Troubleshooting

### Issue: "Cannot find AWS credentials"
**Solution**: Run `aws configure` and enter your credentials

### Issue: "Stack already exists"
**Solution**: Either use the existing stack or delete it first:
```powershell
cd infrastructure
cdk destroy
```

### Issue: Frontend shows login but can't authenticate
**Solution**: Make sure you've:
1. Deployed infrastructure
2. Updated `.env.local` with real values
3. Restarted the dev server

### Issue: API errors (401/403)
**Solution**: Check that:
1. Cognito User Pool is deployed
2. User is verified
3. JWT token is valid

---

## Clean Up (Delete Everything)

⚠️ **Warning**: This deletes all data!

```powershell
cd C:\dev\Amazon\tester\infrastructure
cdk destroy --all
```

---

## Current Status Summary

✅ Project created  
✅ Dependencies installed  
✅ Backend compiled  
✅ Frontend running locally  
⏳ AWS deployment pending  

**Next Step**: Run Option 2 above to deploy to AWS and enable all features!

---

## Quick Commands Reference

```powershell
# Install all dependencies
npm run install:all

# Build backend
cd backend; npm run build

# Run frontend
cd frontend; npm run dev

# Deploy infrastructure
cd infrastructure; cdk deploy --all

# Seed database
node scripts\seed-dynamodb.js

# View Lambda logs
aws logs tail /aws/lambda/ProfitPilot-Clients --follow

# Delete everything
cd infrastructure; cdk destroy --all
```

---

**Need Help?** Check the docs:
- 📚 [DEPLOYMENT.md](../docs/DEPLOYMENT.md)
- 📊 [API.md](../docs/API.md)
- 🏗️ [ARCHITECTURE.md](../docs/ARCHITECTURE.md)
