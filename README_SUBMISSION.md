# Finance Data Processing and Access Control Backend

A comprehensive backend system for managing financial records with role-based access control, built with Node.js, Express, and MongoDB Atlas.

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB Atlas account

### Installation
```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/finance-backend-assignment.git
cd finance-backend-assignment

# Install dependencies
npm install

# Start the server
npm start
```

### Environment Setup
Create a `.env` file:
```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
MONGODB_URI=mongodb+srv://finance66:your-password@finance.5p3dbbu.mongodb.net/?appName=Finance
```

## 🌐 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication
- **Login**: `POST /auth/login`
- **Register**: `POST /auth/register`
- **Verify**: `GET /auth/verify`

### Users
- **List Users**: `GET /users` (admin only)
- **Get User**: `GET /users/:id`
- **Create User**: `POST /users` (admin only)
- **Update User**: `PUT /users/:id`
- **Delete User**: `DELETE /users/:id` (admin only)
- **Get Roles**: `GET /users/roles/list`

### Financial Records
- **List Records**: `GET /records`
- **Get Record**: `GET /records/:id`
- **Create Record**: `POST /records`
- **Update Record**: `PUT /records/:id`
- **Delete Record**: `DELETE /records/:id`
- **Get Categories**: `GET /records/categories/list`

### Dashboard
- **Summary**: `GET /dashboard/summary`
- **Categories**: `GET /dashboard/categories`
- **Trends**: `GET /dashboard/trends`
- **Recent Activity**: `GET /dashboard/recent`
- **Overview**: `GET /dashboard/overview`

## 🔑 Test Credentials
- **Admin**: admin@test.com / admin123
- **Analyst**: analyst@test.com / analyst123
- **Viewer**: viewer@test.com / viewer123

## 🛠️ Technology Stack

- **Framework**: Node.js with Express.js
- **Database**: MongoDB Atlas
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Joi
- **Security**: bcryptjs, Helmet, CORS

## 📋 Features

✅ User and Role Management
✅ Financial Records CRUD Operations
✅ Record Filtering (date, category, type)
✅ Dashboard Summary APIs (totals, trends)
✅ Role-Based Access Control
✅ Input Validation and Error Handling
✅ Data Persistence with MongoDB

## 🏗️ Architecture

- **Models**: Data access layer with MongoDB aggregation
- **Routes**: RESTful API endpoints
- **Middleware**: Authentication, validation, error handling
- **Database**: MongoDB Atlas with schema validation

## 🔒 Security

- JWT-based authentication
- Role-based permissions
- Input validation and sanitization
- Password hashing
- Security headers

## 📊 Role System

- **Viewer**: Read-only access to dashboard and records
- **Analyst**: Read access plus analytics insights
- **Admin**: Full management access

## 🧪 Testing

```bash
# Health check
curl http://localhost:3000/health

# Run API tests
npm run test-api

# Manual testing with Postman
# Import collection from docs
```

## 📚 Documentation

- Complete API documentation
- Setup instructions
- Testing guide
- Architecture documentation

## 🚀 Production Ready

This backend is production-ready with:
- Comprehensive error handling
- Security best practices
- Scalable architecture
- Proper logging
- Database optimization
