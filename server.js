require("dotenv").config();
const express = require("express");
const swaggerUi = require("swagger-ui-express");
const path = require("path");
const cors = require("cors");
const swaggerDocument = require("./swagger.json");
const loadRoutes = require("./loadRoutes");
const rateLimit = require("express-rate-limit");
const port = process.env.PORT || 3000;
const cookieParser = require("cookie-parser");
const { findMe } = require("./middlewares/auth");
const connectDB = require("./config/database");

const app = express();
const userAgent = require("express-useragent");

app.use(cookieParser());
app.use(express.json());
app.use(userAgent.express());

// Trust proxy (required for correct protocol detection behind DevTunnels/Heroku/AWS LB)
app.set('trust proxy', 1);

// Rate limiting (optional - uncomment to enable)
// const globalLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 100, // Limit each IP to 100 requests per windowMs
//   message: 'Too many requests, please try again after 15 minutes.',
//   standardHeaders: true,
//   legacyHeaders: false,
// });
// app.use(globalLimiter);

// CORS configuration
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  // Add your production domain here
];

app.use(cors({
  origin: true,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH", "HEAD"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept", "Origin"]
}));

app.options("*", cors());


app.use(express.urlencoded({ extended: true }));

// Root route - redirect to API docs
app.get("/", (req, res) => {
  return res.redirect("/api-docs");
});

// Global /me endpoint
app.get("/global/me", findMe);

// Swagger API documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Connect to MongoDB
connectDB().then(() => {
  // Un-comment the following line to create a super admin user after successful connection
  // const createSuperAdmin = require('./utils/seeder');
  // createSuperAdmin();
});

// Load all module routes dynamically
(async () => {
  try {
    const allRoutes = await loadRoutes(app, path.join(__dirname, "modules"));
    console.log("\n📋 Loaded Routes:");
    console.log(allRoutes);
    console.log("\n✅ All routes loaded successfully");
  } catch (error) {
    console.error("❌ Error loading routes:", error);
  }
})();

module.exports = app;

// Start server
app.listen(port, () => {
  console.log(`\n🚀 Server is running on port ${port}`);
  console.log(`📚 API Documentation: http://localhost:${port}/api-docs`);
});
