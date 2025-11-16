// AUTH , IS STUDENT , IS INSTRUCTOR , IS ADMIN

const jwt = require("jsonwebtoken");
require("dotenv").config();

// ================ AUTH ================
// User Authentication by checking & validating token
exports.auth = (req, res, next) => {
  try {
    console.log("========== AUTH MIDDLEWARE ==========");
    console.log("Authorization header:", req.headers.authorization);
    console.log("Cookie token:", req.cookies?.token);
    console.log("Body token:", req.body?.token);

    let token = null;

    // 1️⃣ Prefer Authorization header (what you send from frontend)
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1]; // remove "Bearer "
    }

    // 2️⃣ Fallback to cookie
    if (!token && req.cookies?.token) {
      token = req.cookies.token;
    }

    // 3️⃣ Fallback to body
    if (!token && req.body?.token) {
      token = req.body.token;
    }

    console.log("Final token used for verify (before clean):", token);

    // 4️⃣ If no token at all
    if (!token) {
      console.log("❌ No token found");
      return res.status(401).json({
        success: false,
        message: "Token missing. Please log in again.",
      });
    }

    // 🧼 5️⃣ Clean token (remove wrapping quotes if present: "eyJ..." → eyJ...)
    if (token && token.startsWith('"') && token.endsWith('"')) {
      token = token.slice(1, -1);
    }

    console.log("Final token used for verify (after clean):", token);

    // 6️⃣ Verify token
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("✅ Decoded token:", decoded);
      req.user = decoded; // { email, id, accountType }
      return next();
    } catch (err) {
      console.log("❌ Error while decoding token:", err.message);
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token. Please log in again.",
      });
    }
  } catch (error) {
    console.log("AUTH MIDDLEWARE FATAL ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while validating token",
    });
  }
};

// ================ IS STUDENT ================
exports.isStudent = (req, res, next) => {
  try {
    // console.log('User data -> ', req.user)
    if (req.user?.accountType !== "Student") {
      return res.status(401).json({
        success: false,
        message: "This page is protected only for Students",
      });
    }
    // go to next middleware
    next();
  } catch (error) {
    console.log(
      "Error while checking user validity with Student accountType"
    );
    console.log(error);
    return res.status(500).json({
      success: false,
      error: error.message,
      message:
        "Error while checking user validity with Student accountType",
    });
  }
};

// ================ IS INSTRUCTOR ================
exports.isInstructor = (req, res, next) => {
  try {
    // console.log('User data -> ', req.user)
    if (req.user?.accountType !== "Instructor") {
      return res.status(401).json({
        success: false,
        message: "This page is protected only for Instructors",
      });
    }
    // go to next middleware
    next();
  } catch (error) {
    console.log(
      "Error while checking user validity with Instructor accountType"
    );
    console.log(error);
    return res.status(500).json({
      success: false,
      error: error.message,
      message:
        "Error while checking user validity with Instructor accountType",
    });
  }
};

// ================ IS ADMIN ================
exports.isAdmin = (req, res, next) => {
  try {
    // console.log('User data -> ', req.user)
    if (req.user?.accountType !== "Admin") {
      return res.status(401).json({
        success: false,
        message: "This page is protected only for Admins",
      });
    }
    // go to next middleware
    next();
  } catch (error) {
    console.log("Error while checking user validity with Admin accountType");
    console.log(error);
    return res.status(500).json({
      success: false,
      error: error.message,
      message:
        "Error while checking user validity with Admin accountType",
    });
  }
};
