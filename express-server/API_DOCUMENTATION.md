# API Documentation for Frontend

## Base URL
```
http://localhost:5050/api
```

## Authentication
All protected endpoints require Bearer token in header:
```
Authorization: Bearer <your-token>
```

---

## 📝 Authentication

### Sign Up
**POST** `/auth/signup`
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "userName": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```
**Response:** User object + no token (must login)

### Login
**POST** `/auth/login`
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
**Response:** User object + JWT token

### Logout
**POST** `/auth/logout` 🔒
**Response:** Success message

### Forgot Password
**POST** `/auth/forgot-password`
```json
{
  "email": "john@example.com"
}
```

### Reset Password
**POST** `/auth/reset-password`
```json
{
  "token": "reset-token",
  "newPassword": "newpassword123"
}
```

---

## 👥 Users

### Get All Users 🔒 (Admin)
**GET** `/users`
**Response:** Array of users

### Get User by ID 🔒
**GET** `/users/:id`
**Response:** User object

### Create User 🔒 (Admin)
**POST** `/users`
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "userName": "janesmith",
  "email": "jane@example.com",
  "password": "password123",
  "role": "USER"
}
```

### Update User 🔒
**PUT** `/users/:id`
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@example.com"
}
```

### Delete User 🔒 (Admin)
**DELETE** `/users/:id`

---

## 📦 Products

### Get All Products 🔒
**GET** `/products`
**Response:** Array of products

### Get Product by ID 🔒
**GET** `/products/:id`
**Response:** Product object

### Create Product 🔒 (Admin)
**POST** `/products`
```json
{
  "name": "Laptop",
  "description": "High-performance laptop",
  "price": 999.99,
  "stock": 50,
  "category": "Electronics"
}
```

### Update Product 🔒 (Admin)
**PUT** `/products/:id`
```json
{
  "name": "Laptop Pro",
  "price": 1199.99,
  "stock": 75
}
```

### Delete Product 🔒 (Admin)
**DELETE** `/products/:id`

---

## 📊 Analytics (Admin Only)

### Get Dashboard Analytics 🔒
**GET** `/analytics/dashboard`
**Response:**
```json
{
  "totalUsers": 150,
  "totalProducts": 75,
  "totalRevenue": 50000.00
}
```

### Get Price Distribution 🔒
**GET** `/analytics/price-distribution`

---

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "error": "Details"
}
```

---

## HTTP Status Codes
- **200** - Success
- **201** - Created
- **400** - Bad Request
- **401** - Unauthorized
- **403** - Forbidden (Admin only)
- **404** - Not Found
- **409** - Conflict (duplicate)
- **500** - Server Error

---

## Quick Start

1. **Sign up** a new user
2. **Login** to get JWT token
3. **Store token** in localStorage/sessionStorage
4. **Add token** to all requests: `Authorization: Bearer <token>`
5. Access **Swagger UI** at: `http://localhost:5050/api-docs`

---

🔒 = Requires Authentication  
🔒 (Admin) = Requires Admin Role
