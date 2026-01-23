# Express TypeScript MySQL Backend

A production-ready Express.js backend built with TypeScript and MySQL, following clean layered architecture principles.

## 🚀 Features

- **Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (USER, ADMIN)
  - Password hashing with bcrypt
  - Forgot password flow with email reset tokens
  - Database-based session management

- **User Management**
  - User registration and profile management
  - Admin CRUD operations for users
  - Users can view/update their own profiles

- **Product Management**
  - Full CRUD operations for products
  - Admin-only create/update/delete
  - All users can view products
  - Products linked to creators

- **Analytics Module**
  - Dashboard analytics (Admin only)
  - Price distribution analysis
  - Optimized SQL queries with parallel execution

- **API Documentation**
  - Swagger/OpenAPI documentation
  - Interactive API explorer

## 📁 Project Structure

```
root/
├── src/
│   ├── config/
│   │   ├── db.ts              # Database connection pool
│   │   └── env.ts             # Environment variables
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── product.controller.ts
│   │   └── analytics.controller.ts
│   ├── middlewares/
│   │   ├── auth.middleware.ts # JWT authentication
│   │   ├── role.middleware.ts # Role-based authorization
│   │   └── error.middleware.ts
│   ├── models/
│   │   ├── user.model.ts
│   │   ├── product.model.ts
│   │   └── session.model.ts
│   ├── routes/
│   │   ├── index.ts
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── product.routes.ts
│   │   └── analytics.routes.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── product.service.ts
│   │   ├── session.service.ts
│   │   └── analytics.service.ts
│   ├── utils/
│   │   ├── mailer.ts          # Email utilities
│   │   └── response.ts        # Response helpers
│   ├── app.ts                 # Express app setup
│   └── server.ts              # Server entry point
├── database/
│   ├── schema.sql             # Database schema
│   └── README.md              # Database setup guide
├── .env.example               # Environment variables template
├── package.json
├── tsconfig.json
└── README.md
```

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Language:** TypeScript
- **Framework:** Express.js
- **Database:** MySQL (mysql2/promise)
- **Authentication:** JWT (jsonwebtoken)
- **Password Hashing:** bcrypt
- **Validation:** Zod
- **Email:** Nodemailer
- **Documentation:** Swagger (swagger-jsdoc, swagger-ui-express)
- **Environment:** dotenv

## 📦 Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd swagger-typescript-express-node-mysql
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up the database:**
   ```bash
   mysql -u root -p < database/schema.sql
   ```

4. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration:
   - Database credentials
   - JWT secret (use a strong random string)
   - Email SMTP settings (for password reset)

5. **Start the development server:**
   ```bash
   npm run dev
   ```

## 🔧 Environment Variables

See `.env.example` for all required environment variables:

- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` - Database configuration
- `JWT_SECRET` - Secret key for JWT tokens (use a strong random string)
- `JWT_EXPIRES_IN` - JWT token expiration (default: 7d)
- `SMTP_*` - Email configuration for password reset
- `FRONTEND_URL` - Frontend URL for password reset links

## 📚 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user (requires auth)
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID (own profile or Admin)
- `POST /api/users` - Create user (Admin only)
- `PUT /api/users/:id` - Update user (own profile or Admin)
- `DELETE /api/users/:id` - Delete user (Admin only)

### Products
- `GET /api/products` - Get all products (requires auth)
- `GET /api/products/:id` - Get product by ID (requires auth)
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)

### Analytics (Admin only)
- `GET /api/analytics/dashboard` - Get dashboard analytics
- `GET /api/analytics/price-distribution` - Get price distribution

## 📖 API Documentation

Once the server is running, visit:
- **Swagger UI:** http://localhost:5050/api-docs
- **Health Check:** http://localhost:5050/api/health

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## 📝 Example Requests

### Signup
```json
POST /api/auth/signup
{
  "firstName": "Jane",
  "lastName": "Smith",
  "userName": "janesmith",
  "email": "jane.smith@example.com",
  "password": "SecurePass123!",
  "phone": "+1987654321",
  "gender": "female",
  "dob": "1995-06-20"
}
```

### Login
```json
POST /api/auth/login
{
  "email": "jane.smith@example.com",
  "password": "SecurePass123!"
}
```

### Create Product (Admin)
```json
POST /api/products
Authorization: Bearer <admin-token>
{
  "name": "Laptop",
  "description": "High-performance laptop",
  "price": 1299.99,
  "stock": 50,
  "category": "Electronics"
}
```

## 🏗️ Architecture

This project follows a **clean layered architecture**:

1. **Routes** - Define API endpoints and apply middleware
2. **Controllers** - Handle HTTP requests/responses, validate input
3. **Services** - Contain business logic and database operations
4. **Models** - TypeScript interfaces for data structures
5. **Middlewares** - Authentication, authorization, error handling
6. **Utils** - Reusable utility functions

### Key Principles:
- Controllers only handle HTTP concerns
- All business logic in services
- Database queries isolated in services
- No try/catch in controllers (errors forwarded to error middleware)
- Strict TypeScript typing throughout
- No `any` types

## 🔒 Security Features

- Password hashing with bcrypt (10 rounds)
- JWT token-based authentication
- Session management in database
- Role-based access control
- Input validation with Zod
- SQL injection prevention (parameterized queries)
- Password reset tokens with expiration
- Secure password requirements

## 📊 Database Schema

See `database/schema.sql` for the complete schema. Key tables:

- **users** - User accounts with roles
- **products** - Product catalog
- **sessions** - Active login sessions

All tables include:
- Proper indexes for performance
- Foreign key constraints
- Timestamps (created_at, updated_at)
- InnoDB engine for transactions

## 🧪 Development

```bash
# Development mode with auto-reload
npm run dev

# Build TypeScript
npm run build

# Run production build
npm start
```

## 📝 Notes

- First admin user should be created via signup endpoint, then role updated manually in database if needed
- Email configuration is required for password reset functionality
- JWT secret should be changed in production
- Database connection uses connection pooling for performance

## 🤝 Contributing

1. Follow the existing code structure
2. Maintain TypeScript strict mode
3. Add validation for all inputs
4. Write meaningful comments
5. Follow the layered architecture

## 📄 License

ISC
