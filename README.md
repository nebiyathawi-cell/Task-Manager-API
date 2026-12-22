# Task Manager API

A RESTful Task Manager API built with Node.js and Express.
It provides endpoints for managing projects and tasks, 
including validation, filtering, sorting, pagination, 
statistics, and JSON file persistence.

## Features

- Project management (CRUD)
- Task management (CRUD)
- Nested tasks under projects
- Task status workflow
- Input validation
- Centralized error handling
- Request ID tracking and logging
- Filtering and searching
- Sorting and pagination
- Project task counts
- Task statistics
- API-key protection for DELETE routes
- JSON file persistence

## Technologies

- Node.js
- Express.js
- JavaScript (ES Modules)
- JSON File Storage

## Installation

Clone the repository:

git clone https://github.com/nebiyathawi-cell/Task-Manager-API.git

Navigate into the project:

cd Task-Manager-API

Install dependencies:

npm install

## Environment Variables

Create a `.env` file in the root directory:

PORT=3000
API_KEY=your-secret-key
DATA_FILE=data/db.json

## Run the Server

npm run dev

The server runs at:

http://localhost:3000

## API Endpoints

### Health

GET /health

### Projects

GET /projects

POST /projects

GET /projects/:projectId

PATCH /projects/:projectId

DELETE /projects/:projectId

### Tasks

GET /tasks

POST /tasks

GET /tasks/:taskId

PATCH /tasks/:taskId

DELETE /tasks/:taskId

### Project Tasks

GET /projects/:projectId/tasks

POST /projects/:projectId/tasks

### Statistics

GET /stats

## Authentication

DELETE endpoints require an API key.

Add this request header:

x-api-key: your-secret-key

## Data Persistence

Application data is stored in a JSON file.
Projects and tasks remain available after restarting
the server.

## Author

Nebiyat

GitHub: https://github.com/nebiyathawi-cell
