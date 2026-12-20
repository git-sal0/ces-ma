require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true }));

app.get('/api/test', (_req, res) => res.json({ message: "Bienvenue sur l'API de CES.ma !" }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/schools', require('./routes/schoolsRoutes'));
app.use('/api/filieres', require('./routes/filieresRoutes'));
app.use('/api/concours', require('./routes/concoursRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/search', require('./routes/searchRoutes'));

app.use('/api', (_req, res) => res.status(404).json({ message: 'Route introuvable' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.status) return res.status(err.status).json({ message: err.message });
  console.error(err);
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.code === 11000) return res.status(409).json({ message: 'Valeur déjà existante' });
  res.status(500).json({ message: 'Erreur serveur' });
});

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`🚀 Serveur démarré sur le port ${PORT}`)))
  .catch((err) => {
    console.error('❌ Erreur de connexion MongoDB :', err.message);
    process.exit(1);
  });