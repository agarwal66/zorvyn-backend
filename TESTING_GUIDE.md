# Finance Backend Testing Guide

## 🚀 Quick Start Testing

### Option 1: Local MongoDB (Recommended for Testing)

1. **Install MongoDB locally:**
   ```bash
   # Windows: Download and install MongoDB Community Server
   # macOS: brew install mongodb-community
   # Linux: sudo apt-get install mongodb
   ```

2. **Update database configuration:**
   ```javascript
   // In database/init.js, temporarily change:
   const MONGODB_URI = 'mongodb://localhost:27017/finance_test';
   ```

3. **Start MongoDB:**
   ```bash
   mongod
   ```

4. **Start the server:**
   ```bash
   npm start
   ```

### Option 2: MongoDB Atlas (Production)

1. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your actual MongoDB credentials
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

## 🧪 API Testing Methods

### Method 1: Automated Testing Script

```bash
# Install axios for API calls
npm install axios

# Run the test script
node test-api.js
```

### Method 2: Manual Testing with curl

#### 1. Health Check
```bash
curl http://localhost:3000/health
```

#### 2. Register Admin User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@test.com",
    "password": "admin123",
    "roleName": "admin"
  }'
```

#### 3. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "admin123"
  }'
```

#### 4. Create Financial Record
```bash
# Replace YOUR_JWT_TOKEN with actual token from login
curl -X POST http://localhost:3000/api/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "amount": 1500.00,
    "type": "income",
    "category": "Salary",
    "date": "2024-01-15",
    "description": "Monthly salary"
  }'
```

#### 5. Get Dashboard Summary
```bash
curl -X GET http://localhost:3000/api/dashboard/summary \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Method 3: Postman Collection

1. Import the following collection into Postman:
```json
{
  "info": {
    "name": "Finance Backend API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000/api"
    },
    {
      "key": "token",
      "value": ""
    }
  ],
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{baseUrl}}/../health",
          "host": ["{{baseUrl}}"],
          "path": ["..", "health"]
        }
      }
    },
    {
      "name": "Register User",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"username\": \"admin\",\n  \"email\": \"admin@test.com\",\n  \"password\": \"admin123\",\n  \"roleName\": \"admin\"\n}"
        },
        "url": {
          "raw": "{{baseUrl}}/auth/register",
          "host": ["{{baseUrl}}"],
          "path": ["auth", "register"]
        }
      }
    },
    {
      "name": "Login",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"email\": \"admin@test.com\",\n  \"password\": \"admin123\"\n}"
        },
        "url": {
          "raw": "{{baseUrl}}/auth/login",
          "host": ["{{baseUrl}}"],
          "path": ["auth", "login"]
        }
      },
      "event": [
        {
          "listen": "test",
          "script": {
            "exec": [
              "if (pm.response.code === 200) {",
              "    const response = pm.response.json();",
              "    pm.collectionVariables.set('token', response.token);",
              "}"
            ]
          }
        }
      ]
    }
  ]
}
```

## 📋 Test Scenarios

### ✅ Core Functionality Tests

1. **User Management**
   - [ ] Register new users with different roles
   - [ ] Login with valid credentials
   - [ ] Login with invalid credentials (should fail)
   - [ ] Update user profile
   - [ ] Deactivate user account

2. **Financial Records**
   - [ ] Create income record
   - [ ] Create expense record
   - [ ] Update existing record
   - [ ] Delete record
   - [ ] Filter records by date range
   - [ ] Filter records by category
   - [ ] Filter records by type

3. **Dashboard Analytics**
   - [ ] Get total income/expenses
   - [ ] Get category-wise totals
   - [ ] Get monthly trends
   - [ ] Get recent activity
   - [ ] Get comprehensive overview

### 🔒 Security Tests

1. **Authentication**
   - [ ] Access protected endpoint without token (should fail)
   - [ ] Access with expired token (should fail)
   - [ ] Access with invalid token (should fail)

2. **Authorization**
   - [ ] Viewer tries to create record (should fail)
   - [ ] Analyst tries to manage users (should fail)
   - [ ] Admin can perform all operations

3. **Input Validation**
   - [ ] Invalid email format
   - [ ] Weak password
   - [ ] Negative amount
   - [ ] Invalid transaction type
   - [ ] Invalid date format

### 📊 Performance Tests

1. **Load Testing**
   - [ ] Create 1000+ records
   - [ ] Test pagination
   - [ ] Test complex aggregations

2. **Database Performance**
   - [ ] Index effectiveness
   - [ ] Query optimization
   - [ ] Connection pooling

## 🐛 Common Issues & Solutions

### MongoDB Connection Issues
- **Issue**: Authentication failed
- **Solution**: Check username/password in connection string
- **Alternative**: Use local MongoDB for testing

### Port Already in Use
- **Issue**: Port 3000 already occupied
- **Solution**: 
  ```bash
  # Kill process on port 3000
  npx kill-port 3000
  # Or use different port
  PORT=3001 npm start
  ```

### CORS Issues
- **Issue**: Frontend can't access API
- **Solution**: CORS is already configured, check frontend URL

### Validation Errors
- **Issue**: 400 Bad Request
- **Solution**: Check request body format and required fields

## 📝 Test Results Template

```
=== Finance Backend Test Results ===
Date: [DATE]
Environment: [Local/Production]

✅ Core Features
- User Registration: PASS/FAIL
- Authentication: PASS/FAIL
- Financial Records CRUD: PASS/FAIL
- Dashboard Analytics: PASS/FAIL

✅ Security
- Access Control: PASS/FAIL
- Input Validation: PASS/FAIL
- Error Handling: PASS/FAIL

✅ Performance
- Response Time: [ms]
- Database Queries: [Optimized/Needs Optimization]

Notes:
[Additional observations]
```

## 🚨 Important Notes

1. **Database Setup**: Ensure MongoDB is running before starting the server
2. **Environment Variables**: Copy `.env.example` to `.env` and configure
3. **Token Management**: JWT tokens expire after 24 hours
4. **Role Permissions**: Test each role's permissions thoroughly
5. **Data Cleanup**: Use test database to avoid production data contamination

## 📞 Support

If you encounter issues:
1. Check server logs for detailed error messages
2. Verify MongoDB connection and credentials
3. Ensure all dependencies are installed
4. Check network connectivity for MongoDB Atlas
