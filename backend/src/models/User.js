import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { geoPointSchema } from './geoPoint.schema.js';

const userSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom est requis'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "L'e-mail est requis"],
      unique: true,
      trim: true,
      lowercase: true, 
    },
    motDePasse: {
      type: String,
      required: [true, 'Le mot de passe est requis'],
      minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères'],
      select: false, 
    },
    role: {
      type: String,
      required: [true, 'Le rôle est requis'],
      enum: {
        values: ['client', 'technicien'],
        message: 'Le rôle doit être "client" ou "technicien"',
      },
    },
    
    disponibilite: {
      type: Boolean,
      default: false,
    },
    localisation: {
      type: geoPointSchema,
      default: undefined,
    },
    positionUpdatedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('motDePasse')) return;
  this.motDePasse = await bcrypt.hash(this.motDePasse, 10);
});

export default mongoose.model('User', userSchema);