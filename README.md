# Finance Data Processing and Access Control Backend

A comprehensive backend system for managing financial records with role-based access control, built with Node.js, Express, and SQLite.

## Features

- **User Management**: Create, update, and manage users with role-based permissions
- **Role-Based Access Control**: Three-tier permission system (Viewer, Analyst, Admin)
- **Financial Records**: Complete CRUD operations for income/expense tracking
- **Dashboard Analytics**: Summary statistics, category breakdowns, and monthly trends
- **Authentication**: JWT-based authentication with secure password hashing
- **Input Validation**: Comprehensive validation using Joi schemas
- **Error Handling**: Structured error responses with appropriate HTTP status codes

## Architecture

### Project Structure

```
finance-backend/
├── server.js                 # Main application entry point
├── package.json             # Dependencies and scripts
├── database/
│   └── init.js              # Database initialization and setup
├── models/
│   ├── User.js              # User model and database operations
│   ├── Role.js              # Role model and operations
│   └── FinancialRecord.js   # Financial record model and operations
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── users.js             # User management routes
│   ├── records.js           # Financial record routes
│   └── dashboard.js         # Dashboard and analytics routes
├── middleware/
│   ├── auth.js              # Authentication and authorization middleware
│   └── validation.js        # Input validation middleware
└── README.md                # This file
```

### Database Schema

The system uses SQLite with three main tables:

- **users**: User accounts with role assignments
- **roles**: Role definitions with permission sets
- **financial_records**: Financial transactions and entries

### Role System

#### Viewer Role
- **Permissions**: `read:dashboard`, `read:records`
- **Access**: View dashboard data and financial records (own records only)

#### Analyst Role
- **Permissions**: `read:dashboard`, `read:records`, `read:analytics`
- **Access**: All viewer permissions plus access to analytics and trends

#### Admin Role
- **Permissions**: All permissions including `write:records`, `manage:users`
- **Access**: Full system access including user management and all records

## API Documentation

### Authentication Endpoints

#### POST /api/auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt-token-here",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "user@example.com",
    "role": "analyst",
    "permissions": ["read:dashboard", "read:records", "read:analytics"]
  }
}
```

#### POST /api/auth/register
Register a new user (defaults to viewer role).

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "user@example.com",
  "password": "password123",
  "roleName": "viewer"
}
```

#### GET /api/auth/verify
Verify JWT token and get current user info.

**Headers:** `Authorization: Bearer <token>`

### User Management Endpoints

#### GET /api/users/profile
Get current user profile.

**Headers:** `Authorization: Bearer <token>`

#### GET /api/users/:id
Get user by ID (admin or self only).

#### POST /api/users
Create new user (admin only).

#### PUT /api/users/:id
Update user (admin or self only).

#### DELETE /api/users/:id
Delete user (admin only).

#### GET /api/users/roles/list
Get all available roles.

### Financial Records Endpoints

#### GET /api/records
Get financial records with filtering.

**Query Parameters:**
- `type`: Filter by type (income/expense)
- `category`: Filter by category
- `startDate`: Filter by start date (ISO format)
- `endDate`: Filter by end date (ISO format)
- `limit`: Number of records to return (default: 50)
- `offset`: Number of records to skip (default: 0)

#### POST /api/records
Create new financial record.

**Request Body:**
```json
{
  "amount": 1500.00,
  "type": "income",
  "category": "Salary",
  "date": "2024-01-15",
  "description": "Monthly salary"
}
```

#### GET /api/records/:id
Get specific financial record.

#### PUT /api/records/:id
Update financial record.

#### DELETE /api/records/:id
Delete financial record.

#### GET /api/records/categories/list
Get all available categories.

### Dashboard Endpoints

#### GET /api/dashboard/summary
Get overall financial summary (total income, expenses, net balance).

#### GET /api/dashboard/categories
Get category-wise totals and breakdowns.

#### GET /api/dashboard/trends
Get monthly trends and analytics.

#### GET /api/dashboard/recent
Get recent financial activity.

#### GET /api/dashboard/overview
Get comprehensive dashboard data including summary, categories, and recent activity.

## Setup and Installation

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation Steps

1. Clone or download the project
2. Navigate to the project directory
3. Install dependencies:

```bash
npm install
```

4. Start the server:

```bash
# Development mode with nodemon
npm run dev

# Production mode
npm start
```

The server will start on port 3000 by default.

### Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

## Usage Examples

### Creating an Admin User

1. Register a user:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@example.com",
    "password": "admin123",
    "roleName": "admin"
  }'
```

2. Login to get token:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

### Creating Financial Records

```bash
curl -X POST http://localhost:3000/api/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-jwt-token" \
  -d '{
    "amount": 2500.00,
    "type": "income",
    "category": "Freelance",
    "date": "2024-01-20",
    "description": "Web development project"
  }'
```

### Getting Dashboard Data

```bash
curl -X GET http://localhost:3000/api/dashboard/overview \
  -H "Authorization: Bearer your-jwt-token"
```

## Security Features

- **Password Hashing**: Uses bcryptjs for secure password storage
- **JWT Authentication**: Token-based authentication with expiration
- **Role-Based Access Control**: Granular permissions based on user roles
- **Input Validation**: Comprehensive validation using Joi schemas
- **SQL Injection Protection**: Parameterized queries throughout
- **CORS Protection**: Configured for cross-origin requests
- **Security Headers**: Helmet middleware for security headers

## Error Handling

The API provides consistent error responses:

```json
{
  "error": "Error description",
  "details": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

Common HTTP status codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (authentication required)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `409`: Conflict (duplicate resource)
- `500`: Internal Server Error

## Database

The system uses MongoDB Atlas for cloud-based database storage. The database connection is configured using the provided MongoDB connection string.

### Database Initialization

The database is automatically initialized with:
- Three default roles (viewer, analyst, admin)
- Proper collection schemas with validation
- Indexes for performance optimization

## Testing

Run tests with:

```bash
npm test
```

## Future Enhancements

Potential improvements for production use:
- PostgreSQL or MySQL integration
- Email verification for registration
- Password reset functionality
- Rate limiting
- API documentation with Swagger/OpenAPI
- Unit and integration tests
- Docker containerization
- Logging and monitoring
- Data export functionality
- Advanced filtering and search
- Soft delete functionality

## License

MIT License

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Support

For issues and questions, please create an issue in the repository or contact the development team.
