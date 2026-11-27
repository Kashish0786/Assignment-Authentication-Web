# Authentication System
A secure full-stack authentication application built using React.js, Node.js, Express.js, and MongoDB. This project provides user registration, multiple login methods, OTP verification, session management, and account lockout functionality.

## Features

### 1. User Registration
- Register using email or phone number.
- surname and date of birth.
- Password and confirm password validation.

### 2. Multiple Login Methods

**Password-Based Login**
- Login using registered email/phone and password.
- Redirect to dashboard after successful authentication.

**OTP-Based Login**
- Generate a 6-digit verification code.
- Send OTP to the registered email address.
- Verify OTP before granting dashboard access.

### 3. Account Lockout
- Block login after five consecutive incorrect credentials.
- Temporary account lock for one hour.

### 4. Session Management
- Maintain one active session per user.
- Invalidate the previous session when logging in from another device.
- Provide logout functionality.

### 5. Protected Dashboard
- Restrict dashboard access to authenticated users.
- Display user information.
- Support secure logout.

### 6. Biometric Authentication
- Face ID and other biometric authentication are not included in the current implementation.

## Tech Stack

| Frontend | Backend | Database |
|---|---|---|
| React.js | Node.js | MongoDB |
| JavaScript | Express.js | Mongoose |
| Tailwind CSS | REST APIs | |

## Project Structure

```text
Assignment-Authentication-Web/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── App.jsx
│   └── package.json
│── images/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
└── README.md
```
Create a `.env` file inside the backend server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
EMAIL_USER=your_email
JWT_SECRET=xyz
CLIENT_URL= http://localhost:5173 (frontend url)
EMAIL_PASS=your_email_app_password
OTP_SECRET=your_secret_key
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a user |
| POST | `/api/auth/login` | Password-based login |
| POST | `/api/auth/send-otp` | Send login OTP |
| POST | `/api/auth/login-otp` | Verify login OTP |
| GET | `/api/auth/dashboard` | Access dashboard |
| POST | `/api/auth/logout` | Logout user |

### Architecture Overview

The application follows a client-server architecture with a React.js frontend, Node.js and Express.js backend, and MongoDB database.

#### 1. Registration Flow

1. User enters email/phone, surname, DOB and password.
2. React validates the input fields.
3. Frontend sends registration data to the backend.
4. Backend validates the data and checks for existing users.
5. Password is hashed before storage.
6. User information is saved in MongoDB.

#### 2. Password Login Flow

1. User enters registered email/phone and password.
2. Backend finds the user in MongoDB.
3. Password is verified using bcrypt.
4. If credentials are correct, authentication succeeds.
5. User is redirected to the dashboard.

#### 3. OTP Login Flow

1. User requests a login OTP.
2. Backend generates a 6-digit OTP.
3. OTP is sent to the registered email.
4. User enters the OTP.
5. Backend validates the OTP and its expiration.
6. After successful verification, the user gets dashboard access.

#### 4. Session Management Flow

1. Backend creates an authenticated session.
2. Session information is stored in MongoDB.
3. Only one active session is maintained per user.
4. A new login invalidates the previous session.
5. Logout terminates the active session.

#### 5. Account Locking Flow

1. Backend tracks failed authentication attempts.
2. After five consecutive incorrect attempts, the account is locked.
3. The lock remains active for one hour.
4. Successful authentication resets the failed-attempt counter.

### Database Design

| Collection | Purpose |
|---|---|
| Users | Stores user profile and password information |
| OTPs | Stores OTP hashes, expiry and verification status |
| Sessions | Maintains active user sessions and device information |

### Security Flow

- Password hashing using bcrypt.
- One-active-session enforcement.
- Temporary account lockout.
- Sensitive configuration stored in environment variables.
- OTP expiration and verification.
- Account lockout after repeated failed attempts.

## Author

**Kashish Parween**

GitHub: [Kashish0786](https://github.com/Kashish0786)

---
