# EventEase � College Event Registration and Management System

EventEase is a MERN stack web application that simplifies college event management. Students can discover events and manage registrations, while organizers can create and manage their own events.

## Features

### Student
- Sign up and log in.
- Browse and view college events.
- Register for events.
- View and cancel registrations.
- Prevent duplicate registrations.
- Prevent registration when an event is full.

### Organizer
- Create, edit and delete events.
- View events created by the organizer.
- Enforce event ownership.
- Prevent reducing capacity below active registrations.
- Prevent deleting events with active registrations.

### Security
- Password hashing using bcryptjs.
- JWT authentication.
- Role-based authorization.
- Server-side validation.
- MongoDB transactions for registration and cancellation.
- Duplicate active registration protection.

## Technology Stack

- Frontend: React, Vite, Axios, React Router
- Backend: Node.js, Express.js
- Database: MongoDB Atlas, Mongoose
- Authentication: JWT, bcryptjs

## Project Structure

```text
mernstack/
+-- backend/
�   +-- config/
�   +-- controllers/
�   +-- middleware/
�   +-- models/
�   +-- routes/
�   +-- server.js
+-- frontend/
�   +-- public/
�   +-- src/
+-- docs/
�   +-- Code0-Development-Activity-Report.md
+-- README.md
```

## Prerequisites

- Node.js and npm
- MongoDB Atlas account or MongoDB instance
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/AryaNanda18/EventEase.git
cd EventEase
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a template.

Configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 3. Frontend setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Endpoints

All endpoints use the `/api` prefix.

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/signup` | Public |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Authenticated |

### Events

| Method | Endpoint | Access |
|---|---|---|
| GET | `/events` | Public |
| GET | `/events/:id` | Public |
| POST | `/events` | Organizer |
| PUT | `/events/:id` | Event owner |
| DELETE | `/events/:id` | Event owner |

### Registrations

| Method | Endpoint | Access |
|---|---|---|
| POST | `/registrations/:eventId/register` | Student |
| GET | `/registrations/my-registrations` | Student |
| DELETE | `/registrations/:eventId/cancel` | Student |

Protected endpoints require a valid JWT in the Authorization header.

## Database Models

- **User:** Stores user details, hashed password and role.
- **Event:** Stores event information, organizer reference and registration capacity.
- **Registration:** Stores student-event relationships and registration status.

Cancelled registrations are retained as history. Only active registrations count towards event capacity.

## Testing

The application was manually tested through API requests, the React frontend and MongoDB Atlas.

Verified workflows include:

- Student signup and login.
- Organizer authentication and event management.
- Event listing and details.
- Event ownership restrictions.
- Registration and cancellation.
- Duplicate registration prevention.
- Event capacity enforcement.
- Registration count consistency.
- Protection against deleting events with active registrations.

Frontend checks completed successfully:

```bash
npm run lint
npm run build
```

The backend does not currently have an automated test suite.

## AI-Assisted Development

The Code0 VS Code extension was used as a development assistant for backend structure analysis, MongoDB Atlas integration, Mongoose data models and authentication.

Four activities, including independent verification and outcomes, are documented here:

`docs/Code0-Development-Activity-Report.md`

Generated suggestions were reviewed and tested rather than accepted without verification.

## Known Limitations

- Email verification is not implemented.
- Payment gateway integration is not implemented.
- Email and push notifications are not implemented.
- Automated backend tests are not implemented.
- Production deployment is not configured.

## Future Enhancements

- Email notifications.
- Payment integration.
- Automated backend testing.
- Production deployment.
- Improved event search and filtering.

## Repository

https://github.com/AryaNanda18/EventEase

## Screenshots

### Login Page
![Login Page](screenshots/login.png)

### Events Listing
![Events Listing](screenshots/events.png)

### Event Details
![Event Details](screenshots/event-details.png)

### My Registrations
![My Registrations](screenshots/my-registrations.png)

### Organizer Dashboard
![Organizer Dashboard](screenshots/organizer-dashboard.jpeg)