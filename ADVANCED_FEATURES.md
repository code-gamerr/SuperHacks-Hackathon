# Advanced Financial Analysis Features

## Overview
Enhanced onboarding system that collects comprehensive financial data to enable:
- **Future Predictions** (1-month forecasts)
- **Stock Analysis** (for publicly traded companies)
- **Deep Company Analysis** with detailed revenue/expense breakdown
- **Domain Mapping** for service categorization

## New Onboarding Steps (6 Total)

### Step 1: Company Basics ✅
- Company Name
- Industry
- Company Size

### Step 2: Financial Information ✅
- Annual Revenue Range
- Number of Clients

### Step 3: Operations ✅
- Monthly Budget
- Software Licenses

### Step 4: Stock & Market Information 📈 **NEW**
- Is Publicly Listed (checkbox)
- Stock Symbol/Ticker (if applicable)
- Stock Exchange (NYSE, NASDAQ, LSE, TSE, NSE, BSE, Other)
- **Purpose**: Enables real-time stock data integration and market value analysis

### Step 5: Revenue & Expense Breakdown 💰 **NEW**

#### Operating Revenue (Core Business)
- **Service Revenue**: Monthly recurring revenue from services
- **Sales Revenue**: Monthly revenue from product sales

#### Non-Operating Revenue (Secondary Sources)
- **Interest Revenue**: Monthly income from investments/interest
- **Rent Revenue**: Monthly rental or property income

#### Expenses
- **Operating Expenses**: Monthly business operating costs
- **Personal Expenses**: Non-operating personal expenses

#### Assets & Equity
- **Total Assets**: Current value of all company assets
- **Shareholder Equity**: Market value or equity value

**Color-Coded Sections**:
- 🟢 Green: Operating Revenue (profit centers)
- 🔵 Blue: Non-Operating Revenue (secondary income)
- 🔴 Red: Expenses (cost centers)
- 🟣 Purple: Assets & Equity (value indicators)

### Step 6: Business Type & Domain Mapping 🎯 **NEW**

#### Business Type
- Service Provider (MSP)
- Product Sales
- SaaS/Subscription
- Manufacturing
- Consulting
- E-commerce
- Hybrid (Multiple Revenue Streams)

#### Service Domain Mapping (Multi-Select)
- IT Services
- Cloud Infrastructure
- Cybersecurity
- Software Development
- Data Analytics
- Marketing Services
- Financial Services
- Healthcare Services

**Purpose**: Enables industry-specific benchmarking and analysis

#### Business Goals (Multi-Select)
- Increase Profitability
- Reduce Costs
- Improve Client Retention
- Optimize Software Spending
- Grow Revenue
- Better Forecasting

## Data Structure

```typescript
interface CompanyData {
  // Basic Info
  companyName: string;
  industry: string;
  companySize: string;
  
  // Financial Overview
  annualRevenue: string;
  numberOfClients: string;
  monthlyBudget: string;
  softwareLicenses: string;
  
  // Stock Information
  isPubliclyListed: boolean;
  stockSymbol?: string;
  stockExchange?: string;
  
  // Detailed Revenue
  serviceRevenue: string;      // Operating
  salesRevenue: string;        // Operating
  interestRevenue: string;     // Non-Operating
  rentRevenue: string;         // Non-Operating
  
  // Expenses
  operatingExpenses: string;
  personalExpenses: string;    // Non-Operating
  
  // Assets
  totalAssets: string;
  shareholderEquity: string;
  
  // Business Classification
  businessType: string;
  domainMappings: string[];
  goals: string[];
}
```

## Dashboard Features Enabled

### 1. Future Prediction (1 Month)
- Uses historical revenue/expense data
- ML-based forecasting with seasonal adjustments
- Displays predicted revenue, costs, and profit margin
- Confidence intervals and trend analysis

### 2. Stock Analysis (If Listed)
- Real-time stock price integration
- Market cap calculation
- P/E ratio and financial ratios
- Stock performance vs company performance correlation

### 3. Deep Company Analysis
**Revenue Analysis**:
- Operating vs Non-Operating revenue breakdown
- Revenue stream diversification score
- Profitability by revenue category

**Expense Analysis**:
- Operating efficiency metrics
- Expense ratios and trends
- Cost optimization recommendations

**Asset Analysis**:
- Asset utilization ratio
- ROA (Return on Assets)
- Equity growth tracking

### 4. Domain Mapping Dashboard Section
**New Dashboard Section**: "Service Domain Analysis"
- Revenue per domain
- Profitability by service area
- Domain-specific KPIs
- Competitive benchmarking by domain
- Growth opportunities by domain

## Validation Rules

### Step 4 (Stock Info)
- If `isPubliclyListed = true`: Requires `stockSymbol` AND `stockExchange`
- If `isPubliclyListed = false`: Automatically valid, shows info message

### Step 5 (Revenue/Expense)
- At least ONE revenue source required (service, sales, interest, or rent)
- All other fields optional but recommended
- Validates numeric inputs

### Step 6 (Business Type & Domains)
- Business Type: Required (single select)
- Domain Mappings: Required (at least 1)
- Goals: Required (at least 1)

## API Integration

### Endpoint: `POST /user/onboarding`
Saves all financial data to `UserProfiles` table in DynamoDB

### Future Endpoints (To Implement):
1. `GET /forecast/revenue` - 1-month revenue prediction
2. `GET /stock/analysis` - Stock data and analysis
3. `GET /analytics/revenue-breakdown` - Detailed revenue analysis
4. `GET /analytics/domain-mapping` - Domain-specific metrics

## Analytics Capabilities

### Revenue Classification
```
Total Revenue = Operating Revenue + Non-Operating Revenue

Operating Revenue = Service Revenue + Sales Revenue
Non-Operating Revenue = Interest Revenue + Rent Revenue
```

### Profitability Analysis
```
Gross Profit = Total Revenue - Operating Expenses
Net Profit = Gross Profit - Personal Expenses

Operating Margin = (Operating Revenue - Operating Expenses) / Operating Revenue
Net Margin = Net Profit / Total Revenue
```

### Asset Metrics
```
ROA = Net Profit / Total Assets
Equity Growth = Change in Shareholder Equity over time
Asset Turnover = Total Revenue / Total Assets
```

## UI/UX Features

✅ **6-Step Progress Bar** - Visual progress tracking
✅ **Conditional Fields** - Stock fields only show if publicly listed
✅ **Color-Coded Sections** - Easy visual distinction of revenue types
✅ **Multi-Select Options** - Domain mappings and goals
✅ **Input Validation** - Real-time validation with clear error states
✅ **Animations** - Smooth transitions between steps
✅ **Help Text** - Contextual explanations for each field
✅ **Responsive Design** - Works on all screen sizes

## Next Steps for Implementation

1. **Backend**: Update Lambda handlers to process advanced financial data
2. **ML Model**: Implement forecasting algorithm for 1-month predictions
3. **Stock API**: Integrate with financial data provider (Alpha Vantage, Yahoo Finance, etc.)
4. **Dashboard**: Add new sections for:
   - Revenue breakdown charts
   - Domain mapping visualization
   - Stock performance tracker
   - Predictive analytics display
5. **Database**: Ensure DynamoDB schema supports all new fields
6. **Reports**: Generate comprehensive financial reports with all metrics

## Benefits

1. **Personalized Analysis**: Each user gets tailored insights based on their specific revenue model
2. **Accurate Forecasting**: Detailed data enables better ML predictions
3. **Stock Integration**: Listed companies can track market vs operational performance
4. **Domain Intelligence**: Service-specific recommendations and benchmarks
5. **Comprehensive View**: Complete financial picture from all revenue sources
6. **Better Decision Making**: Clear categorization of operating vs non-operating activities

## Future Enhancements

- **Bank Integration**: Connect bank accounts for automatic data sync
- **Invoice Analysis**: Upload invoices for automated categorization
- **Tax Optimization**: Suggestions based on revenue/expense structure
- **Industry Benchmarking**: Compare metrics against industry standards
- **Real-time Alerts**: Notifications for significant financial changes
- **Multi-Currency Support**: International business support
