# Deploy script for ProfitPilot
Write-Host "Starting ProfitPilot deployment..." -ForegroundColor Cyan

# Set AWS Profile
$env:AWS_PROFILE = "Pratham"

# Verify credentials
Write-Host "Verifying AWS credentials..." -ForegroundColor Yellow
$identity = aws sts get-caller-identity --profile Pratham 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: AWS credentials not found. Please run: aws sso login --profile Pratham" -ForegroundColor Red
    exit 1
}
Write-Host "Credentials verified" -ForegroundColor Green

# Navigate to infrastructure directory
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -Path (Join-Path $scriptDir "..\infrastructure")

# Deploy CDK stack
Write-Host "Deploying CDK stack..." -ForegroundColor Yellow
npx aws-cdk deploy --all --require-approval never --profile Pratham

if ($LASTEXITCODE -eq 0) {
    Write-Host "Deployment successful!" -ForegroundColor Green
} else {
    Write-Host "Deployment failed!" -ForegroundColor Red
    exit 1
}
