# 📚 ProfitPilot API Documentation

Complete API reference for ProfitPilot backend services.

## Base URL

```
https://your-api-gateway-url.execute-api.us-east-1.amazonaws.com/prod
```

## Authentication

All endpoints require authentication using AWS Cognito JWT tokens.

### Headers

```
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

---

## Endpoints

### Clients API

#### List All Clients

```http
GET /clients
```

**Query Parameters:**
- `status` (optional): Filter by status (`active`, `inactive`, `at-risk`)
- `limit` (optional): Maximum number of results (default: 50)

**Response:**
```json
{
  "clients": [
    {
      "clientId": "client-001",
      "clientName": "Acme Corporation",
      "revenue": 45000,
      "cost": 28000,
      "margin": 17000,
      "marginPercent": 37.8,
      "industry": "Technology",
      "status": "active",
      "timestamp": 1698765432000
    }
  ],
  "count": 5
}
```

#### Get Client by ID

```http
GET /clients/{clientId}
```

**Response:**
```json
{
  "clientId": "client-001",
  "clientName": "Acme Corporation",
  "revenue": 45000,
  "cost": 28000,
  "margin": 17000,
  "marginPercent": 37.8,
  "industry": "Technology",
  "status": "active"
}
```

#### Get Client Metrics

```http
GET /clients/{clientId}/metrics
```

**Response:**
```json
{
  "clientId": "client-001",
  "clientName": "Acme Corporation",
  "current": {
    "revenue": 45000,
    "cost": 28000,
    "margin": 17000,
    "marginPercent": 37.8
  },
  "aggregate": {
    "totalRevenue": 540000,
    "totalCost": 336000,
    "avgMargin": 204000,
    "avgMarginPercent": 37.8
  },
  "trends": {
    "revenueGrowth": 12.5,
    "months": 12
  },
  "history": [...]
}
```

#### Create Client

```http
POST /clients
```

**Request Body:**
```json
{
  "clientName": "New Corp",
  "revenue": 50000,
  "cost": 35000,
  "industry": "Healthcare",
  "status": "active"
}
```

#### Update Client

```http
PUT /clients/{clientId}
```

**Request Body:**
```json
{
  "revenue": 55000,
  "cost": 38000,
  "status": "active"
}
```

#### Delete Client

```http
DELETE /clients/{clientId}
```

---

### Budgets API

#### List All Budgets

```http
GET /budgets
```

**Query Parameters:**
- `month` (optional): Filter by month (YYYY-MM)
- `department` (optional): Filter by department

**Response:**
```json
{
  "budgets": [...],
  "count": 4,
  "summary": {
    "totalAllocated": 445000,
    "totalSpent": 367000,
    "totalRemaining": 78000,
    "overallUtilization": 82.5
  }
}
```

#### Get Budget by ID

```http
GET /budgets/{budgetId}
```

#### Create Budget

```http
POST /budgets
```

**Request Body:**
```json
{
  "budgetId": "budget-005",
  "month": "2024-11",
  "department": "Engineering",
  "allocated": 150000,
  "spent": 95000,
  "category": "Technology",
  "owner": "John Smith"
}
```

#### Update Budget

```http
PUT /budgets/{budgetId}
```

---

### Software API

#### List All Software Licenses

```http
GET /software
```

**Query Parameters:**
- `clientId` (optional): Filter by client

**Response:**
```json
{
  "licenses": [...],
  "count": 10,
  "summary": {
    "totalLicenses": 500,
    "totalUsed": 350,
    "totalAvailable": 150,
    "overallUtilization": 70.0,
    "totalCost": 45000,
    "totalPotentialSavings": 8500,
    "statusCounts": {
      "optimized": 5,
      "underUtilized": 3,
      "overUtilized": 2
    }
  }
}
```

#### Create Software License

```http
POST /software
```

**Request Body:**
```json
{
  "clientId": "client-001",
  "softwareName": "Zoom Enterprise",
  "vendor": "Zoom",
  "licensesTotal": 75,
  "licensesUsed": 68,
  "costPerLicense": 15,
  "renewalDate": "2025-06-30"
}
```

---

### Forecast API

#### Get Forecast

```http
GET /forecast
```

**Query Parameters:**
- `type` (required): `spending` or `revenue`
- `months` (optional): Forecast horizon (default: 3)

**Response:**
```json
{
  "type": "spending",
  "historical": [
    { "month": "2024-08", "spending": 125000 },
    { "month": "2024-09", "spending": 132000 }
  ],
  "forecast": [
    {
      "month": "2024-11",
      "predicted": 145000,
      "lowerBound": 130000,
      "upperBound": 160000,
      "confidence": 95
    }
  ],
  "analysis": {
    "trend": "increasing",
    "trendPercent": "3.5%",
    "averageMonthlySpending": 135000,
    "dataPoints": 12
  },
  "model": {
    "type": "linear_regression",
    "slope": "4500.00",
    "intercept": "120000.00"
  }
}
```

---

### Insights API

#### Get Insights

```http
GET /insights
```

**Query Parameters:**
- `type` (optional): Filter by type
- `severity` (optional): Filter by severity

**Response:**
```json
{
  "insights": [
    {
      "insightId": "insight-001",
      "type": "churn-risk",
      "severity": "high",
      "title": "Churn Risk: TechStart Solutions",
      "description": "Client has low profit margin...",
      "recommendation": "Review service delivery costs...",
      "potentialImpact": "Potential revenue loss: $28,000/month",
      "dataSource": "clients",
      "createdAt": 1698765432000
    }
  ],
  "count": 8
}
```

#### Generate Insights

```http
POST /insights
```

**Response:**
```json
{
  "message": "Insights generated successfully",
  "insights": [...],
  "count": 8
}
```

---

### Reports API

#### Generate Report

```http
POST /reports
```

**Request Body:**
```json
{
  "type": "profitability"
}
```

**Report Types:**
- `profitability`: Client profitability analysis
- `budget`: Budget utilization report
- `software`: License optimization report
- `comprehensive`: All data combined

**Response:**
```json
{
  "message": "Report generated successfully",
  "reportId": "report-123",
  "type": "profitability",
  "s3Key": "reports/2024-10/report-123.json",
  "bucket": "profitpilot-reports-123456789",
  "summary": {...}
}
```

#### List Reports

```http
GET /reports
```

**Response:**
```json
{
  "reports": [
    {
      "key": "reports/2024-10/report-123.json",
      "size": 15234,
      "lastModified": "2024-10-27T10:30:00Z",
      "url": "https://s3.amazonaws.com/..."
    }
  ],
  "count": 5
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "message": "Invalid request parameters"
}
```

### 401 Unauthorized
```json
{
  "message": "Authentication required"
}
```

### 404 Not Found
```json
{
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "message": "Internal server error",
  "error": "Error details..."
}
```

---

## Rate Limiting

- Default: 1000 requests per minute per API key
- Burst: 2000 requests
- Response header: `X-RateLimit-Remaining`

---

## Pagination

For endpoints returning large datasets:

```http
GET /clients?limit=20&offset=40
```

**Query Parameters:**
- `limit`: Items per page (max: 100)
- `offset`: Skip N items

---

## Webhooks (Future)

Subscribe to real-time events:

- `client.created`
- `client.updated`
- `budget.exceeded`
- `insight.generated`

---

## SDKs (Future)

Official SDKs available for:
- JavaScript/TypeScript
- Python
- Java
- .NET

---

## Changelog

### v1.0.0 (2024-10-27)
- Initial API release
- Core CRUD operations
- Forecasting engine
- Insights generation
- Reports export

---

For support, contact: support@profitpilot.com
