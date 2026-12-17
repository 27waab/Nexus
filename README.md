# Nexus

### Employee Management System with Dynamic Role-Based Access Control

Nexus is an employee management system built with Laravel and React, featuring a Role-Based Access Control (RBAC) architecture.

The project focuses on providing a structured way to manage employee records, authenticate users, and enforce permission-based access to protected operations through a RESTful API.

---

## Overview

Nexus is designed with a separated frontend and backend architecture.

The backend provides authentication, employee management, and dynamic authorization through roles and permissions.

The frontend provides a responsive interface that communicates with the backend exclusively through HTTP API requests.

### Key Features

- User authentication using Laravel Sanctum.
- Token-based API authentication.
- Dynamic Role-Based Access Control (RBAC).
- Role and permission relationships.
- Permission-based API authorization.
- Employee CRUD operations.
- Employee listing with pagination.
- Backend validation and structured JSON responses.
- Independent frontend and backend applications.

---

## Architecture

Nexus follows a decoupled architecture:

```text
Nexus/
│
├── app/                 # Laravel application
├── bootstrap/
├── config/
├── database/
├── routes/              # API routes
├── tests/
│
├── frontend/            # React application
│
├── public/
├── resources/
├── storage/
│
├── .env.example
├── artisan
├── composer.json
└── README.md
```

The frontend and backend are separate applications that communicate through the REST API.

---

## Technology Stack

### Backend

- PHP
- Laravel 13
- PostgreSQL
- Laravel Sanctum
- RESTful API
- Role-Based Access Control (RBAC)

### Frontend

- React
- TypeScript
- Vite
- Axios
- React Router
- Lucide React

---

## Authentication

Nexus uses Laravel Sanctum for token-based authentication.

Available authentication endpoints:

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/login` | Authenticate a user |
| POST | `/api/register` | Register a user |
| POST | `/api/logout` | Revoke current token |
| GET | `/api/me` | Retrieve authenticated user |

Protected endpoints require a valid Bearer Token.

---

## Role-Based Access Control (RBAC)

Nexus implements a dynamic authorization system based on roles and permissions.

### Database Relationships

- Users can have multiple roles.
- Roles can have multiple permissions.
- Permissions are assigned to roles.
- Users inherit permissions through their assigned roles.

### Example Permissions

| Permission | Description |
|---|---|
| `create-employee` | Create employees |
| `view-employees` | View employee records |
| `update-employee` | Update employee records |
| `delete-employee` | Delete employee records |

### Authorization

Protected API routes use permission middleware to verify whether the authenticated user has the required permission.

Unauthorized requests receive appropriate HTTP responses:

- `401 Unauthorized`: Authentication is required.
- `403 Forbidden`: The user lacks the required permission.

---

## Employee Management API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/employees` | List employees |
| GET | `/api/employees/{id}` | Retrieve employee details |
| POST | `/api/employees` | Create an employee |
| PUT | `/api/employees/{id}` | Update an employee |
| DELETE | `/api/employees/{id}` | Delete an employee |

Employee records include:

- First name
- Last name
- Email
- Phone
- Job title
- Salary
- Creator information

Employee listing supports pagination.

---

## Installation and Setup

### Prerequisites

Make sure you have installed:

- PHP
- Composer
- PostgreSQL
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/27waab/Nexus.git
cd Nexus
```

### 2. Backend Setup

Install PHP dependencies:

```bash
composer install
```

Create your environment file:

```bash
cp .env.example .env
```

Generate the application key:

```bash
php artisan key:generate
```

Configure your PostgreSQL database credentials in `.env`.

Run database migrations:

```bash
php artisan migrate
```

Start the Laravel development server:

```bash
php artisan serve
```

Backend API:

```text
http://127.0.0.1:8000/api
```

### 3. Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create the environment file:

```bash
cp .env.example .env
```

Configure the API URL:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Start the frontend development server:

```bash
npm run dev
```

The frontend will be available at the URL displayed by Vite, usually:

```text
http://localhost:5173
```

---

## Security

- Authentication is handled through Laravel Sanctum.
- Protected operations require authentication.
- Permission checks are enforced by the backend.
- Environment files containing secrets must never be committed.
- Authorization decisions are enforced server-side.

---

## Current Project Status

The project currently includes:

- Backend authentication.
- Sanctum token management.
- Dynamic RBAC implementation.
- Permission-protected employee operations.
- Employee CRUD API.
- Independent React frontend.
- Frontend API integration.

Role and permission management through dedicated frontend/API management interfaces is planned for a future version.

---

## Future Improvements

Planned improvements include:

- User management.
- Role management interface.
- Permission management interface.
- Employee-to-user account association.
- More advanced dashboard analytics.
- Expanded automated testing.

---

## Author

**Awab Abdelbagi**

GitHub: [@27waab](https://github.com/27waab)

---

## License

This project is currently developed as a personal project.
