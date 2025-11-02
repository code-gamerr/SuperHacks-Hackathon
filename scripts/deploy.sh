#!/bin/bash

# ProfitPilot Deployment Script
# This script deploys the entire ProfitPilot application to AWS

set -e

echo "🚀 Starting ProfitPilot Deployment..."
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed${NC}"
    exit 1
fi

if ! command -v aws &> /dev/null; then
    echo -e "${RED}❌ AWS CLI is not installed${NC}"
    exit 1
fi

if ! command -v cdk &> /dev/null; then
    echo -e "${RED}❌ AWS CDK is not installed. Install it with: npm install -g aws-cdk${NC}"
    exit 1
fi

echo -e "${GREEN}✅ All prerequisites met${NC}"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."

echo "  Installing root dependencies..."
npm install

echo "  Installing backend dependencies..."
cd backend && npm install && cd ..

echo "  Installing infrastructure dependencies..."
cd infrastructure && npm install && cd ..

echo "  Installing frontend dependencies..."
cd frontend && npm install && cd ..

echo -e "${GREEN}✅ Dependencies installed${NC}"
echo ""

# Build backend
echo "🔨 Building backend..."
cd backend
npm run build
cd ..
echo -e "${GREEN}✅ Backend built${NC}"
echo ""

# Deploy infrastructure
echo "🏗️  Deploying infrastructure with CDK..."
cd infrastructure
npm run build
cdk bootstrap
cdk deploy --all --require-approval never
cd ..
echo -e "${GREEN}✅ Infrastructure deployed${NC}"
echo ""

# Get outputs
echo "📝 Retrieving deployment outputs..."
API_URL=$(aws cloudformation describe-stacks --stack-name ProfitPilotStack --query "Stacks[0].Outputs[?OutputKey=='ApiUrl'].OutputValue" --output text)
USER_POOL_ID=$(aws cloudformation describe-stacks --stack-name ProfitPilotStack --query "Stacks[0].Outputs[?OutputKey=='UserPoolId'].OutputValue" --output text)
USER_POOL_CLIENT_ID=$(aws cloudformation describe-stacks --stack-name ProfitPilotStack --query "Stacks[0].Outputs[?OutputKey=='UserPoolClientId'].OutputValue" --output text)
REGION=$(aws cloudformation describe-stacks --stack-name ProfitPilotStack --query "Stacks[0].Outputs[?OutputKey=='Region'].OutputValue" --output text)

echo -e "${GREEN}✅ Outputs retrieved${NC}"
echo ""

# Create frontend .env.local
echo "⚙️  Configuring frontend..."
cat > frontend/.env.local << EOF
NEXT_PUBLIC_API_URL=${API_URL}
NEXT_PUBLIC_USER_POOL_ID=${USER_POOL_ID}
NEXT_PUBLIC_USER_POOL_CLIENT_ID=${USER_POOL_CLIENT_ID}
NEXT_PUBLIC_REGION=${REGION}
EOF
echo -e "${GREEN}✅ Frontend configured${NC}"
echo ""

# Seed database
echo "🌱 Seeding database with mock data..."
node scripts/seed-dynamodb.js
echo -e "${GREEN}✅ Database seeded${NC}"
echo ""

# Build frontend
echo "🔨 Building frontend..."
cd frontend
npm run build
cd ..
echo -e "${GREEN}✅ Frontend built${NC}"
echo ""

echo ""
echo -e "${GREEN}✅ Deployment completed successfully!${NC}"
echo ""
echo "📊 ProfitPilot Deployment Summary:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "API URL:              ${YELLOW}${API_URL}${NC}"
echo -e "User Pool ID:         ${YELLOW}${USER_POOL_ID}${NC}"
echo -e "User Pool Client ID:  ${YELLOW}${USER_POOL_CLIENT_ID}${NC}"
echo -e "Region:               ${YELLOW}${REGION}${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🎯 Next Steps:"
echo "  1. Run 'cd frontend && npm run dev' to start the development server"
echo "  2. Visit http://localhost:3000 to access ProfitPilot"
echo "  3. Create a user account through the Cognito sign-up form"
echo ""
echo "📚 For production deployment to Amplify:"
echo "  1. cd frontend"
echo "  2. amplify init"
echo "  3. amplify add hosting"
echo "  4. amplify publish"
echo ""
