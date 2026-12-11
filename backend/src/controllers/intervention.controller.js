import {
    createIntervention,
    listInterventions,
    getInterventionById,
    addNoteToIntervention,
    getNearByInterventions,
    takeIntervention,
    updateInterventionStatus,
} from '../services/intervention.service.js';

export const create = async (req, res, next) => {
    try {
        const intervention = await createIntervention(req.user._id, req.body);
        res.status(201).json({ intervention });
    } catch (error) {
        next(error);
    }
}

export const list = async (req, res, next) => {
    try {
        const interventions = await listInterventions(req.user, req.query);
        res.status(200).json({ interventions });
    } catch (error) {
        next(error);
    }
}

export const getById = async (req, res, next) => {
    try {
        const intervention = await getInterventionById(req.params.id, req.user._id);
        res.status(200).json({ intervention });
    } catch (error) {
        next(error);
    }
}

export const addNote = async (req, res, next) => {
    try {
        const intervention = await addNoteToIntervention(
            req.params.id,
            req.user._id,
            req.body.texte
        );
        res.status(201).json({ intervention });
    } catch (error) {
        next(error);
    }
}

export const getProches = async (req, res, next) => {
  try {
    const interventions = await getNearByInterventions(req.user, req.query.rayon);
    res.status(200).json({ interventions });
  } catch (error) {
    next(error);
  }
}

export const priseEnCharge = async (req, res, next) => {
  try {
    const intervention = await takeIntervention(req.params.id, req.user, req.body.rayon);
    res.status(200).json({ intervention });
  } catch (error) {
    next(error);
  }
}

export const changeStatut = async (req, res, next) => {
  try {
    const intervention = await updateInterventionStatus(
      req.params.id,
      req.user._id,
      req.body.statut
    );
    res.status(200).json({ intervention });
  } catch (error) {
    next(error);
  }
}