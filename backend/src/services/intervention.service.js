import Intervention from "../models/Intervention.js";
import Site from "../models/Site.js";
import Secteur from "../models/Secteur.js";
import createError from "../utils/createError.js";

const isParticipant = (intervention, userId) => {
    const uid = userId.toString();
    const isClient = intervention.client._id
        ? intervention.client._id.toString() === uid
        : intervention.client.toString() === uid;

    const isTech =
        intervention.technicien &&
        (intervention.technicien._id
            ? intervention.technicien._id.toString() === uid
            : intervention.technicien.toString() === uid);

    return isClient || Boolean(isTech);
}

export const createIntervention = async (clientId, data) => {
    const { titre, description, site: siteId } = data;

    if (!titre || !description || !siteId) {
        throw createError('Titre, description et site sont requis', 400);
    }

    const site = await Site.findById(siteId);
    if (!site) {
        throw createError('Site introuvable', 404);
    }

    if (site.client.toString() !== clientId.toString()) {
        throw createError('Vous ne pouvez signaler une panne que sur vos propres sites', 403);
    }

    const secteur = await Secteur.findById(site.secteur);
    if (!secteur || !secteur.actif) {
        throw createError('Impossible de signaler sur un secteur inactif', 400);
    }

    const now = new Date();

    const intervention = await Intervention.create({
        titre,
        description,
        client: clientId,
        site: site._id,
        secteur: secteur._id,
        localisation: site.localisation,
        statut: 'a_prendre_en_charge',
        dateCreation: now,
        historique: [
            {
                statut: 'a_prendre_en_charge',
                acteur: clientId,
                date: now,
            }
        ]
    })

    return intervention.populate([
        { path: 'site', select: 'nom adresse' },
        { path: 'secteur', select: 'code libelle actif' },
    ]);
}

export const listInterventions = async (user, query) => {
    const filter = {};

    if (user.role === 'client') {
        filter.client = user._id;
    } else if (user.role === 'technicien') {
        filter.technicien = user._id;
    }

    if (query.statut) {
        filter.statut = query.statut;
    }
    if (query.secteur) {
        filter.secteur = query.secteur;
    }

    return Intervention.find(filter)
        .populate('site', 'nom adresse')
        .populate('secteur', 'code libelle actif')
        .populate('technicien', 'nom email')
        .sort({ dateCreation: -1 });
}

export const getInterventionById = async (interventionId, userId) => {
    const intervention = await Intervention.findById(interventionId)
        .populate('site', 'nom adresse localisation')
        .populate('secteur', 'code libelle actif')
        .populate('client', 'nom email')
        .populate('technicien', 'nom email')
        .populate('historique.acteur', 'nom role')
        .populate('notes.auteur', 'nom role');

    if (!intervention) {
        throw createError('Intervention introuvable', 404);
    }

    if (!isParticipant(intervention, userId)) {
        throw createError('Acces interdit à cette intervention', 403);
    }

    return intervention;
}

export const addNoteToIntervention = async (interventionId, userId, texte) => {
    const intervention = await Intervention.findById(interventionId);
    if (!intervention) {
        throw createError('Intervention introuvable', 404);
    }

    if (!isParticipant(intervention, userId)) {
        throw createError('Acces interdit à cette intervention', 403);
    }

    if (intervention.statut === 'terminee') {
        throw createError("Impossible d'ajouter une note apres la cloture", 409);
    }

    const cleanText = typeof texte === 'string' ? texte.trim() : '';
    if (cleanText.length < 1 || cleanText.length > 1000) {
        throw createError('La note doit contenir entre 1 et 1000 caracteres', 400);
    }

    intervention.notes.push({
        texte: cleanText,
        auteur: userId,
        date: new Date(),
    })

    await intervention.save();
    await intervention.populate('notes.auteur', 'nom role');

    return intervention;
}

const checkRayon = (rayon) => {
    const r = Number(rayon);
    if (!r || r < 0.1 || r > 50) {
        throw createError('Le rayon doit etre entre 0,1 et 50km', 400);
    }
    return r;
}

const checkTech = async (tech) => {
    if (!tech.disponibilite) {
        throw createError('Vous devez etre disponible', 409);
    }
    if (!tech.localisation?.coordinates?.length) {
        throw createError("Enregistrez d'abord votre position", 400);
    }
    const busy = await Intervention.exists({
        technicien: tech._id,
        statut: { $in: ['affectee', 'en_cours'] },
    });
    if (busy) {
        throw createError('Vous avez deja une mission active', 409);
    }
}

export const getNearByInterventions = async (tech, rayon) => {
    await checkTech(tech);
    const rayonKm = checkRayon(rayon);

    return Intervention.aggregate([
        {
            $geoNear: {
                near: tech.localisation,
                distanceField: 'distanceMetres',
                maxDistance: rayonKm * 1000, 
                query: { statut: 'a_prendre_en_charge' },
                spherical: true,
            },
        },
        { $limit: 5 },
        { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'siteInfo' } },
        { $unwind: '$siteInfo' },
        { $lookup: { from: 'secteurs', localField: 'secteur', foreignField: '_id', as: 'secInfo' } },
        { $unwind: '$secInfo' },
        {
            $project: {
                _id: 1,
                titre: 1,
                site: '$siteInfo.nom',
                secteur: '$secInfo.libelle',
                localisation: 1,
                distanceKm: { $round: [{ $divide: ['$distanceMetres', 1000] }, 2] },
            },
        },
    ]);
}

export const takeIntervention = async (interventionId, tech, rayon) => {
    await checkTech(tech);
    const rayonKm = checkRayon(rayon);
    const existing = await Intervention.findById(interventionId);
    if (!existing) {
        throw createError('Intervention introuvable', 404);
    }

    const inRayon = await Intervention.aggregate([
        {
            $geoNear: {
                near: tech.localisation,
                distanceField: 'dist',
                maxDistance: rayonKm * 1000,
                query: { _id: existing._id },
                spherical: true,
            },
        },
    ]);
    if (inRayon.length === 0) {
        throw createError('Intervention hors de votre rayon', 409);
    }

    const updated = await Intervention.findOneAndUpdate(
        { _id: interventionId, statut: 'a_prendre_en_charge', technicien: null },
        {
            $set: { statut: 'affectee', technicien: tech._id },
            $push: { historique: { statut: 'affectee', acteur: tech._id, date: new Date() } },
        },
        { new: true }
    );
    if (!updated) {
        throw createError("Cette intervention n'est plus disponible", 409);
    }
    return updated.populate([
        { path: 'site', select: 'nom adresse' },
        { path: 'secteur', select: 'code libelle' },
    ]);
}

export const updateInterventionStatus = async (interventionId, techId, targetStatut) => {
    const intervention = await Intervention.findById(interventionId);
    if (!intervention) {
        throw createError('Intervention introuvable', 404);
    }
    if (intervention.technicien?.toString() !== techId.toString()) {
        throw createError('Accès interdit', 403);
    }
    const nextAllowed = { affectee: 'en_cours', en_cours: 'terminee' };
    if (nextAllowed[intervention.statut] !== targetStatut) {
        throw createError('Transition de statut invalide', 409);
    }
    const now = new Date();
    intervention.statut = targetStatut;
    if (targetStatut === 'terminee') {
        intervention.dateCloture = now;
    }
    intervention.historique.push({ statut: targetStatut, acteur: techId, date: now });
    await intervention.save();
    return intervention;
}