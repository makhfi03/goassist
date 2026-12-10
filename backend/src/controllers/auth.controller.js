import { loginUser, formatUser } from "../services/auth.service.js";

export const login = async (req, res, next) => {
    try {
        const { email, motDePasse } = req.body;
        const data = await loginUser(email, motDePasse);
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
}

export const getMe = async (req, res, next) => {
    try{
        res.status(200).json({
            user: formatUser(req.user),
        });
    } catch(error){
        next(error);
    }
}