const mongoose = require('mongoose');

const santaSchema = new mongoose.Schema({
  santaName: { type: String, required: true, trim: true },
  collegeName: { type: String, required: true, trim: true },

  phone_number: { type: String, required: true, trim: true }, 
  instagram_id: { type: String, trim: true },

  santaPic: { type: String, required: true }, // Cloudinary URL

  santaPicId: { 
    type: String, 
    required: false   
  },

  overlayImg: { 
    type: String, 
    default: 'https://images.unsplash.com/photo-1543589077-47d81606c1bf?q=80&w=600' 
  },

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Santa', santaSchema);
