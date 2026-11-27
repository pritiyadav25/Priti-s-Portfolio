const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 120 },
  email: { type: String, required: true, maxlength: 200 },
  message: { type: String, required: true, maxlength: 5000 },
  subject: { type: String, maxlength: 300 },
  inquiryType: { type: String, maxlength: 60 },
  company: { type: String, maxlength: 160 },
  role: { type: String, maxlength: 160 },
  channel: { type: String, maxlength: 30, default: 'form' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Contact', contactSchema);
