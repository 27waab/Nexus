# Nexus Frontend

A clean, responsive frontend for the **Nexus Employee Management & Role-Based Access Control** system.

This is an independent React + TypeScript + Vite application that connects to the existing Laravel backend through its API. The backend is not modified by this project.

## Tech stack

- React
- TypeScript
- Vite
- React Router
- Axios
- Lucide React
- CSS (global design system + page/layout styles)

## Requirements

- Node.js 18+ (Node 20+ recommended)
- npm
- The existing Nexus Laravel backend running locally

## API configuration

The frontend reads the backend API base URL from a Vite environment variable:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Create your local env file from the example:

```bash
cp .env.example .env
```

You can also edit `.env` directly if your backend runs on a different host or port.

## Install and run

From the `frontend/` directory:

```bash
npm install
npm run dev
```

Vite will print the local URL (usually `http://localhost:5173`).

## Build

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Available backend endpoints used

Authentication:
- `POST /login`
- `POST /logout`
- `GET /me`

Employees:
- `GET /employees` (paginated)
- `POST /employees`
- `GET /employees/{id}`
- `PUT /employees/{id}`
- `DELETE /employees/{id}`

The frontend does **not** send `created_by`; the backend determines the creator from the authenticated user.

## Authentication behavior

- Login uses the real `/login` endpoint.
- The returned Sanctum Bearer token is stored in `sessionStorage`.
- Axios attaches the token as `Authorization: Bearer <token>`.
- On app load, the frontend validates the session using `GET /me`.
- Logout calls `POST /logout` and then clears the local session.

## Features

- Polished login page with validation and loading/error states
- Authenticated application shell with responsive sidebar/navigation
- Dashboard with real employee overview data from the API
- Employee list with pagination, page-level search, loading/empty/error states
- Create employee modal/form (real API)
- Edit employee modal/form (real API)
- Delete confirmation and real delete action
- Employee details page with edit/delete actions
- Settings page with authenticated account information
- Consistent flat visual system (60/30/10 color balance, restrained UI)
- Centralized API client and typed API responses

## Known limitations (backend/API constraints)

- **No roles/permissions endpoint:** The API does not expose role/permission management or the current user's permissions. The UI does not guess permissions; it relies on backend responses (e.g. 403) and shows permission messages when access is denied.
- **No user profile update endpoint:** Settings is informational only (based on `/me`).
- **No server-side employee search/filter endpoint:** The Employees page search filters the currently loaded page only.
- **Dashboard metrics are limited to real data:** Only values that can be derived from the employee list response (like total records and current page info) are shown. No fake analytics or activity feeds are displayed.
- **Salary visibility depends on backend rules:** The UI displays salary when the API returns it.
- **Registration endpoint exists but is not exposed as a primary UI flow:** The app is designed as an internal employee management interface.

## Notes

- No backend files were modified.
- No mock API is used.
- UI success messages are shown only after successful API responses.
