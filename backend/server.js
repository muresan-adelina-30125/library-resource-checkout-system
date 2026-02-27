const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect('mongodb://127.0.0.1:27017/biblioteca')
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error(err));

app.use('/api/librarian', require('./routes/librarian'));
app.use('/api/student', require('./routes/student'));

app.listen(3000, () => {
  console.log("Library System running on port 3000");
});