import Site from "../models/Site.js";
import Secteur from "../models/Secteur.js";
import Intervention from "../models/Intervention.js";
import createError from "../utils/createError.js";

const checkActiveSecteur = async (secteurId) => {
    const secteur = await Secteur.findById(secteurId);
    if (!secteur) {
        throw createError('Secteur introuvable', 404);
    }
    if (!secteur.actif) {
        throw createError('Ce secteur est inactif et ne peut pas etre selectionne', 400);
    }
    return secteur;
}

export const getClientSites = async (clientId) => {
    return Site.find({ client: clientId })
        .populate('secteur', 'code libelle actif')
        .sort({ createdAt: -1 });
}

export const createClientSite = async (clientId, data) => {
    const { nom, adresse, secteur, localisation } = data;

    if (!nom || !adresse || !secteur || !localisation) {
        throw createError('Nom, adresse, secteur et localisation sont requis', 400);
    }

    const secteurDoc = await checkActiveSecteur(secteur);

    const site = await Site.create({
        nom,
        adresse,
        secteur: secteurDoc._id,
        localisation,
        client: clientId,
    })

    return site.populate('secteur', 'code libelle actif');
}

export const updateClientSite = async (siteId, clientId, data) => {
    const site = await Site.findById(siteId);
    if (!site) {
        throw createError('Site introuvable', 404);
    }

    if (site.client.toString() !== clientId.toString()) {
        throw createError('Acces interdit à ce site', 403);
    }

    const wantsFrozenChange = data.secteur !== undefined || data.localisation !== undefined;
    if (wantsFrozenChange) {
        const hasIntervention = await Intervention.exists({ site: site._id });
        if (hasIntervention) {
            throw createError('Le secteur et la localisation sont figés apres le premier signalement', 409);
        }
    }

    if (data.secteur !== undefined) {
        const secteurDoc = await checkActiveSecteur(data.secteur);
        site.secteur = secteurDoc._id;
    }

    if (data.localisation !== undefined) {
        site.localisation = data.localisation;
    }

    if (data.nom !== undefined) {
        site.nom = data.nom;
    }

    if (data.adresse !== undefined) {
        site.adresse = data.adresse;
    }

    await site.save();
    return site.populate('secteur', 'code libelle actif');
}