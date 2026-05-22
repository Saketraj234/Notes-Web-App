require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');


let inMemoryNotes = [];
let inMemoryUsers = [];
let isUsingInMemory = false;

const generateId = () => {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
};

module.exports = { inMemoryNotes, inMemoryUsers, isUsingInMemory, generateId };

const noteRoutes = require('./routes/noteRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));


app.use(express.static(path.join(__dirname, 'public')));

// API routes
app.use('/api/notes', noteRoutes);
app.use('/api/auth', authRoutes);


app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


const startServer = () => {

  const PORT = process.env.PORT || 5000;
  
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    console.log(`Using ${isUsingInMemory ? 'in-memory storage' : 'MongoDB'} for data persistence`);
    console.log(`Open http://localhost:${PORT} in your browser to view the app`);
  });
};

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/notes-app', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => {
    console.log('MongoDB Connected...');
    isUsingInMemory = false;
    startServer();
  })
  .catch(err => {
    console.error('Failed to connect to MongoDB', err);
    console.log('Falling back to in-memory storage...');
    isUsingInMemory = true;
    startServer();
  });