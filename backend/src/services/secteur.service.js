import Secteur from "../models/Secteur.js";

export const getAllSecteurs = async (actif) => {
    const filter = {};

    if (actif === 'true') {
        filter.actif = true;
    } else if (actif === 'false') {
        filter.actif = false;
    }

    return Secteur.find(filter).sort({ libelle: 1 });
}