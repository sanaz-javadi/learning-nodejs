import express from "express";
import jwt from "jsonwebtoken";

const app = express();

// Secret key used to sign and verify JWT tokens.
// In a real project, this should NOT be hardcoded.
// We will move it to an environment variable later.
const JWT_SECRET = "my-super-secret-key";

// Middleware for protecting private routes.
//
// This middleware:
// 1. Gets the Authorization header.
// 2. Extracts the JWT.
// 3. Verifies the JWT.
// 4. Stores the decoded user data in req.user.
// 5. Calls next() if everything is valid.
const authenticate = (req, res, next) => {
  // Example:
  // Authorization: Bearer eyJhbGciOiJIUzI1Ni...
  const authHeader = req.headers.authorization;

  // No Authorization header → user is not authenticated.
  if (!authHeader) {
    return res.status(401).json({
      message: "Authorization header is required",
    });
  }

  // Split "Bearer TOKEN" and take the token part.
  const token = authHeader.split(" ")[1];

  try {
    // Verify the token using our secret key.
    // If the token is invalid or expired, jwt.verify() throws an error.
    const decoded = jwt.verify(token, JWT_SECRET);

    // Store the decoded user information on the request.
    // The next route can access it through req.user.
    req.user = decoded;

    // Authentication succeeded → continue to the route.
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

// Parse incoming JSON request bodies.
//
// Without this middleware:
// req.body would be undefined for JSON requests.
app.use(express.json());

// ==================== LOGIN ====================

app.post("/login", (req, res) => {
  // Get email and password from the request body.
  const { email, password } = req.body;

  // Fake user validation for now.
  // Later we will check the database instead.
  if (email !== "admin@test.com" || password !== "1234") {
    return res.status(401).json({
      message: "Invalid credentials",
    });
  }

  // Create a JWT after successful login.
  const token = jwt.sign(
    {
      userId: 1,
      email: email,
    },
    JWT_SECRET,
    {
      // Token expires after 1 hour.
      expiresIn: "1h",
    },
  );

  // Send the JWT back to the client.
  return res.status(200).json({
    message: "Login successful",
    token,
  });
});

// ==================== PROTECTED ROUTE ====================

// This route can only be accessed when authenticate() succeeds.
app.get("/profile", authenticate, (req, res) => {
  return res.status(200).json({
    message: "Welcome to your profile",

    // User information decoded from the JWT.
    user: req.user,
  });
});

// ==================== START SERVER ====================

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
