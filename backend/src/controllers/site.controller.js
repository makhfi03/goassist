import {
    getClientSites,
    createClientSite,
    updateClientSite,
} from '../services/site.service.js';

export const listSites = async (req, res, next) => {
    try {
        const sites = await getClientSites(req.user._id);
        res.status(200).json({ sites });
    } catch (error) {
        next(error);
    }
}

export const createSite = async (req, res, next) => {
    try {
        const site = await createClientSite(req.user._id, req.body);
        res.status(201).json({ site });
    } catch (error) {
        next(error);
    }
}

export const updateSite = async (req, res, next) => {
    try {
        const site = await updateClientSite(req.params.id, req.user._id, req.body);
        res.status(200).json({ site });
    } catch (error) {
        next(error);
    }
}