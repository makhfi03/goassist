import mongoose from 'mongoose';
import { geoPointSchema } from './geoPoint.schema.js';

const siteSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom du site est requis'],
      trim: true,
    },
    adresse: {
      type: String,
      required: [true, "L'adresse du site est requise"],
      trim: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le client propriétaire est requis'],
    },
    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Secteur',
      required: [true, 'Le secteur est requis'],
    },
    localisation: {
      type: geoPointSchema,
      required: [true, 'La localisation GeoJSON du site est requise'],
    },
  },
  { timestamps: true }
);

siteSchema.index({ client: 1 });

export default mongoose.model('Site', siteSchema);