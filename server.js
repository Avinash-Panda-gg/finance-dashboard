const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');

dotenv.config(); //for loading the env file
connectDB();

const app = express();
app.use(express.json());

//Routes
app.use('/api/auth',         require('./src/routes/authRoutes'));
app.use('/api/users',        require('./src/routes/userRoutes'));
app.use('/api/transactions', require('./src/routes/transactionRoutes'));
app.use('/api/dashboard',    require('./src/routes/dashboardRoutes'));

// For 404 error
app.use((req,res) =>{
    res.status(404).json({success: false, message: 'Route not found'});
});

//For Global Error
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));