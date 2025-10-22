# CipherStudio Backend

A robust Node.js backend API for the CipherStudio React IDE application, providing authentication, project management, file operations, and real-time collaboration features.

## 🚀 Features

- **User Authentication**: JWT-based authentication with secure password hashing
- **Project Management**: Complete CRUD operations for projects
- **File Management**: File upload, download, and organization
- **Real-time Collaboration**: Multi-user project collaboration
- **Security**: Rate limiting, CORS protection, and input validation
- **Database**: MongoDB integration with Mongoose ODM
- **API Documentation**: RESTful API design
- **Error Handling**: Comprehensive error handling and logging
- **Performance**: Compression and optimization middleware

## 🛠️ Tech Stack

- **Runtime**: Node.js with ES6 modules
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (jsonwebtoken) + bcryptjs
- **Security**: Helmet, CORS, Rate Limiting
- **Validation**: express-validator
- **File Upload**: Multer
- **Performance**: Compression middleware

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/byteom/cipherstudio.git
   cd cipherstudio/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Configure the following variables:
   ```env
   NODE_ENV=development
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/cipherstudio
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRE=7d
   FRONTEND_URL=http://localhost:8080
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

4. **Start MongoDB**
   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   
   # Or using MongoDB service
   sudo systemctl start mongod
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Verify the server is running**
   Visit `http://localhost:3000/health`

## 🎯 Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests (placeholder)

## 🏗️ Project Structure

```
src/
├── config/
│   └── database.js        # MongoDB connection
├── controllers/
│   ├── userController.js  # User management
│   ├── projectController.js # Project operations
│   └── fileController.js # File operations
├── middleware/
│   ├── auth.js           # JWT authentication
│   └── validation.js     # Input validation
├── models/
│   ├── User.js           # User schema
│   ├── Project.js        # Project schema
│   └── File.js           # File schema
├── routes/
│   ├── userRoutes.js     # User routes
│   ├── projectRoutes.js  # Project routes
│   └── fileRoutes.js     # File routes
├── services/
│   └── index.js          # Service layer
└── index.js              # Application entry point
```

## 🔐 Authentication

### User Registration
```http
POST /api/users/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepassword",
  "firstName": "John",
  "lastName": "Doe"
}
```

### User Login
```http
POST /api/users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword"
}
```

### Protected Routes
All protected routes require the `Authorization` header:
```http
Authorization: Bearer <jwt_token>
```

## 📁 API Endpoints

### Users
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/projects` - Get user's projects

### Projects
- `GET /api/projects` - Get all projects (with pagination)
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project by ID
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/collaborators` - Add collaborator
- `DELETE /api/projects/:id/collaborators/:userId` - Remove collaborator

### Files
- `GET /api/files/project/:projectId` - Get project files
- `POST /api/files` - Create new file
- `PUT /api/files/:id` - Update file content
- `DELETE /api/files/:id` - Delete file
- `POST /api/files/upload` - Upload file

## 🗄️ Database Models

### User Model
```javascript
{
  username: String (required, unique),
  email: String (required, unique),
  password: String (required, hashed),
  firstName: String,
  lastName: String,
  avatar: String,
  preferences: {
    theme: String (enum: ['light', 'dark', 'auto']),
    autosave: Boolean,
    fontSize: Number,
    tabSize: Number
  },
  isActive: Boolean,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Project Model
```javascript
{
  name: String (required),
  description: String,
  owner: ObjectId (ref: 'User'),
  isPublic: Boolean,
  tags: [String],
  settings: {
    template: String (enum: ['react', 'vanilla', 'vue', 'angular']),
    framework: String (enum: ['create-react-app', 'vite', 'next', 'gatsby'])
  },
  stats: {
    totalFiles: Number,
    totalFolders: Number,
    lastModified: Date
  },
  collaborators: [{
    user: ObjectId (ref: 'User'),
    role: String (enum: ['viewer', 'editor', 'admin']),
    addedAt: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```

### File Model
```javascript
{
  name: String (required),
  path: String (required),
  content: String,
  type: String (enum: ['file', 'folder']),
  project: ObjectId (ref: 'Project'),
  parent: ObjectId (ref: 'File'),
  size: Number,
  lastModified: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔒 Security Features

### Rate Limiting
- 100 requests per 15 minutes per IP
- Configurable via environment variables

### CORS Protection
- Configurable origins
- Credentials support
- Specific HTTP methods allowed

### Input Validation
- Request body validation
- File upload validation
- SQL injection prevention

### Password Security
- bcrypt hashing with salt rounds: 12
- Minimum password length: 6 characters

## 🚀 Deployment

### Environment Setup
1. Set `NODE_ENV=production`
2. Configure production MongoDB URI
3. Set secure JWT secret
4. Configure CORS for production domain

### Using PM2
```bash
npm install -g pm2
pm2 start src/index.js --name "react-ide-backend"
pm2 startup
pm2 save
```

### Using Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src/ ./src/
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Variables for Production
```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://your-production-db
JWT_SECRET=your-production-jwt-secret
JWT_EXPIRE=7d
FRONTEND_URL=https://your-frontend-domain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 🧪 Testing

### Health Check
```bash
curl http://localhost:3000/health
```

### API Testing
Use the included `test-api.js` file:
```bash
node test-api.js
```

## 📊 Monitoring

### Health Endpoint
- `GET /health` - Server status and environment info

### Logging
- Console logging for development
- Error tracking and reporting
- Request/response logging

## 🔧 Configuration

### Database Connection
- Automatic reconnection on failure
- Connection pooling
- Index optimization

### Middleware Stack
1. Helmet (security headers)
2. CORS
3. Rate limiting
4. Body parsing
5. Compression
6. Routes
7. Error handling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Om Singh** ([@byteom](https://github.com/byteom))

## 🙏 Acknowledgments

- [Express.js](https://expressjs.com/) for the web framework
- [MongoDB](https://www.mongodb.com/) for the database
- [Mongoose](https://mongoosejs.com/) for ODM
- [JWT](https://jwt.io/) for authentication

---

⭐ Star this repository if you found it helpful!