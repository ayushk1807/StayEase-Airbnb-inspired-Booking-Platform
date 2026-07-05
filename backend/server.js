import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";

const port = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  app.listen(port, () => {
    console.log(`StayEase API listening on http://localhost:${port}`);
  });
};

start().catch((error) => {
  console.error("Unable to start StayEase API:", error.message);
  process.exit(1);
});

