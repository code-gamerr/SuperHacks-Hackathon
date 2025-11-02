# ProfitPilot Deployment Script (PowerShell)
# This script deploys the entire ProfitPilot application to AWS

$ErrorActionPreference = "Stop"

Write-Host "🚀 Starting ProfitPilot Deployment..." -ForegroundColor Cyan
Write-Host ""

# Check prerequisites
Write-Host "📋 Checking prerequisites..." -ForegroundColor Yellow

if (!(Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js is not installed" -ForegroundColor Red
    exit 1
}

if (!(Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ npm is not installed" -ForegroundColor Red
    exit 1
}

if (!(Get-Command aws -ErrorAction SilentlyContinue)) {
    Write-Host "❌ AWS CLI is not installed" -ForegroundColor Red
    exit 1
}

if (!(Get-Command cdk -ErrorAction SilentlyContinue)) {
    Write-Host "❌ AWS CDK is not installed. Install it with: npm install -g aws-cdk" -ForegroundColor Red
    exit 1
}

Write-Host "✅ All prerequisites met" -ForegroundColor Green
Write-Host ""

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow

Write-Host "  Installing root dependencies..."
npm install

Write-Host "  Installing backend dependencies..."
cd backend
npm install
cd ..

Write-Host "  Installing infrastructure dependencies..."
cd infrastructure
npm install
cd ..

Write-Host "  Installing frontend dependencies..."
cd frontend
npm install
cd ..

Write-Host "✅ Dependencies installed" -ForegroundColor Green
Write-Host ""

# Build backend
Write-Host "🔨 Building backend..." -ForegroundColor Yellow
cd backend
npm run build
cd ..
Write-Host "✅ Backend built" -ForegroundColor Green
Write-Host ""

# Deploy infrastructure
Write-Host "🏗️  Deploying infrastructure with CDK..." -ForegroundColor Yellow
cd infrastructure
npm run build
cdk bootstrap
cdk deploy --all --require-approval never
cd ..
Write-Host "✅ Infrastructure deployed" -ForegroundColor Green
Write-Host ""

# Get outputs
Write-Host "📝 Retrieving deployment outputs..." -ForegroundColor Yellow
$API_URL = (aws cloudformation describe-stacks --stack-name ProfitPilotStack --query "Stacks[0].Outputs[?OutputKey=='ApiUrl'].OutputValue" --output text)
$USER_POOL_ID = (aws cloudformation describe-stacks --stack-name ProfitPilotStack --query "Stacks[0].Outputs[?OutputKey=='UserPoolId'].OutputValue" --output text)
$USER_POOL_CLIENT_ID = (aws cloudformation describe-stacks --stack-name ProfitPilotStack --query "Stacks[0].Outputs[?OutputKey=='UserPoolClientId'].OutputValue" --output text)
$REGION = (aws cloudformation describe-stacks --stack-name ProfitPilotStack --query "Stacks[0].Outputs[?OutputKey=='Region'].OutputValue" --output text)

Write-Host "✅ Outputs retrieved" -ForegroundColor Green
Write-Host ""

# Create frontend .env.local
Write-Host "⚙️  Configuring frontend..." -ForegroundColor Yellow
@"
NEXT_PUBLIC_API_URL=$API_URL
NEXT_PUBLIC_USER_POOL_ID=$USER_POOL_ID
NEXT_PUBLIC_USER_POOL_CLIENT_ID=$USER_POOL_CLIENT_ID
NEXT_PUBLIC_REGION=$REGION
"@ | Out-File -FilePath frontend\.env.local -Encoding UTF8

Write-Host "✅ Frontend configured" -ForegroundColor Green
Write-Host ""

# Seed database
Write-Host "🌱 Seeding database with mock data..." -ForegroundColor Yellow
node scripts\seed-dynamodb.js
Write-Host "✅ Database seeded" -ForegroundColor Green
Write-Host ""

# Build frontend
Write-Host "🔨 Building frontend..." -ForegroundColor Yellow
cd frontend
npm run build
cd ..
Write-Host "✅ Frontend built" -ForegroundColor Green
Write-Host ""

Write-Host ""
Write-Host "✅ Deployment completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "📊 ProfitPilot Deployment Summary:" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
Write-Host "API URL:              $API_URL" -ForegroundColor Yellow
Write-Host "User Pool ID:         $USER_POOL_ID" -ForegroundColor Yellow
Write-Host "User Pool Client ID:  $USER_POOL_CLIENT_ID" -ForegroundColor Yellow
Write-Host "Region:               $REGION" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
Write-Host ""
Write-Host "🎯 Next Steps:" -ForegroundColor Cyan
Write-Host "  1. Run 'cd frontend; npm run dev' to start the development server"
Write-Host "  2. Visit http://localhost:3000 to access ProfitPilot"
Write-Host "  3. Create a user account through the Cognito sign-up form"
Write-Host ""
Write-Host "For production deployment to Amplify:" -ForegroundColor Cyan
Write-Host "  1. cd frontend"
Write-Host "  2. amplify init"
Write-Host "  3. amplify add hosting"
Write-Host "  4. amplify publish"
Write-Host ""
