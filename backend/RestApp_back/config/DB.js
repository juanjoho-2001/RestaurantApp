const mongoose = require('mongoose')
const connectDB = async () =>{
    try {
        await mongoose.connect(process.env.MONGODB_URI)
        console.log('Conexion exitosa')
    } catch (error) {
        console.log('Error de conexion: ',error.message)
        process.exit(1)
    }
}
module.exports = connectDB