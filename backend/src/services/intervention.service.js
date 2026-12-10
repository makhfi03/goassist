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