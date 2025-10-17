# Leave Management System

## Tech
- Frontend: React + Vite + TypeScript, Redux Toolkit, React Router
- Backend: Spring Boot 3, Java 17, Spring Web/Data JPA/Validation, PostgreSQL
- DB: PostgreSQL (3NF schema to be added in Task 3/4)
- Tests: Vitest/RTL (FE), Spring Boot Test (BE)

## Quick Start
```bash
docker compose up -d        # start Postgres
cd backend && mvn spring-boot:run # Backend: http://localhost:8080
cd frontend && npm run dev # Frontend: http://localhost:5173
```

## Authentication (DB-backed)

### User Table
                      Table "public.app_users"
  Column  |          Type          | Collation | Nullable | Default 
----------+------------------------+-----------+----------+---------
 username | character varying(50)  |           | not null | 
 password | character varying(100) |           | not null | 
 role     | character varying(255) |           | not null | 

Created automatically by JPA (`spring.jpa.hibernate.ddl-auto=update`).

### Seeded Users
- admin / admin123 → ADMIN  
- employee / emp123 → EMPLOYEE  
These users will be created automatically on first run.

### Endpoint
POST: http://localhost:8080/api/login
Body:
```json
{ "username": "employee", "password": "emp123" }
```
Response:
```json
{
    "token": "token-employee-c06dcdad-bb41-47e6-b600-e80da38c7399",
    "username": "employee",
    "role": "EMPLOYEE"
}
```

### Frontend Auth (React + Redux Toolkit)

- `.env` → `VITE_API_BASE_URL=http://localhost:8080/api`
- State shape: `{ isAuthenticated, token, username, role, loading, error }`
- Async flow: `loginUser` thunk → POST `/api/login` → on success, store session & redirect.
- Route guard: `ProtectedRoute` checks `auth.isAuthenticated`.