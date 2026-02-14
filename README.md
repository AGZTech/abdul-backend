# Node.js Express MongoDB Starter Template

A production-ready, modular Node.js/Express starter template with MongoDB, featuring a plugin-based architecture for scalability and maintainability.

## ✨ Features

- **MongoDB Integration** - Mongoose ODM for elegant MongoDB object modeling
- **Modular Architecture** - Plugin-based structure for easy feature addition
- **JWT Authentication** - Secure authentication with JSON Web Tokens
- **User Management** - Complete CRUD operations with role-based access control
- **API Documentation** - Auto-generated Swagger/OpenAPI documentation
- **Security** - bcrypt password hashing, CORS, rate limiting
- **Docker Support** - Ready-to-use Docker Compose configuration
- **Environment Configuration** - Secure environment variable management
- **File Upload** - Multer integration for file handling
- **Error Handling** - Centralized error handling
- **Code Quality** - ESLint and Husky for code quality

## 📋 Prerequisites

- **Node.js** >= 16.x
- **MongoDB** >= 5.x (local installation or MongoDB Atlas)
- **npm** or **yarn**
- **Docker** (optional, for containerized deployment)

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd node-express-mongodb-starter

# Install dependencies
npm install
```

### 2. Environment Setup

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env and configure your settings
# At minimum, update:
# - MONGODB_URI (your MongoDB connection string)
# - JWT_SECRET (generate a secure random string)
```

### 3. Start MongoDB

**Option A: Local MongoDB**
```bash
# Make sure MongoDB is running on your system
mongod
```

**Option B: Docker**
```bash
# Start MongoDB using Docker Compose
docker-compose up mongodb -d
```

**Option C: MongoDB Atlas**
```bash
# Use your MongoDB Atlas connection string in .env
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database
```

### 4. Run the Application

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:8080` (or your configured PORT).

## 📚 API Documentation

Once the server is running, access the interactive API documentation at:

```
http://localhost:8080/api-docs
```

## 🏗️ Project Structure

```
.
├── config/
│   ├── config.js           # Application configuration
│   ├── constant.js         # Constants and enums
│   └── database.js         # MongoDB connection setup
├── middlewares/
│   ├── auth.js             # Authentication & authorization middleware
│   ├── upload.js           # File upload middleware
│   └── validateFiles.js    # File validation middleware
├── models/
│   └── user.model.js       # User Mongoose schema
├── modules/
│   ├── auth/               # Authentication module
│   │   ├── controllers/    # Auth controllers
│   │   ├── services/       # Auth business logic
│   │   └── index.js        # Auth routes
│   └── users/              # Users module
│       ├── controllers/    # User controllers
│       └── index.js        # User routes
├── utils/                  # Utility functions
├── .env.example            # Environment variables template
├── .gitignore              # Git ignore rules
├── docker-compose.yml      # Docker Compose configuration
├── Dockerfile              # Docker image definition
├── loadRoutes.js           # Dynamic route loader
├── package.json            # Dependencies and scripts
├── server.js               # Application entry point
└── swagger.json            # API documentation
```

## 🔐 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `ENV` | Environment (dev/production) | `dev` |
| `PORT` | Server port | `8080` |
| `APP_NAME` | Application name | `starter-app` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://admin:password@localhost:27017/starter_db?authSource=admin` |
| `JWT_SECRET` | Secret key for JWT | Generate using: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `EMAIL_HOST` | SMTP host (optional) | `smtp.gmail.com` |
| `EMAIL_PORT` | SMTP port (optional) | `587` |
| `EMAIL_USER` | SMTP username (optional) | `your-email@gmail.com` |
| `EMAIL_PASSWORD` | SMTP password (optional) | `your-password` |
| `AWS_REGION` | AWS region (optional) | `us-east-1` |
| `AWS_ACCESS_KEY_ID` | AWS access key (optional) | `your-access-key` |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key (optional) | `your-secret-key` |
| `AWS_BUCKET_NAME` | S3 bucket name (optional) | `your-bucket` |

## 🔌 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |
| POST | `/api/auth/logout` | Logout user | No |

### Users

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| GET | `/api/users` | Get all users (paginated) | Yes | - |
| GET | `/api/users/:id` | Get user by ID | Yes | - |
| PUT | `/api/users/:id` | Update user | Yes | - |
| DELETE | `/api/users/:id` | Delete user | Yes | admin |

## 🧩 Adding New Modules

The application uses a modular architecture. To add a new module:

1. **Create module directory:**
```bash
mkdir -p modules/your-module/controllers
mkdir -p modules/your-module/services
```

2. **Create model** (if needed):
```javascript
// models/your-model.model.js
const mongoose = require('mongoose');

const yourSchema = new mongoose.Schema({
    // Define your schema
}, { timestamps: true });

module.exports = mongoose.model('YourModel', yourSchema);
```

3. **Create controller:**
```javascript
// modules/your-module/controllers/your.controller.js
const YourModel = require('../../../models/your-model.model');

const getAll = async (req, res) => {
    // Your logic here
};

module.exports = { getAll };
```

4. **Create routes:**
```javascript
// modules/your-module/index.js
const express = require('express');
const router = express.Router();
const controller = require('./controllers/your.controller');
const { protect } = require('../../middlewares/auth');

router.get('/', protect, controller.getAll);

module.exports = router;
```

The route will automatically be loaded at `/api/your-module` by the `loadRoutes.js` system.

## 🐳 Docker Deployment

### Development

```bash
# Start all services
docker-compose up

# Start in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Production

```bash
# Build and start
docker-compose up --build -d

# Scale the application
docker-compose up --scale app=3
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run linter
npm run lint
```

## 🔒 Security Best Practices

1. **Never commit `.env` file** - Use `.env.example` as a template
2. **Generate strong JWT secrets** - Use cryptographically secure random strings
3. **Use HTTPS in production** - Configure SSL/TLS certificates
4. **Enable rate limiting** - Uncomment rate limiter in `server.js`
5. **Validate all inputs** - Use validation libraries like Joi or express-validator
6. **Keep dependencies updated** - Regularly run `npm audit` and update packages
7. **Use environment-specific configs** - Different settings for dev/staging/production
8. **Implement proper logging** - Use logging libraries like Winston or Morgan

## 📝 Example Usage

### Register a New User

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securePassword123"
  }'
```

### Login

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securePassword123"
  }'
```

### Get All Users (with authentication)

```bash
curl -X GET http://localhost:8080/api/users \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 🙏 Acknowledgments

- Express.js for the web framework
- Mongoose for MongoDB ODM
- JWT for authentication
- Swagger for API documentation

## 📧 Support

For support, email your-email@example.com or open an issue in the repository.

---

**Happy Coding! 🚀**
