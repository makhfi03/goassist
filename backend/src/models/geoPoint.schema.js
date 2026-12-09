import mongoose from 'mongoose';

const isValidCoordinates = (coords) => {
  if (!Array.isArray(coords) || coords.length !== 2) return false;

  const [lng, lat] = coords;
  if (typeof lng !== 'number' || typeof lat !== 'number') return false;
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return false;

  return lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
};

const geoPointSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: [true, 'Le type GeoJSON est requis'],
      enum: {
        values: ['Point'],
        message: 'Le type GeoJSON doit être "Point"',
      },
    },
    coordinates: {
      type: [Number],
      required: [true, 'Les coordonnées [longitude, latitude] sont requises'],
      validate: {
        validator: isValidCoordinates,
        message:
          'Coordonnées invalides : attendu [longitude (-180 à 180), latitude (-90 à 90)]',
      },
    },
  },
  { _id: false }
);

export { geoPointSchema, isValidCoordinates };