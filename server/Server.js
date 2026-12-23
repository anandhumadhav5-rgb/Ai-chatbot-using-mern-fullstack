const express = require('express');
const mongoose = require('mongoose')
const cors = require('cors')
const dotenv = require('dotenv')
const {GoogleGenAI} = require('@google/genai')
const message = require('./Schema/messageSchema')

dotenv.config();

const chatRoutes = require('./Routing/ChatRouting')
const authRoutes = require('./Routing/AuthRoutes')

const app = express();
app.use(cors())
app.use(express.json());

mongoose.connect(process.env.MONGO_URI || process.env.DB)
.then(() => console.log("MongoDb connected"))
.catch((err) => console.error("MongoDB error:", err));

app.use('/api', chatRoutes);
app.use('/api',authRoutes);

const port = process.env.PORT || 4000;

app.listen(port, () => {
    console.log(`Server is running on port ${port}`)
});
