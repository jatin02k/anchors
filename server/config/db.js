import mongoose from 'mongoose';

let connectionAttempt;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!connectionAttempt) {
    connectionAttempt = mongoose.connect(uri)
      .then((connection) => {
        console.log(`MongoDB connected: ${connection.connection.host}`);
        connectionAttempt = null;
        return connection.connection;
      })
      .catch((error) => {
        connectionAttempt = null;
        throw error;
      });
  }
  return connectionAttempt;
}
