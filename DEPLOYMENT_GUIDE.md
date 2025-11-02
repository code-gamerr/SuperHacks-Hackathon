# ProfitPilot Deployment Guide

## 🚀 Quick Deployment Options

### Option 1: Deploy to Vercel (Easiest - 5 minutes)

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial ProfitPilot commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/profitpilot.git
   git push -u origin main
   ```

2. **Deploy to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Set build settings:
     - Framework: Next.js
     - Root Directory: `frontend`
     - Build Command: `npm run build`
     - Output Directory: `.next`
   - Add environment variables (if needed):
     - `NEXT_PUBLIC_API_URL` (will add later when backend is ready)
   - Click Deploy!

### Option 2: Deploy to AWS Amplify

1. **Install Amplify CLI:**
   ```bash
   npm install -g @aws-amplify/cli
   amplify configure
   ```

2. **Initialize Amplify:**
   ```bash
   cd frontend
   amplify init
   ```

3. **Add hosting:**
   ```bash
   amplify add hosting
   # Choose "Amazon CloudFront and S3"
   ```

4. **Deploy:**
   ```bash
   amplify publish
   ```

### Option 3: Deploy to Netlify

1. **Build the project:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy to Netlify:**
   - Go to [netlify.com](https://netlify.com)
   - Drag and drop the `.next` folder
   - Or connect your GitHub repository

## 🔧 AWS Backend Deployment (Advanced)

### Prerequisites:
- AWS CLI configured
- AWS CDK installed
- Valid AWS credentials

### Steps:
1. **Configure AWS Profile:**
   ```bash
   aws configure sso
   # Follow the prompts
   ```

2. **Deploy Infrastructure:**
   ```bash
   cd infrastructure
   npm install
   export AWS_PROFILE=mydev  # Linux/Mac
   $env:AWS_PROFILE="mydev"  # Windows PowerShell
   cdk bootstrap
   cdk deploy
   ```

3. **Get deployment outputs:**
   - API Gateway URL
   - Cognito User Pool details
   - DynamoDB table names

4. **Update frontend environment:**
   Create `frontend/.env.local`:
   ```
   NEXT_PUBLIC_API_URL=your-api-gateway-url
   NEXT_PUBLIC_USER_POOL_ID=your-user-pool-id
   NEXT_PUBLIC_USER_POOL_CLIENT_ID=your-client-id
   NEXT_PUBLIC_REGION=us-east-1
   ```

## 🌐 Custom Domain Setup

### For Vercel:
1. Go to Project Settings → Domains
2. Add your custom domain
3. Follow DNS configuration instructions

### For AWS Amplify:
1. In Amplify Console → Domain Management
2. Add domain
3. Configure DNS records

### For Netlify:
1. Site Settings → Domain Management
2. Add custom domain
3. Update DNS records

## 📊 Monitoring & Analytics

### CloudWatch (AWS):
- API Gateway metrics
- Lambda function logs
- Error tracking

### Vercel Analytics:
- Built-in performance monitoring
- Real-time visitor analytics

## 🔒 Security Best Practices

1. **Environment Variables:**
   - Never commit secrets to Git
   - Use platform-specific environment variable management

2. **CORS Configuration:**
   - Configure proper origins for your domain

3. **Authentication:**
   - AWS Cognito for user management
   - JWT token validation

## 📝 Post-Deployment Checklist

- [ ] Website loads correctly
- [ ] Authentication flow works
- [ ] API endpoints respond
- [ ] Database connectivity
- [ ] Custom domain configured
- [ ] SSL certificate active
- [ ] Monitoring set up
- [ ] Backup strategy implemented

## 🆘 Troubleshooting

### Common Issues:

1. **Build Failures:**
   - Check Node.js version compatibility
   - Verify dependencies are installed
   - Review build logs

2. **API Connection Issues:**
   - Verify environment variables
   - Check CORS configuration
   - Validate AWS credentials

3. **Authentication Problems:**
   - Confirm Cognito configuration
   - Check user pool settings
   - Verify client app configuration

## 📞 Support

If you encounter issues:
1. Check the deployment logs
2. Review the troubleshooting section
3. Check AWS CloudWatch for backend issues
4. Verify all environment variables are set correctly