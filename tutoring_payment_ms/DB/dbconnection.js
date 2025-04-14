
const mongoose = require('mongoose');
const DB = process.env.MONGODB_URL
mongoose.connect(`${DB}`, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.error('MongoDB connection error:', err));
