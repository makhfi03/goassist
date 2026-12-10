import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import createError from '../utils/createError.js';

export const formatUser = (user) => {
    return {
        id: user._id,
        nom: user.nom,
        email: user.email,
        role: user.role,
        disponibilite: user.disponibilite,
        localisation: user.localisation || null,
        positionUpdatedAt: user.positionUpdatedAt,
    }
}

export const loginUser = async(email, motDePasse) => {
    if(!email || !motDePasse) {
        throw createError("L'email et le mot de passe sont requis", 400);
    }

    const cleanEmail = String(email).trim().toLowerCase();

    const user = await User.findOne({ email: cleanEmail}).select('+motDePasse');
    if(!user){
        throw createError('Email ou mot de passe incorrect', 401);
    }

    const isPasswordValid = await bcrypt.compare(String(motDePasse), user.motDePasse);
    if(!isPasswordValid){
        throw createError('Email ou mot de passe incorrect', 401);
    }

    const token = jwt.sign(
        { id: user._id, role: user.role},
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1d'}
    );

    return {
        token,
        user: formatUser(user),
    }
}