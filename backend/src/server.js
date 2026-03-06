const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const authRoutes = require('./routes/auth.routes');
const membersRoutes = require('./routes/members.routes');
const donationsRoutes = require('./routes/donations.routes');
const expensesRoutes = require('./routes/expenses.routes');
const yahrzeitRoutes = require('./routes/yahrzeit.routes');
const aliyahRoutes = require('./routes/aliyah.routes');
const publicRoutes = require('./routes/public.routes');
const seatsRoutes = require('./routes/seats.routes');
const dataRoutes = require('./routes/data.routes');
const usersRoutes = require('./routes/users.routes');

// Base Route
app.get('/', (req, res) => {
    res.send('Gabbai Dashboard API is running...');
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/members', membersRoutes);
app.use('/api/donations', donationsRoutes);
app.use('/api/expenses', expensesRoutes);
app.use('/api/yahrzeits', yahrzeitRoutes);
app.use('/api/aliyot', aliyahRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/seats', seatsRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/users', usersRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
