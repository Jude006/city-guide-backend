const mongoose = require('mongoose');
const { Schema } = mongoose;

const AttractionSchema = new Schema({
  name: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: 100
  },
  description: { 
    type: String, 
    required: true,
    minlength: 30,
    maxlength: 2000 
  },
  category: {
    type: String,
    required: true,
    enum: ['restaurant', 'hotel', 'landmark', 'event', 'museum', 'park']
  },
  city: { 
    type: Schema.Types.ObjectId, 
    ref: 'City', 
    required: true 
  },
  location: {
    type: { 
      type: String, 
      default: 'Point',
      enum: ['Point']
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (coords) => coords.length === 2 && 
                 coords[0] >= -180 && coords[0] <= 180 &&
                 coords[1] >= -90 && coords[1] <= 90,
        message: 'Invalid coordinates'
      }
    }
  },
  website: { // Added website field
    type: String,
    trim: true,
    match: /^(http|https):\/\/[^ "]+$/ // Basic URL validation
  },
  images: [{
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    caption: { type: String }
  }],
// reviews: [{
//   user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
//   comment: { type: String, required: true, maxlength: 1000 },
//   rating: { 
//     type: Number, 
//     required: true, 
//     min: 1, 
//     max: 5 
//   },
//   likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
//   createdAt: { type: Date, default: Date.now }
// }],

  reviews: [{
    type: Schema.Types.ObjectId,
    ref: 'Review'
  }],
  addedBy: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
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

AttractionSchema.index({ location: '2dsphere' });

AttractionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

AttractionSchema.methods.updateRating = async function() {
  const stats = await this.model('Review').aggregate([
    { $match: { attraction: this._id } },
    {
      $group: {
        _id: '$attraction',
        averageRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    this.averageRating = stats[0].averageRating;
    this.reviewCount = stats[0].reviewCount;
  } else {
    this.averageRating = 0;
    this.reviewCount = 0;
  }

  await this.save()
}

module.exports = mongoose.model('Attraction', AttractionSchema);