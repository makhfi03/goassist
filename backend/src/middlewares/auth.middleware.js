import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import createError from '../utils/createError.js';

export const protect = async (req, res, next) =>{
    try{
        const authHeader = req.headers.authorization;
        if(!authHeader || !authHeader.startsWith('Bearer ')){
            throw createError('Authentification requise', 401);
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);
        if(!user){
            throw createError('Utilisateur introuvable', 401);
        }

        req.user = user;
        next();
    } catch(error){
        next(error);
    }
}

export const authorize = (allowedRoles) =>{
    return (req , res , next) => {
        if(!req.user || !allowedRoles.includes(req.user.role)){
            return next(createError('Acces interdit pour votre role', 403));
        }
        next();
    } 
}