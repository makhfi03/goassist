import {
  updateTechnicianPosition,
  updateTechnicianAvailability,
} from '../services/technicien.service.js';

export const updatePosition = async (req, res, next) => {
  try {
    const user = await updateTechnicianPosition(req.user._id, req.body.localisation);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

export const updateDisponibilite = async (req, res, next) => {
  try {
    const user = await updateTechnicianAvailability(req.user._id, req.body.disponibilite);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}