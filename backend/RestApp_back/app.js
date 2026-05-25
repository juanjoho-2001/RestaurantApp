const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const connectDB = require('./config/DB')
const routerApi = require('./routes/routes')

dotenv.config()
connectDB()

const app = express()

app.use(cors())

app.use(express.json())

routerApi(app)

app.get('/', (req,res)=>{
    res.send('Servidor activo')
})

const PORT = process.env.PORT || 3000

app.listen(PORT,()=>{
    console.log(`Servidor activo en el puerto ${PORT}`)
})