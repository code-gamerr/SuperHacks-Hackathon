#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { ProfitPilotStack } from '../lib/stacks/profitpilot-stack';

const app = new cdk.App();

// Deploy ProfitPilot stack
new ProfitPilotStack(app, 'ProfitPilotStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT || '487592469877',
    region: process.env.CDK_DEFAULT_REGION || 'us-east-2',
  },
  description: 'ProfitPilot - MSP Analytics and Profitability Dashboard',
});

app.synth();
