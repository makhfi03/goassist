import User from "../models/User.js";
import createError from "../utils/createError.js";
import { formatUser } from "./auth.service.js";

export const updateTechnicienPosition = async (techId, localisation) => {
    if (!localisation) {
        throw createError('La localisation GeoJSON est requise', 400);
    }

    const user = await User.findById(techId);
    if (!user) {
        throw createError('Technicien introuvable', 404);
    }

    user.localisation = localisation;
    user.positionUpdatedAt = new Date();
    await user.save();

    return formatUser(user);
}

export const updateTechnicienAvailability = async (techId, disponibilite) => {
    if (typeof disponibilite !== 'boolean') {
        throw createError('La disponibilte doit etre un booleen', 400);
    }

    const user = await User.findById(techId);
    if (!user) {
        throw createError('Technicien introuvable', 404);
    }

    user.disponibilite = disponibilite;
    await user.save();

    return formatUser(user);
}