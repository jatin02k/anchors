import mongoose from 'mongoose';


let isConnected = false;
export async function connectDB(params) {
    if (isConnected) return;

    const url = process.env.MONGODB_URI;
    if(!url){
        throw new Error("Invalid/Missing MongoDB URI");
    }
    
    try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}