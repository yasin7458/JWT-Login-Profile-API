# JWT Authentication & Protected Profile API

A beginner-friendly REST API project built using **Node.js, Express.js, MongoDB, and JWT Authentication**.

This project demonstrates user registration, login authentication, password hashing, JWT token generation, middleware-based authentication, and protected profile access.

---

## Project Overview

The main goal of this project is to understand how authentication works in a backend application using JWT (JSON Web Token).

Users can register, log in, receive an authentication token, and access their profile through a protected API.

## Features

- User registration with name, email, and password
- Duplicate email validation
- Password hashing using bcryptjs
- User login with password verification
- JWT token generation after successful login
- Authentication middleware for JWT verification
- Protected profile API
- User profile fetching from MongoDB
- Password protection (password is never returned in profile response)
- MongoDB Atlas database connection
- API testing using Postman

## Technologies Used

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Postman](https://img.shields.io/badge/Postman-FF6C37?style=for-the-badge&logo=postman&logoColor=white)

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Token (jsonwebtoken)
- bcryptjs
- dotenv
- CORS
- Postman

---

## Project Structure

```text
jwt-lab/
│
├── models/
│   └── User.js
│
├── middleware/
│   └── auth.js
│
├── screenshots/
│   ├── register-successful.png
│   ├── user-already-exists.png
│   ├── registration-failed.png
│   ├── user-not-found.png
│   ├── invalid-password.png
│   ├── login-successful.png
│   ├── invalid-token.png
│   ├── token-required.png
│   └── mongodb-database.png
│   └── profile-1.png
│
├── .env
├── .gitignore
├── server.js
├── package.json
└── README.md
```

---

## Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd jwt-lab
```

### 2. Install Dependencies

```bash
npm install
```

If dependencies are not already listed in package.json:

```bash
npm install express mongoose dotenv cors bcryptjs jsonwebtoken
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory.

```env
PORT=3000
MONGODB_URI=YOUR_MONGODB_ATLAS_CONNECTION_STRING
JWT_SECRET=YOUR_PRIVATE_JWT_SECRET
```

Replace the MongoDB connection string with your own Atlas connection string and use a strong, private JWT secret.

**Important:** Never upload your real `.env` file to GitHub. Add `.env` to `.gitignore` to protect your database credentials and JWT secret.

### 4. Start the Server

```bash
node server.js
```

The server runs at:

```text
http://localhost:3000
```

When the database connection succeeds, the terminal displays:

```text
Database Connected
```

---

## API Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/register` | Register a new user | Not Required |
| POST | `/login` | Login and receive JWT token | Not Required |
| GET | `/profile` | Fetch logged-in user's profile | Required |

---

## Understanding the Complete Authentication Flow

### 1. User Registration – POST `/register`

The user sends their name, email, and password in the request body.

**Example Request:**

```json
{
  "name": "Yasin",
  "email": "yasin@example.com",
  "password": "123456"
}
```

**What happens:**

1. The API reads name, email, and password from `req.body`.
2. `User.findOne()` checks whether the email is already registered.
3. If the user already exists, the API returns `400 User Already Exists`.
4. `bcrypt.hash(password, 10)` hashes the password.
5. `User.create()` stores the new user in MongoDB with the hashed password.
6. The API returns a successful registration response with the user's name and email.

The original password is never stored directly in the database.

**Successful Response:**

```json
{
  "message": "Registration Successful",
  "data": {
    "name": "Yasin",
    "email": "yasin@example.com"
  }
}
```

**Registration Screenshots**

![Registration Successful](screenshots/register-successful.png)

![User Already Exists](screenshots/user-already-exists.png)

![Registration Failed](screenshots/registration-failed.png)

![User Not Found](screenshots/user-not-found.png)

---

### 2. User Login – POST `/login`

The user sends their registered email and password.

**Example Request:**

```json
{
  "email": "yasin@example.com",
  "password": "123456"
}
```

**What happens:**

1. The API reads email and password from `req.body`.
2. `User.findOne()` searches for the user by email.
3. If no user is found, the API returns `404 User Not Found`.
4. `bcrypt.compare()` compares the entered password with the hashed password stored in MongoDB.
5. If the password does not match, the API returns `400 Invalid Password`.
6. If the credentials are correct, `jwt.sign()` generates a JWT token containing the user's ID.
7. The generated token is returned to the client.

**Successful Response:**

```json
{
  "message": "Login Successful",
  "token": "YOUR_GENERATED_JWT_TOKEN"
}
```

**Login Screenshots**

![Invalid Password](screenshots/invalid-password.png)

![Login Successful](screenshots/login-successful.png)

---

### 3. JWT Token Generation

The JWT token is generated using:

```javascript
const token = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
);
```

**Understanding the Syntax:**

- `jwt.sign()` creates the JWT token.
- `user._id` identifies the logged-in user.
- `JWT_SECRET` is the private secret key used to sign the token.
- `expiresIn: "1d"` means the token expires after one day.

After successful login, the client receives the token and uses it to access protected APIs.

---

### 4. Authentication Middleware – `middleware/auth.js`

The authentication middleware runs before the protected profile route.

**What happens:**

1. It reads the token from `req.headers.authorization`.
2. If no token is provided, it returns `401 Token Required`.
3. The Bearer prefix is separated from the actual token using `split(" ")[1]`.
4. `jwt.verify()` checks whether the token is valid and has not expired, using the same `JWT_SECRET`.
5. The decoded token information is assigned to `req.user`.
6. `next()` passes the request to the profile route.
7. If token verification fails, the `catch` block returns `401 Invalid or Expired Token`.

**Understanding Middleware:**

Middleware is a function that executes between the request and response cycle.

It receives three important parameters:

- `req` – Accesses request information.
- `res` – Sends a response to the client.
- `next` – Passes control to the next middleware or route handler.

**Why do we use `next()`?**

`next()` allows the request to continue to the next function after the middleware successfully completes its task.

**Why do we use `split(" ")[1]`?**

When using Bearer Token authorization, Postman sends the header in this format:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

The `split(" ")` method separates the Bearer prefix and the actual JWT token.

- `[0]` – Bearer
- `[1]` – Actual JWT Token

This is why we use `split(" ")[1]` before calling `jwt.verify()`.

**Invalid Token Screenshot**

![Invalid or Expired Token](screenshots/invalid-token.png)

**Token Required Screenshot**

![Token Required](screenshots/token-required.png)

---

### 5. Protected Profile – GET `/profile`

The profile API uses the authentication middleware to protect user information.

```javascript
app.get("/profile", auth, async (req, res) => {
    // Profile API logic
});
```

**What happens:**

1. A request comes to `/profile`.
2. The `auth` middleware checks the JWT token first.
3. If the token is missing or invalid, the middleware sends an error response.
4. If the token is valid, the decoded user ID becomes available through `req.user.id`.
5. `User.findById()` searches for that user in MongoDB.
6. If the user is found, the API returns the user's name and email.
7. The password is not included in the profile response.

**Successful Response:**

```json
{
  "message": "Profile Fetched Successfully",
  "data": {
    "name": "Yasin",
    "email": "yasin@example.com"
  }
}
```

## Testing with Postman

Start the Express server before testing the APIs.

### 1. Register a User

- Method: `POST`
- URL: `http://localhost:3000/register`
- Select **Body → raw → JSON**.
- Send name, email, and password.

### 2. Login and Get JWT Token

- Method: `POST`
- URL: `http://localhost:3000/login`
- Select **Body → raw → JSON**.
- Send registered email and password.
- Copy the generated JWT token from the response.

### 3. Access the Protected Profile

- Method: `GET`
- URL: `http://localhost:3000/profile`
- Open the **Authorization** tab.
- Select **Bearer Token**.
- Paste the actual JWT token received from login.
- Click **Send**.

### 4. Test Profile Without a Token

- Method: `GET`
- URL: `http://localhost:3000/profile`
- Select **Authorization → No Auth**.
- Click **Send**.
- The API should return `401 Token Required`.

### 5. Test Invalid or Expired Token

- Method: `GET`
- URL: `http://localhost:3000/profile`
- Select **Authorization → Bearer Token**.
- Enter an invalid token.
- Click **Send**.
- The API should return `401 Invalid or Expired Token`.

### 6. Verify User in MongoDB

Open your MongoDB Atlas database and check the users collection.

The registered user's password field should contain a hashed value instead of the original password.

![MongoDB Users Collection](screenshots/profile-1.png)
![MongoDB Users Collection](screenshots/mongodb-database.png)

---

## HTTP Status Codes Used

| Status Code | Meaning | Where It Is Used |
|---|---|---|
| `200` | OK | Successful login and profile fetch |
| `201` | Created | Successful registration |
| `400` | Bad Request | Existing email or invalid password |
| `401` | Unauthorized | Missing, invalid, or expired token |
| `404` | Not Found | User not found |
| `500` | Internal Server Error | Unexpected server-side error |

---

## Key Concepts Learned

- REST API development using Express.js
- Handling request data using `req.body`
- Finding documents using Mongoose
- Creating users with `User.create()`
- Password hashing using bcryptjs
- Password comparison using `bcrypt.compare()`
- Generating JWT tokens using `jwt.sign()`
- Verifying JWT tokens using `jwt.verify()`
- Express middleware using `req`, `res`, and `next()`
- Passing decoded token data using `req.user`
- Protecting routes using authentication middleware
- MongoDB Atlas database integration
- API testing using Postman
- Handling success and error responses

---

## Future Improvements

- Add input validation for registration and login
- Implement refresh-token functionality
- Add role-based authorization
- Connect the APIs to a frontend application

---

## Project Note

This is a learning project created to understand JWT authentication, password hashing, middleware, and protected routes using Node.js, Express.js, and MongoDB.

**Developed with ❤️ by Yasin Mithani**
