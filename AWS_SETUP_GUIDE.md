# 🚀 AWS Configuration Guide for ProfitPilot

## Prerequisites ✅
- ✅ AWS CLI installed (v2.31.22 detected)
- ✅ Node.js and npm installed
- ✅ Project dependencies installed
- ⏳ AWS Account (needed)
- ⏳ AWS IAM credentials (needed)

---

## Step 1: Configure AWS CLI Credentials

### Option A: Interactive Configuration (Recommended)

Run this command and follow the prompts:

```powershell
aws configure
```

You'll be asked for:
1. **AWS Access Key ID**: Get this from AWS IAM Console
2. **AWS Secret Access Key**: Get this from AWS IAM Console
3. **Default region**: Use `us-east-1` (or your preferred region)
4. **Default output format**: Use `json`

### Option B: Manual Configuration

Create/edit credentials file at: `C:\Users\<YourUsername>\.aws\credentials`

```ini
[default]
aws_access_key_id = YOUR_ACCESS_KEY_ID
aws_secret_access_key = YOUR_SECRET_ACCESS_KEY
```

And config file at: `C:\Users\<YourUsername>\.aws\config`

```ini
[default]
region = us-east-1
output = json
```

---

## Step 2: Get AWS Credentials (If You Don't Have Them)

### 2.1 Log in to AWS Console
Go to: https://console.aws.amazon.com/

### 2.2 Create IAM User (If Needed)
1. Navigate to **IAM** > **Users** > **Create user**
2. User name: `profitpilot-deployer`
3. Enable: **Provide user access to the AWS Management Console** (optional)
4. Click **Next**

### 2.3 Attach Permissions
Choose: **Attach policies directly**

Required policies:
- ✅ `AdministratorAccess` (for full deployment)
  
  OR for least privilege:
- ✅ `AmazonDynamoDBFullAccess`
- ✅ `AWSLambda_FullAccess`
- ✅ `AmazonAPIGatewayAdministrator`
- ✅ `AmazonCognitoPowerUser`
- ✅ `AmazonS3FullAccess`
- ✅ `CloudWatchFullAccess`
- ✅ `IAMFullAccess`
- ✅ `AWSCloudFormationFullAccess`

### 2.4 Create Access Keys
1. Go to **IAM** > **Users** > Select your user
2. Click **Security credentials** tab
3. Scroll to **Access keys** section
4. Click **Create access key**
5. Select: **Command Line Interface (CLI)**
6. Click **Next** > **Create access key**
7. ⚠️ **IMPORTANT**: Download and save these credentials securely!

---

## Step 3: Verify AWS Configuration

```powershell
# Test AWS credentials
aws sts get-caller-identity
```

Expected output:
```json
{
    "UserId": "AIDXXXXXXXXXXXXXXXXXX",
    "Account": "123456789012",
    "Arn": "arn:aws:iam::123456789012:user/profitpilot-deployer"
}
```

---

## Step 4: Bootstrap AWS CDK (First Time Only)

CDK needs to be bootstrapped in your AWS account once:

```powershell
cd C:\dev\Amazon\tester\infrastructure
npm install -g aws-cdk
cdk bootstrap
```

This creates an S3 bucket and other resources CDK needs.

---

## Step 5: Deploy Infrastructure to AWS

### 5.1 Build the Infrastructure Code

```powershell
cd C:\dev\Amazon\tester\infrastructure
npm run build
```

### 5.2 Preview Changes (Optional)

```powershell
cdk diff
```

### 5.3 Deploy Everything

```powershell
cdk deploy --all --require-approval never
```

⏱️ This takes **10-15 minutes** and creates:
- 4 DynamoDB tables (Clients, Budgets, Software, Insights)
- 6 Lambda functions
- API Gateway REST API
- Cognito User Pool
- S3 bucket for reports
- CloudWatch logs and alarms
- IAM roles and policies

---

## Step 6: Get Deployment Outputs

After deployment completes, retrieve the important values:

```powershell
# Get API Gateway URL
$API_URL = aws cloudformation describe-stacks `
  --stack-name ProfitPilotStack `
  --query "Stacks[0].Outputs[?OutputKey=='ApiUrl'].OutputValue" `
  --output text

# Get Cognito User Pool ID
$USER_POOL_ID = aws cloudformation describe-stacks `
  --stack-name ProfitPilotStack `
  --query "Stacks[0].Outputs[?OutputKey=='UserPoolId'].OutputValue" `
  --output text

# Get Cognito User Pool Client ID
$USER_POOL_CLIENT_ID = aws cloudformation describe-stacks `
  --stack-name ProfitPilotStack `
  --query "Stacks[0].Outputs[?OutputKey=='UserPoolClientId'].OutputValue" `
  --output text

# Display all values
Write-Host "`nDeployment Complete! 🎉`n"
Write-Host "API URL: $API_URL"
Write-Host "User Pool ID: $USER_POOL_ID"
Write-Host "User Pool Client ID: $USER_POOL_CLIENT_ID"
Write-Host "`nCopy these values to update your .env.local file"
```

---

## Step 7: Update Frontend Configuration

Edit `frontend\.env.local` with the real values from Step 6:

```env
NEXT_PUBLIC_API_URL=https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/prod
NEXT_PUBLIC_USER_POOL_ID=us-east-1_xxxxxxxxx
NEXT_PUBLIC_USER_POOL_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_REGION=us-east-1
```

---

## Step 8: Seed Database with Sample Data

```powershell
cd C:\dev\Amazon\tester

# Update scripts/seed-dynamodb.js with your table names if needed
node scripts\seed-dynamodb.js
```

This populates your DynamoDB tables with:
- 5 sample clients
- 4 sample budgets
- 4 software licenses
- AI-generated insights

---

## Step 9: Restart Frontend

```powershell
cd C:\dev\Amazon\tester\frontend
npm run dev
```

Visit: http://localhost:3000

---

## Step 10: Create Your First User

1. Go to http://localhost:3000
2. Click **Create Account**
3. Enter your email and password
4. Check your email for verification code
5. Enter the code and sign in
6. You'll be redirected to the dashboard! 🎉

---

## Step 11: Add User to Admin Group (Optional)

Give your user admin permissions:

```powershell
aws cognito-idp admin-add-user-to-group `
  --user-pool-id <YOUR_USER_POOL_ID> `
  --username <YOUR_EMAIL> `
  --group-name Admin
```

---

## 🎯 Quick Reference Commands

### Check AWS Status
```powershell
aws sts get-caller-identity              # Verify credentials
aws cloudformation list-stacks           # List all stacks
cdk list                                 # List CDK stacks
```

### View Resources
```powershell
# List DynamoDB tables
aws dynamodb list-tables

# List Lambda functions
aws lambda list-functions --query 'Functions[?starts_with(FunctionName, `ProfitPilot`)].FunctionName'

# List API Gateway APIs
aws apigateway get-rest-apis --query 'items[?name==`ProfitPilotAPI`]'

# List Cognito User Pools
aws cognito-idp list-user-pools --max-results 10
```

### Monitor Logs
```powershell
# Tail Lambda logs (replace function name)
aws logs tail /aws/lambda/ProfitPilot-Clients --follow

# View all log groups
aws logs describe-log-groups --log-group-name-prefix /aws/lambda/ProfitPilot
```

### Manage Users
```powershell
# List users in Cognito
aws cognito-idp list-users --user-pool-id <YOUR_USER_POOL_ID>

# Reset user password
aws cognito-idp admin-set-user-password `
  --user-pool-id <YOUR_USER_POOL_ID> `
  --username <EMAIL> `
  --password <NEW_PASSWORD> `
  --permanent
```

---

## 🧹 Clean Up (Delete Everything)

⚠️ **WARNING**: This deletes ALL data and resources!

```powershell
cd C:\dev\Amazon\tester\infrastructure
cdk destroy --all
```

Confirm with: `y`

---

## 💰 Cost Estimation

**Monthly costs for light usage (~100 users, 1000 requests/day):**

| Service | Estimated Cost |
|---------|---------------|
| DynamoDB (On-Demand) | $2-5 |
| Lambda (1M requests) | $0.20 |
| API Gateway | $1-2 |
| S3 Storage (1GB) | $0.02 |
| CloudWatch Logs | $0.50 |
| Cognito | $0 (free tier) |
| **Total** | **$5-10/month** |

Most services are within AWS Free Tier for first 12 months!

---

## 🔒 Security Best Practices

### 1. Secure Your Credentials
- ❌ NEVER commit `.env.local` or AWS credentials to Git
- ✅ Use `.gitignore` (already configured)
- ✅ Use AWS IAM roles in production

### 2. Enable MFA
```powershell
# Enable MFA for your AWS account
# Do this in AWS Console > IAM > Your User > Security credentials
```

### 3. Rotate Access Keys
- Rotate every 90 days
- Use AWS Secrets Manager for production

### 4. Configure Cognito
- Enable MFA for users (optional)
- Set password complexity requirements
- Configure account recovery

---

## 🐛 Troubleshooting

### Issue: "Unable to locate credentials"
**Solution:**
```powershell
aws configure
# Re-enter your credentials
```

### Issue: "Stack already exists"
**Solution:**
```powershell
# Either use existing stack or delete it first
cd infrastructure
cdk destroy
cdk deploy --all
```

### Issue: "Access Denied" errors
**Solution:**
- Verify IAM permissions
- Check: `aws sts get-caller-identity`
- Ensure user has required policies

### Issue: Can't sign in to app
**Solution:**
1. Verify `.env.local` has correct values
2. Check Cognito user is verified
3. Restart dev server: `npm run dev`

### Issue: API returns 401/403
**Solution:**
1. Check Cognito user is in correct group
2. Verify JWT token in browser dev tools
3. Check Lambda logs: `aws logs tail /aws/lambda/ProfitPilot-Clients --follow`

### Issue: DynamoDB table not found
**Solution:**
```powershell
# Verify tables exist
aws dynamodb list-tables

# Re-run seed script if needed
node scripts\seed-dynamodb.js
```

---

## 📚 Additional Resources

- [AWS CDK Documentation](https://docs.aws.amazon.com/cdk/)
- [AWS CLI Reference](https://docs.aws.amazon.com/cli/)
- [Cognito User Pools](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-identity-pools.html)
- [DynamoDB Developer Guide](https://docs.aws.amazon.com/dynamodb/)
- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)

---

## 🎉 You're All Set!

Your ProfitPilot application is now configured and ready to deploy to AWS!

**Current Status:**
- ✅ Frontend running locally
- ✅ AWS CLI configured
- ⏳ Ready to deploy infrastructure

**Next Action:**
```powershell
cd C:\dev\Amazon\tester\infrastructure
cdk deploy --all
```

Good luck! 🚀
