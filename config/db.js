const mongoose = require('mongoose')

const connectDb = async()=>{
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI)
        console.log(`MongoDb connected successfully ${conn.connection.host}`);
    } catch (error) {
        console.log(`Failed to Connect to mongodb ${error}`);
        process.exit(1)
    }
}

module.exports = connectDb