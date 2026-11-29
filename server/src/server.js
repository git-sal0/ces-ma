const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); // Charge le .env s'il existe

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 5000;
// Utilise 'mongodb' (le nom du service dans Docker-Compose) par défaut
const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongodb:27017/ces_db';

// Connexion à MongoDB
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Connecté à MongoDB avec succès'))
  .catch((err) => console.error('❌ Erreur de connexion MongoDB :', err));

app.get('/api/test', (req, res) => {
  res.json({ message: 'Bienvenue sur l API de CES.ma !' });
});

app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
});