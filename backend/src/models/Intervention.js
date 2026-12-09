import mongoose from 'mongoose';
import { geoPointSchema } from './geoPoint.schema.js';

const STATUTS = ['a_prendre_en_charge', 'affectee', 'en_cours', 'terminee'];

const historiqueEntrySchema = new mongoose.Schema(
  {
    statut: {
      type: String,
      enum: STATUTS,
      required: true,
    },
    acteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  { _id: false }
);

const noteSchema = new mongoose.Schema(
  {
    texte: {
      type: String,
      required: [true, 'Le texte de la note est requis'],
      trim: true,
      minlength: [1, 'La note doit contenir au moins 1 caractère'],
      maxlength: [1000, 'La note ne peut pas dépasser 1 000 caractères'],
    },
    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  { _id: true }
);

const interventionSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: [true, "Le titre de l'intervention est requis"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "La description de l'intervention est requise"],
      trim: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Site',
      required: true,
    },
    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Secteur',
      required: true,
    },
    technicien: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    localisation: {
      type: geoPointSchema,
      required: true,
    },
    statut: {
      type: String,
      enum: STATUTS,
      default: 'a_prendre_en_charge',
    },
    dateCreation: {
      type: Date,
      default: Date.now,
    },
    dateCloture: {
      type: Date,
      default: null,
    },
    historique: {
      type: [historiqueEntrySchema],
      default: [],
    },
    notes: {
      type: [noteSchema],
      default: [],
    },
  },
  { timestamps: true }
);

interventionSchema.index({ localisation: '2dsphere' });

interventionSchema.index({ client: 1, dateCreation: -1 });
interventionSchema.index({ technicien: 1, statut: 1 });

export default mongoose.model('Intervention', interventionSchema);