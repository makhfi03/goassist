import mongoose from 'mongoose';

const secteurSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Le code du secteur est requis'],
      unique: true,
      trim: true,
      uppercase: true, 
    },
    libelle: {
      type: String,
      required: [true, 'Le libellé du secteur est requis'],
      trim: true,
    },
    actif: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Secteur', secteurSchema);