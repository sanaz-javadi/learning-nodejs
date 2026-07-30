import express from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = "my-super-secret-key";

const app = express();

app.use(express.json());

const authentication = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({
      message: "authentication faild",
    });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decode = jwt.verify(token, JWT_SECRET);
    req.useer = decode;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "authentication faild",
    });
  }
};

app.post("login", (req, res) => {
  const { email, password } = req.body;
  if (email !== "admin@test.com" || password !== "1234") {
    return res.status(401).json({
      message: "Invalid credentials",
    });
  }

  const token = jsonwebtoken.sign(
    {
      userId: 1,
      email: email,
    },
    JWT_SECRET,
    {
      expiresIn: "1h",
    },
  );

  return res.status(200).json({
    message: "Login successful",
    token,
  });
});

app.get("/profile", authentication, (req, res) => {
  return res.status(200).json({
    message: "Profile page",
    user: req.user,
  });
});

app.listen(3000, () => {
  return console.log("Server is running on port 3000");
});
