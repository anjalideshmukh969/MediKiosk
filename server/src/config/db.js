// import mongoose from "mongoose";

// const connectDB = async ()=>{
//     try {
//         await mongoose.connect(process.env.MONGO_URI);
//         console.log("database connected successfully");
        
//     } catch (error) {
//         console.log(`Database error ${error}`);
//         process.exit(1);
//     };
// };
// export default connectDB;

import mongoose from "mongoose";

// Connects to MongoDB using the URI from .env
export const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");
};