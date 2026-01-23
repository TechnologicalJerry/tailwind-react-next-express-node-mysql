# Postman Collection Setup Guide

This guide will help you import and use the Postman collection for testing the Express TypeScript MySQL API.

## Files Included

1. **postman_collection.json** - Complete Postman collection with all API endpoints
2. **postman_environment.json** - Postman environment variables for easy configuration

## Setup Instructions

### Step 1: Import Collection

1. Open Postman
2. Click **Import** button (top left)
3. Select **postman_collection.json** file
4. Click **Import**

### Step 2: Import Environment

1. In Postman, click the **Environments** tab (left sidebar)
2. Click **Import** button
3. Select **postman_environment.json** file
4. Click **Import**
5. Select the **Development** environment from the dropdown (top right)

### Step 3: Configure Base URL (if needed)

If your server is running on a different host/port:

1. Click on the **Development** environment
2. Edit the `base_url` variable:
   - Default: `http://localhost:5050`
   - Change to match your server configuration

## Using the Collection

### Authentication Flow

1. **Sign Up** (optional) - Create a new user account
   - Or use an existing account

2. **Login** - Authenticate and get a token
   - The token is automatically saved to `auth_token` variable
   - User ID and role are also saved automatically

3. **Use Protected Endpoints** - All other endpoints will use the saved token automatically

### Automatic Token Management

The collection includes automatic scripts that:
- Save authentication token after login
- Save user ID and role after login
- Save product ID after creating a product
- Automatically include the token in Authorization header for protected routes

### Endpoint Categories

#### Health
- **Health Check** - Verify server is running (no auth required)

#### Authentication
- **Sign Up** - Register new user
- **Login** - Authenticate user (saves token automatically)
- **Logout** - End user session
- **Forgot Password** - Request password reset email
- **Reset Password** - Reset password with token

#### Users
- **Get All Users** - List all users (Admin only)
- **Get User by ID** - Get specific user details
- **Create User** - Create new user (Admin only)
- **Update User** - Update user information
- **Delete User** - Delete user (Admin only)

#### Products
- **Get All Products** - List all products
- **Get Product by ID** - Get specific product details
- **Create Product** - Create new product (Admin only, saves product ID)
- **Update Product** - Update product information (Admin only)
- **Delete Product** - Delete product (Admin only)

#### Analytics
- **Get Dashboard Analytics** - Get dashboard stats (Admin only)
- **Get Price Distribution** - Get price distribution data (Admin only)

## Testing Workflow

### As Regular User (USER role)

1. **Sign Up** or **Login**
2. Test endpoints:
   - Get All Products
   - Get Product by ID
   - Get User by ID (own profile)
   - Update User (own profile)

### As Admin User (ADMIN role)

1. **Login** with admin credentials
2. Test all endpoints including:
   - All User management endpoints
   - All Product management endpoints
   - All Analytics endpoints

## Environment Variables

The collection uses these variables:

- `base_url` - API base URL (default: http://localhost:5050)
- `auth_token` - JWT authentication token (auto-set after login)
- `user_id` - Current user ID (auto-set after login/signup)
- `user_role` - Current user role (auto-set after login)
- `product_id` - Product ID (auto-set after creating product)

## Troubleshooting

### Token Not Working

1. Make sure you've run the **Login** request first
2. Check that `auth_token` variable is set in the environment
3. Verify the token hasn't expired (default: 7 days)

### 403 Forbidden Errors

- Some endpoints require ADMIN role
- Make sure you're logged in with an admin account
- Check the `user_role` variable is set to "ADMIN"

### Connection Errors

1. Verify your server is running
2. Check the `base_url` variable matches your server address
3. Test with the **Health Check** endpoint first

## Notes

- All protected endpoints automatically include the `Authorization: Bearer {token}` header
- The collection includes example request bodies for all POST/PUT requests
- Response examples are included in the Swagger documentation at `/api-docs`
- Make sure your server is running before testing endpoints
