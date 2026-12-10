import { getAllSecteurs } from "../services/secteur.service.js";

export const listSecteurs = async (req, res, next) => {
    try {
        const secteurs = await getAllSecteurs(req.query.qctif);
        res.status(200).json({ secteurs });
    } catch (error) {
        next(error);
    }
}