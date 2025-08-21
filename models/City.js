const mongoose = require('mongoose');
const { Schema } = mongoose;

const CitySchema = new Schema({
  name: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: 100,
    unique: true
  },
  description: { 
    type: String, 
    required: true,
    minlength: 50,
    maxlength: 2000 
  },
  coverImage: { 
    type: String, 
    required: true,
    match: /^(http|https):\/\/[^ "]+$/ // Basic URL validation
  },
  images: [String], // Array of image URLs
  location: {
    type: { 
      type: String, 
      default: 'Point',
      enum: ['Point'] // Only 'Point' type allowed
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      validate: {
        validator: (coords) => coords.length === 2 && 
                 coords[0] >= -180 && coords[0] <= 180 &&
                 coords[1] >= -90 && coords[1] <= 90,
        message: 'Invalid coordinates'
      }
    }
  },
  createdAt: { 
    type: Date, 
    default: Date.now,
    immutable: true 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
});

// GeoJSON index for location-based queries
CitySchema.index({ location: '2dsphere' });

// Update timestamp on save
CitySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual field for attractions
CitySchema.virtual('attractions', {
  ref: 'Attraction',
  localField: '_id',
  foreignField: 'city'
});

// Enable virtuals in toJSON and toObject
CitySchema.set('toJSON', { virtuals: true });
CitySchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('City', CitySchema);