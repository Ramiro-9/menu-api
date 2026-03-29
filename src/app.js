const express = require('express');
const app = express();

const rateLimiter = require('./middleware/rateLimiter');
const authRoutes = require('./routes/auth.routes');
const menuRoutes = require('./routes/menu.routes');
const publicRoutes = require('./routes/public.routes');

app.use(express.json());
app.use(rateLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/public', publicRoutes);

module.exports = app;