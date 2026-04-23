const fs = require("fs");
const dns = require("dns");
const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const { MongoClient, ServerApiVersion } = require("mongodb");
const { createUserController } = require("./controllers/userController");
const { createCartController } = require("./controllers/cartController");

dotenv.config({ override: true });

const app = express();
const port = process.env.PORT || 8000;
let mongoUri = process.env.MONGO_URI;
const jwtSecret = process.env.JWT_SECRET || "dev_secret_change_me";
const dbName = process.env.DB_NAME || "main_project_db";
const googleClientId = process.env.GOOGLE_CLIENT_ID || "";
const googleClient = googleClientId ? new OAuth2Client(googleClientId) : null;

if (!mongoUri) {
  try {
    const envPath = path.join(__dirname, ".env");
    const envBuffer = fs.readFileSync(envPath);
    const envCandidates = [envBuffer.toString("utf8"), envBuffer.toString("utf16le")];

    for (const envRaw of envCandidates) {
      for (const line of envRaw.split(/\r?\n/)) {
        if (!line || line.trim().startsWith("#")) continue;
        const [key, ...rest] = line.split("=");
        if (key && rest.length > 0) {
          const value = rest.join("=").trim();
          if (key.trim() === "MONGO_URI" && value) {
            mongoUri = value;
            break;
          }
        }
      }
      if (mongoUri) break;
    }
  } catch (_error) {
    // fallback intentionally quiet, main validation happens below
  }
}

if (!mongoUri) {
  console.error("MONGO_URI is missing in .env");
  process.exit(1);
}

const client = new MongoClient(mongoUri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

let usersCollection;
let cartCollection;
let mongoConnected = false;

try {
  // Force stable public DNS resolvers for SRV lookup on networks with broken DNS.
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch (_error) {
  // Ignore resolver override failures and continue with system DNS.
}

app.use(cors());
app.use(express.json());
app.get("/", (_req, res) => {
  // Always serve public homepage first (no account required).
  res.sendFile(path.join(__dirname, "public", "index.html"));
});
app.use(express.static(path.join(__dirname, "public")));
app.get("/config.js", (_req, res) => {
  res.type("application/javascript").send(
    `window.GOOGLE_CLIENT_ID = ${JSON.stringify(googleClientId)};`
  );
});

function ensureDbReady(res) {
  if (!mongoConnected || !usersCollection) {
    res.status(503).json({
      message:
        "Database is not connected yet. Please check Mongo URI/network and retry.",
    });
    return false;
  }
  return true;
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization token is missing." });
  }
  const token = authHeader.replace("Bearer ", "").trim();
  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.user = decoded;
    return next();
  } catch (_error) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

async function handleRegister(req, res) {
  if (!ensureDbReady(res)) return;
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters." });
    }

    const existingUser = await usersCollection.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({ message: "Email is already registered." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userDoc = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      createdAt: new Date(),
    };

    const result = await usersCollection.insertOne(userDoc);

    return res.status(201).json({
      message: "Registration successful.",
      userId: result.insertedId,
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: "Server error during register." });
  }
}

async function handleLogin(req, res) {
  if (!ensureDbReady(res)) return;
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required." });
    }

    const user = await usersCollection.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials." });
    }
    if (!user.password) {
      return res.status(400).json({
        message: "This account uses Google sign-in. Please use Google login.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = jwt.sign(
      { userId: String(user._id), email: user.email, name: user.name },
      jwtSecret,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Server error during login." });
  }
}

app.post("/api/auth/register", handleRegister);
app.post("/api/register", handleRegister);
app.post("/api/auth/login", handleLogin);
app.post("/api/login", handleLogin);

app.post("/api/auth/google", async (req, res) => {
  if (!ensureDbReady(res)) return;
  if (!googleClient) {
    return res.status(400).json({
      message: "Google login is not configured. Add GOOGLE_CLIENT_ID in .env.",
    });
  }

  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ message: "Google credential is required." });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: googleClientId,
    });
    const payload = ticket.getPayload();

    if (!payload || !payload.email) {
      return res.status(400).json({ message: "Unable to verify Google user." });
    }

    const email = payload.email.toLowerCase().trim();
    const name = (payload.name || "Google User").trim();

    let user = await usersCollection.findOne({ email });
    if (!user) {
      const insertResult = await usersCollection.insertOne({
        name,
        email,
        password: null,
        provider: "google",
        createdAt: new Date(),
      });
      user = await usersCollection.findOne({ _id: insertResult.insertedId });
    }

    const token = jwt.sign(
      { userId: String(user._id), email: user.email, name: user.name },
      jwtSecret,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Google login successful.",
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Google auth error:", error);
    return res.status(500).json({ message: "Server error during Google login." });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, mongoConnected });
});

app.get("/api/user/me", requireAuth, async (req, res) => {
  if (!ensureDbReady(res)) return;
  const userController = createUserController({ usersCollection });
  return userController.getProfile(req, res);
});

app.get("/api/cart", requireAuth, async (req, res) => {
  if (!ensureDbReady(res)) return;
  const cartController = createCartController({ cartCollection });
  return cartController.getCart(req, res);
});

app.post("/api/cart/add", requireAuth, async (req, res) => {
  if (!ensureDbReady(res)) return;
  const cartController = createCartController({ cartCollection });
  return cartController.addToCart(req, res);
});

app.delete("/api/cart/:productId", requireAuth, async (req, res) => {
  if (!ensureDbReady(res)) return;
  const cartController = createCartController({ cartCollection });
  return cartController.removeFromCart(req, res);
});

async function connectMongoWithRetry(maxRetries = 5, delayMs = 2500) {
  let attempt = 0;
  while (attempt < maxRetries) {
    attempt += 1;
    try {
      await client.connect();
      const db = client.db(dbName);
      usersCollection = db.collection("users");
      cartCollection = db.collection("cart");
      await usersCollection.createIndex({ email: 1 }, { unique: true });
      await cartCollection.createIndex({ userId: 1, productId: 1 }, { unique: true });
      mongoConnected = true;
      console.log("MongoDB connected successfully.");
      return;
    } catch (error) {
      mongoConnected = false;
      console.error(`Mongo connection failed (attempt ${attempt}/${maxRetries}):`, error.message);
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  console.error("MongoDB unavailable. Server will run in degraded mode until reconnect.");
}

async function startServer() {
  try {
    app.listen(port, () => {
      console.log(`Server running at http://localhost:${port}`);
    });
    await connectMongoWithRetry();
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
