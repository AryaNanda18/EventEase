# EventEase – Code0 Development Activity Report

**Project:** EventEase – College Event Registration and Management System  
**Technology Stack:** MongoDB, Express.js, React.js, Node.js  
**AI Development Tool:** Code0 VS Code Extension

## Activity 1: Backend Structure Analysis

**Objective:** Understand the existing backend structure and identify the files and components required for the application.

**Code0 Assistance:**
- Inspected the existing project files and backend directory.
- Analysed backend dependencies and the existing server implementation.
- Recommended a modular backend architecture.
- Explained the responsibilities of models, controllers, routes, middleware and configuration files.

**Independent Verification:**
- Personally inspected the backend directory.
- Checked installed dependencies using `npm list --depth=0`.
- Reviewed the suggested architecture against the EventEase requirements.

**Outcome:** Established a clear backend structure and implementation roadmap before developing the main features.

## Activity 2: MongoDB Atlas Integration

**Objective:** Connect the Express backend to MongoDB Atlas.

**Code0 Assistance:**
- Created `backend/config/db.js` using Mongoose.
- Implemented an asynchronous database connection using `process.env.MONGO_URI`.
- Updated `backend/server.js` to connect to MongoDB before starting the Express server.
- Used environment variables instead of hardcoding database credentials.

**Independent Verification:**
- Started the backend using `npm run dev`.
- Checked the terminal output for a successful MongoDB Atlas connection.
- Verified that the Express server started on port 5000.

**Outcome:** Successfully established the connection between the EventEase backend and MongoDB Atlas.

## Activity 3: Mongoose Data Models

**Objective:** Create database models for users, events and registrations.

**Code0 Assistance:**
- Created `backend/models/User.js` with name, email, password and role fields.
- Created `backend/models/Event.js` with event details, date, venue, capacity and organizer reference.
- Created `backend/models/Registration.js` with user and event references, registration status and registration date.
- Added a compound unique index on `userId` and `eventId` to prevent duplicate registrations.

**Independent Verification:**
- Reviewed the generated model files and their field definitions.
- Executed a Node.js command to load all three models.
- Confirmed that all model modules loaded successfully.

**Outcome:** Established the Mongoose data models and relationships required for the application's core functionality.

## Activity 4: User Authentication

**Objective:** Implement secure student signup and login functionality.

**Code0 Assistance:**
- Created `backend/controllers/authController.js` with signup and login functions.
- Implemented password hashing using bcryptjs.
- Added duplicate email checking and input validation.
- Implemented password verification using bcryptjs.
- Generated JWT tokens using jsonwebtoken and the `JWT_SECRET` environment variable.
- Created `backend/routes/authRoutes.js` with signup and login endpoints.
- Mounted authentication routes in `backend/server.js`.
- Modified public signup to always assign the student role, preventing users from assigning themselves organizer privileges.

**Independent Verification:**
- Successfully registered a test student using the signup API.
- Attempted to register the same email again and verified that the request was rejected.
- Logged in using the correct password and verified that a JWT token was returned.
- Tested an incorrect password and verified that login was rejected.
- Attempted to register a user with the organizer role and verified that the backend assigned the student role.
- Reviewed the controller to confirm that password hashes are not included in API responses.

**Outcome:** Implemented and tested the basic authentication workflow with password hashing, duplicate email protection, JWT generation and student-only public registration.

## Overall Summary

Code0 was used as a development assistant for backend exploration, database integration, data model creation and authentication implementation. The generated changes were independently reviewed and tested through terminal commands and API requests.

The development process involved understanding the generated code, verifying its behaviour and making security-related corrections rather than accepting generated code without review.
