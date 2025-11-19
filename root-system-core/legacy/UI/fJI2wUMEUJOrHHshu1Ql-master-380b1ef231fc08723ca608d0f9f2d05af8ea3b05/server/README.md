# Architect AI Backend

This is the backend service for the Architect AI system, which provides intelligent architecture design assistance.

## Features

- RESTful API for architecture design
- Real-time communication with Socket.IO
- Code generation service
- Template management
- Application generation from natural language descriptions
- Architecture analysis and recommendations

## Tech Stack

- Node.js
- Express.js
- MongoDB (with Mongoose)
- Socket.IO
- Dotenv for environment management

## API Endpoints

### Health Check

- `GET /api/health` - Server health status

### Architecture Management

- `GET /api/architectures` - Get all saved architectures
- `GET /api/architectures/:id` - Get a specific architecture by ID
- `POST /api/architectures` - Create a new architecture
- `PUT /api/architectures/:id` - Update an existing architecture
- `DELETE /api/architectures/:id` - Delete an architecture

### Template Management

- `GET /api/templates` - Get all available architecture templates
- `GET /api/templates/:id` - Get a specific template by ID
- `POST /api/templates` - Create a new template

### Application Generation

- `POST /api/generate-app` - Generate application from natural language description
- `GET /api/generated-apps/:id` - Get a generated application by ID

### Architecture Analysis

- `POST /api/analyze` - Analyze architecture components and provide recommendations
- `POST /api/generate-code` - Generate project code based on configuration

## API Usage Examples

### Analyze Architecture

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "components": [
      {"id": 1, "type": "frontend", "name": "React App", "x": 100, "y": 100},
      {"id": 2, "type": "backend", "name": "Node.js API", "x": 300, "y": 100},
      {"id": 3, "type": "database", "name": "MongoDB", "x": 500, "y": 100}
    ]
  }'
```

### Generate Project Code

```bash
curl -X POST http://localhost:3000/api/generate-code \
  -H "Content-Type: application/json" \
  -d '{
    "projectName": "my-awesome-app",
    "techStack": "mern",
    "modules": {
      "authModule": true,
      "dbModule": true,
      "apiModule": true,
      "uiModule": true
    }
  }'
```

### Generate Application from Idea

```bash
curl -X POST http://localhost:3000/api/generate-app \
  -H "Content-Type: application/json" \
  -d '{
    "idea": "I need a task management app with user authentication",
    "techStack": "mern"
  }'
```

## Real-time Communication

The backend uses Socket.IO for real-time communication, particularly for long-running processes like application generation.

## Environment Variables

Create a `.env` file in the server root with the following variables:

```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/architect_ai
NODE_ENV=development
```

## Installation

```bash
cd server
npm install
```

## Database Initialization

To initialize the database with sample data:

```bash
cd server
npm run init-db
```

## Running the Server

```bash
cd server
npm start
```

For development with auto-restart:

```bash
cd server
```
