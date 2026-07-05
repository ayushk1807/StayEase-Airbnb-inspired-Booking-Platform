import mongoose from "mongoose";

const getConnectionUri = () => {
  const srvUri = process.env.MONGO_URI;
  const directHosts = process.env.MONGO_DIRECT_HOSTS;

  if (!directHosts || !srvUri?.startsWith("mongodb+srv://")) {
    return srvUri;
  }

  const match = srvUri.match(
    /^mongodb\+srv:\/\/([^@]+)@([^/?]+)(\/[^?]*)?(?:\?(.*))?$/,
  );
  if (!match) {
    throw new Error("MONGO_URI is not a valid MongoDB SRV connection string.");
  }

  const [, credentials, , originalPath = "", originalQuery = ""] = match;
  const database =
    originalPath && originalPath !== "/"
      ? originalPath
      : `/${process.env.MONGO_DATABASE || "stayease"}`;
  const query = new URLSearchParams(originalQuery);

  query.set("tls", "true");
  query.set("authSource", "admin");
  query.set("retryWrites", "true");
  query.set("w", "majority");
  if (process.env.MONGO_REPLICA_SET) {
    query.set("replicaSet", process.env.MONGO_REPLICA_SET);
  }

  return `mongodb://${credentials}@${directHosts}${database}?${query}`;
};

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("MONGO_URI is required in production.");
    }
    console.warn(
      "MongoDB is not configured. The API is running in demo mode; " +
        "copy server/.env.example to server/.env to enable database features.",
    );
    return false;
  }

  const uri = getConnectionUri();
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 10000,
  });
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
  return true;
};

export default connectDB;
