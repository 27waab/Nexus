# Nexus

**Employee Management System with Dynamic Role-Based Access Control (RBAC)**

Nexus is a full-stack employee management application built with a decoupled architecture. It combines a Laravel REST API with an independent React frontend, featuring token-based authentication and permission-based authorization.

---

## Screenshots

### Dashboard
![Nexus Dashboard](docs/screenshots/dashboard.png)

### Employee Management
![Employee Management](docs/screenshots/employees.png)

### Create Employee
![Create Employee](docs/screenshots/create-employee.png)

### Authentication
![Login](docs/screenshots/login.png)

---

## Tech Stack

| Backend | Frontend |
|---|---|
| PHP | React |
| Laravel 13 | TypeScript |
| PostgreSQL | Vite |
| Laravel Sanctum | Axios |
| REST API | React Router |

---

## Architecture

The frontend and backend are independent applications communicating over HTTP.

```text
Nexus/
├── app/                  # Laravel application
├── bootstrap/
├── config/
├── database/
├── routes/               # API routes
├── tests/
├── frontend/             # React + TypeScript
├── docs/
│   └── screenshots/
└── README.md
```

---

## Core Features

- Token-based authentication using Laravel Sanctum.
- Dynamic Role-Based Access Control (RBAC).
- Many-to-many relationships between users, roles, and permissions.
- Permission-based API middleware.
- Employee CRUD operations.
- Paginated employee listing.
- Backend validation and JSON error responses.
- Independent frontend and backend architecture.

## RBAC

Nexus uses a relational RBAC model:

```text
User ──< Role_User >── Role
                         |
                         |
                  Permission_Role
                         |
                         |
                     Permission
```

Permissions are assigned to roles, and users inherit permissions through their assigned roles.

### Implemented Permissions

| Permission | Description |
|---|---|
| `create-employee` | Create employees |
| `view-employees` | View employees |
| `update-employee` | Update employees |
| `delete-employee` | Delete employees |

Authorization is enforced on the backend through custom permission middleware.

---

## API Overview

Base URL:

```text
http://127.0.0.1:8000/api
```

### Authentication

| Method | Endpoint |
|---|---|
| POST | `/login` |
| POST | `/register` |
| POST | `/logout` |
| GET | `/me` |

### Employees

| Method | Endpoint |
|---|---|
| GET | `/employees` |
| GET | `/employees/{id}` |
| POST | `/employees` |
| PUT | `/employees/{id}` |
| DELETE | `/employees/{id}` |

Protected endpoints require a valid Bearer Token and the appropriate permission.

---

## Getting Started

### Prerequisites

- PHP and Composer
- PostgreSQL
- Node.js and npm

### 1. Clone the Repository

```bash
git clone https://github.com/27waab/Nexus.git
cd Nexus
```

### 2. Backend Setup

```bash
composer install
cp .env.example .env
php artisan key:generate
```

Configure your PostgreSQL database credentials in `.env`, then run:

```bash
php artisan migrate
php artisan serve
```

The API will be available at:

```text
http://127.0.0.1:8000/api
```

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Configure `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Start the development server:

```bash
npm run dev
```

---

## Development Status

**Implemented**
- Authentication and token management.
- Dynamic RBAC authorization.
- Permission-protected employee operations.
- Employee CRUD API.
- React frontend with API integration.

**Planned**
- User management.
- Role and permission management interface.
- Employee-to-user account association.

---

## Author

**Awab Abdelbagi**

[GitHub Profile](https://github.com/27waab)

---

## License

Personal project. No license has been specified yet.