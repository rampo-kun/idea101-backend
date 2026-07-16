const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  role: {
    type: String,
    enum: ['company', 'influencer'],
    required: true
  },
  
  // ==========================================
  // INFLUENCER-SPECIFIC FIELDS
  // ==========================================
  
  // Categorizing into groups like memes, gaming, etc.
  categories: [{
    type: String, 
    trim: true
  }],
  
  // Profile socials and other stuff
  socials: {
    youtube: { type: String, default: '' },
    instagram: { type: String, default: '' },
    twitter: { type: String, default: '' },
    twitch: { type: String, default: '' }
  },
  
  // Ranking of influencers based on their ratings
  rating: {
    averageScore: { type: Number, default: 0 }, 
    totalReviews: { type: Number, default: 0 }
  },

  // ==========================================
  // COMPANY-SPECIFIC FIELDS
  // ==========================================
  
  companyName: { 
    type: String 
  },
  companyDescription: { 
    type: String 
  }

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);