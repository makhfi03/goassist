import { getClientStatsBySecteur } from '../services/statistique.service.js';

export const getStatsSecteurs = async (req, res, next) => {
  try {
    const { dateDebut, dateFin } = req.query;
    const statistiques = await getClientStatsBySecteur(req.user._id, dateDebut, dateFin);
    res.status(200).json({ statistiques });
  } catch (error) {
    next(error);
  }
}