import express from 'express';
import cors from 'cors';
import errorHandler from './middlewares/error.middleware.js';
import authRoutes from './routes/auth.routes.js';
import secteurRoutes from './routes/secteur.routes.js';
import siteRoutes from './routes/site.routes.js';
import interventionRoutes from './routes/intervention.routes.js';
import technicienRoutes from './routes/technicien.routes.js';
import statistiqueRoutes from './routes/statistique.routes.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'API GeoAssist opérationnelle' });
});

app.use('/api/auth', authRoutes);
app.use('/api/secteurs', secteurRoutes);
app.use('/api/sites', siteRoutes);
app.use('/api/interventions', interventionRoutes);
app.use('/api/techniciens', technicienRoutes);
app.use('/api/statistiques', statistiqueRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route introuvable' });
});

app.use(errorHandler);

export default app;