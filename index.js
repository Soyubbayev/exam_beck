
const express = require("express");
const { connect } = require("mongoose");
const cors = require("cors");
const dns = require("dns");
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

require("dotenv").config();

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();

app.use(express.json());

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://localhost:5173",
    ],
  })
);

// ROUTES
const { users } = require("./routes/userRoute");
const { addresses } = require("./routes/addressRoute");
const { categories } = require("./routes/categoryRoute");
const { brands } = require("./routes/brandRoute");
const { products } = require("./routes/productRoute");
const { reviews } = require("./routes/reviewRoute");
const { orders } = require("./routes/orderRoute");
const { payments } = require("./routes/paymentRoute");
const { orderItems } = require("./routes/orderItemRoute");
const { cartItems } = require("./routes/cartItemRoute");
const { coupons } = require("./routes/couponRoute");
const { warehouses } = require("./routes/warehouseRoute");
const { inventories } = require("./routes/inventoryRoute");
const { tags } = require("./routes/tagRoute");
const { productTags } = require("./routes/productTagRoute");

// ROUTE MIDDLEWARE
app.use("/users", users);
app.use("/addresses", addresses);
app.use("/categories", categories);
app.use("/brands", brands);
app.use("/products", products);
app.use("/reviews", reviews);
app.use("/orders", orders);
app.use("/payments", payments);
app.use("/order-items", orderItems);
app.use("/cart-items", cartItems);
app.use("/coupons", coupons);
app.use("/warehouses", warehouses);
app.use("/inventories", inventories);
app.use("/tags", tags);
app.use("/product-tags", productTags);

// HEALTH CHECK
app.get("/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "E-commerce API is running",
  });
});

// SWAGGER
const swaggerOptions = {
  swaggerDefinition: {
    openapi: "3.0.0",
    info: {
      title: "E-commerce Backend API",
      version: "1.0.0",
      description: "E-commerce API Documentation",
    },
    servers: [
      {
        url: "http://localhost:3000",
      },
    ],
    paths: {
      "/health": {
        get: {
          summary: "Server holatini tekshirish",
          tags: ["System"],
          responses: {
            200: {
              description: "Server ishlayapti",
            },
          },
        },
      },
    },
  },
  apis: [__dirname + "/routes/*.js"],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocs)
);

// DATABASE
const PORT = process.env.PORT || 3000;

async function connectToDB() {
  if (!process.env.MONGO_URL) {
    throw new Error("MONGO_URL .env faylida mavjud emas");
  }

  await connect(process.env.MONGO_URL);

  console.log("MongoDB is connected");
}

async function startServer() {
  try {
    await connectToDB();

    app.listen(PORT, () => {
      console.log(`Server is running at http://localhost:${PORT}`);
      console.log(`Swagger docs at http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

startServer();
