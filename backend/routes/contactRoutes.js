const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');
const Contact = require('../models/contact');

const createTransporter = () => {
  const user = process.env.EMAIL_USER || process.env.GMAIL_USER;
  const pass = process.env.EMAIL_PASS || process.env.GMAIL_PASS || process.env.EMAIL_PASSWORD;
  if (user && pass) {
    return nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
  }
  return null;
};

// Escape user input before putting it into HTML email
const esc = (v = '') =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Strip CR/LF so input can't inject extra mail headers
const oneLine = (v = '') => String(v).replace(/[\r\n]+/g, ' ').trim();

const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

// Very small in-memory rate limit: 5 submissions per IP per 10 minutes
const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_HITS;
}

// POST /api/contact
router.post('/', async (req, res) => {
  if (rateLimited(req.ip)) {
    return res.status(429).json({ success: false, error: 'Too many messages. Please try again later or email directly.' });
  }

  const body = req.body || {};
  const name = oneLine(clip(body.name, 120));
  const email = oneLine(clip(body.email, 200));
  const message = clip(body.message, 5000);
  const subject = oneLine(clip(body.subject, 300));
  const inquiryType = oneLine(clip(body.inquiryType, 60));
  const company = oneLine(clip(body.company, 160));
  const role = oneLine(clip(body.role, 160));
  const channel = oneLine(clip(body.channel, 30)) || 'form';

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'Name, email, and message are required' });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ success: false, error: 'Please provide a valid email address' });
  }

  const recipientEmail = process.env.RECIPIENT_EMAIL || 'pritiyadavit25@gmail.com';
  console.log(`Contact submission received (${inquiryType || 'general'}, via ${channel})`);

  // 1. Email notification (if SMTP configured)
  let emailSent = false;
  const transporter = createTransporter();
  if (transporter) {
    try {
      const row = (label, value) => (value ? `<p><strong>${label}:</strong> ${esc(value)}</p>` : '');
      await transporter.sendMail({
        from: `"${name.replace(/"/g, '')} (Portfolio)" <${process.env.EMAIL_USER || process.env.GMAIL_USER}>`,
        replyTo: email,
        to: recipientEmail,
        subject: `[Portfolio] ${subject || inquiryType || 'New message'} — ${name}`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; color: #1e293b; max-width: 600px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #0284c7; margin-top: 0;">New ${esc(inquiryType || 'portfolio')} inquiry</h2>
            ${row('Name', name)}
            <p><strong>Email:</strong> <a href="mailto:${esc(email)}">${esc(email)}</a></p>
            ${row('Company', company)}
            ${row('Role', role)}
            ${row('Channel', channel)}
            <div style="margin-top: 20px; padding: 15px; background: #f8fafc; border-left: 4px solid #0284c7; border-radius: 4px;">
              <p style="margin: 0; white-space: pre-wrap; line-height: 1.6;">${esc(message)}</p>
            </div>
            <p style="margin-top: 25px; font-size: 12px; color: #64748b;">Received ${new Date().toLocaleString()}</p>
          </div>
        `,
      });
      emailSent = true;
    } catch (mailErr) {
      console.error('Email send failed:', mailErr.message);
    }
  }

  // 2. Save to MongoDB (if connected)
  let saved = false;
  if (mongoose.connection.readyState === 1) {
    try {
      await new Contact({ name, email, message, subject, inquiryType, company, role, channel }).save();
      saved = true;
    } catch (dbErr) {
      console.error('MongoDB save failed:', dbErr.message);
    }
  }

  // If the message reached neither inbox nor database, say so — the frontend
  // then falls back to opening the visitor's email client so nothing is lost.
  if (!emailSent && !saved) {
    return res.status(503).json({ success: false, error: 'Message could not be delivered right now.' });
  }

  return res.status(201).json({
    success: true,
    message: "Thanks! Your message was sent — I'll be in touch soon.",
    emailSent,
  });
});

module.exports = router;
