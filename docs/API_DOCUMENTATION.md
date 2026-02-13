# Sispet Backend API

A modular backend application for veterinary clinic management with role-based access control.

## Architecture

The backend follows a clean, modular architecture with each feature organized into:
- **Service Layer**: Business logic and data access
- **Controller Layer**: Request/response handling
- **Routes Layer**: Endpoint definitions and middleware composition

## Project Structure

```
src/
├── lib/
│   ├── prisma.ts          # Prisma client instance
│   ├── jwt.ts             # JWT utilities
│   └── errors.ts          # Custom error classes
├── middleware/
│   ├── auth.ts            # Authentication middleware
│   ├── authorization.ts   # Authorization middleware
│   └── error-handler.ts   # Global error handler
└── modules/
    ├── auth/              # Authentication & registration
    ├── owners/            # Owner profile management
    ├── pets/              # Pet management
    ├── consultations/     # Consultation management
    ├── clinical-records/  # Clinical records
    ├── prescriptions/     # Prescription management
    ├── exam-requests/     # Exam request management
    └── exam-results/      # Exam result management
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user (vet or owner)
- `POST /api/auth/login` - Login and get tokens
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout and revoke token

### Owners (Vet only)
- `POST /api/owners` - Create owner profile
- `GET /api/owners` - Get all accessible owners
- `GET /api/owners/:id` - Get owner by ID
- `PATCH /api/owners/:id` - Update owner
- `POST /api/owners/:id/grant-access` - Grant vet access
- `POST /api/owners/:id/revoke-access` - Revoke vet access

### Pets (Vet only)
- `POST /api/pets` - Create pet
- `GET /api/pets` - Get all accessible pets
- `GET /api/pets/:id` - Get pet by ID
- `PATCH /api/pets/:id` - Update pet
- `POST /api/pets/:id/grant-access` - Grant vet access
- `POST /api/pets/:id/revoke-access` - Revoke vet access

### Consultations (Vet only)
- `POST /api/consultations` - Create consultation
- `GET /api/consultations` - Get all accessible consultations (filter by ?petId=xxx)
- `GET /api/consultations/:id` - Get consultation by ID
- `PATCH /api/consultations/:id` - Update consultation

### Clinical Records (Vet only)
- `POST /api/clinical-records` - Create clinical record
- `GET /api/clinical-records` - Get all accessible records (filter by ?petId=xxx)
- `GET /api/clinical-records/:id` - Get record by ID
- `PATCH /api/clinical-records/:id` - Update record

### Prescriptions (Vet only)
- `POST /api/prescriptions` - Create prescription
- `GET /api/prescriptions` - Get all accessible prescriptions (filter by ?petId=xxx)
- `GET /api/prescriptions/:id` - Get prescription by ID
- `PATCH /api/prescriptions/:id` - Update prescription

### Exam Requests (Vet only)
- `POST /api/exam-requests` - Create exam request
- `GET /api/exam-requests` - Get all accessible requests (filter by ?petId=xxx)
- `GET /api/exam-requests/:id` - Get request by ID
- `PATCH /api/exam-requests/:id` - Update request

### Exam Results (Vet only)
- `POST /api/exam-results` - Create exam result (with or without request)
- `GET /api/exam-results` - Get all accessible results (filter by ?petId=xxx)
- `GET /api/exam-results/:id` - Get result by ID
- `PATCH /api/exam-results/:id` - Update result

## Access Control

### Authentication
All endpoints except `/api/auth/register` and `/api/auth/login` require a valid JWT token in the `Authorization` header:
```
Authorization: Bearer <token>
```

### Authorization Rules
1. **Vets can only access resources they have been granted access to**
2. **When a vet creates an owner or pet, they automatically get access**
3. **Vets can grant/revoke access to other vets for owners and pets**
4. **All medical records (consultations, clinical records, prescriptions, exams) require access to the associated pet**

## Environment Variables

```env
DATABASE_URL="postgresql://username:password@localhost:5432/sispet"
JWT_SECRET="your-secret-key"
ACCESS_EXPIRES="1h"
REFRESH_EXPIRES="30d"
PORT=8080
```

## Running the Application

```bash
# Install dependencies
bun install

# Run migrations
bun run migrate

# Start development server
bun run dev

# Start production server
bun run start
```

## Error Responses

All errors follow this format:
```json
{
  "status": "error",
  "message": "Error description"
}
```

Common HTTP status codes:
- `400` - Bad Request (missing/invalid parameters)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (no access to resource)
- `404` - Not Found
- `409` - Conflict (e.g., email already exists)
- `500` - Internal Server Error
