const express = require('express');
require('dotenv').config();
const  usersRoute = require('./route/usersRoute');
const Fartubolibrary = require('./database/db.js');
const booksRoutes = require('./route/BookRoute');
const chaptersRoutes = require('./route/chapterRoute');
const purchasesRoute = require('./route/purchasesRoute');
const subscriptionsRoute = require('./route/subscriptionRoute');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000, 
//   max: 100 
// });
// app.use(limiter);


app.use('/api/users', usersRoute);
app.use('/api/books', booksRoutes);
app.use('/api/books/:bookId/chapters', chaptersRoutes);
app.use('/api/purchases', purchasesRoute);
app.use('/api/subscriptions', subscriptionsRoute);

  
app.get('/api', (req, res) => {
  res.json({ 
    message: 'Mr. Fartubo Digital Legal Library API v1.0',
    status: 'running',
    timestamp: new Date().toISOString()
  });
});


app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});


app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
  console.log(` Test credentials:`);
  console.log(` Isaiah Sumo (admin): isaiah.sumo@fartubo.com / admin123`);
  console.log(` Bobby Johnson: bobby.johnson@example.com / user123`);
  console.log(` Jane Legal: jane.legal@example.com / sub123`);
});
