import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FaTimes, FaFileDownload, FaEnvelope, FaLinkedin, FaWhatsapp, FaPhoneAlt,
  FaCopy, FaCheck, FaCalendarAlt, FaMapMarkerAlt, FaBriefcase, FaLaptopHouse,
  FaClock, FaPaperPlane, FaGithub, FaEye,
} from 'react-icons/fa';
import profileImg from '../assets/profile.jpg';
import { profile, recruiterMailto, whatsappLink } from '../data/profile';

export default function HireMeModal({ open, onClose }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      toast.success('Email copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(`Copy failed — email is ${profile.email}`);
    }
  };

  const goToContact = () => {
    onClose();
    setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 150);
  };

  const facts = [
    { icon: <FaBriefcase />, label: 'Looking for', value: `${profile.employmentType} · ${profile.openTo[0]}` },
    { icon: <FaMapMarkerAlt />, label: 'Location', value: profile.location },
    { icon: <FaLaptopHouse />, label: 'Work mode', value: profile.workMode },
    { icon: <FaClock />, label: 'Availability', value: profile.availability },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="hire-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="hire-title"
            className="glass-stage hire-panel"
            initial={{ scale: 0.94, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 20, opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={onClose} className="glass-circle-btn hire-close" aria-label="Close">
              <FaTimes />
            </button>

            {/* Identity */}
            <div className="hire-head">
              <img src={profileImg} alt={profile.name} className="hire-avatar" />
              <div style={{ minWidth: 0 }}>
                {profile.openToWork && (
                  <span className="open-badge">
                    <span className="open-dot" /> Open to work
                  </span>
                )}
                <h3 id="hire-title" className="hire-name">{profile.name}</h3>
                <p className="hire-role">{profile.title} · {profile.current.split('@')[1]?.trim() || profile.current}</p>
              </div>
            </div>

            {/* At-a-glance facts */}
            <div className="hire-facts">
              {facts.map((f) => (
                <div key={f.label} className="hire-fact">
                  <span className="hire-fact-icon">{f.icon}</span>
                  <div style={{ minWidth: 0 }}>
                    <div className="hire-fact-label">{f.label}</div>
                    <div className="hire-fact-value">{f.value}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="hire-roles">
              <span className="hire-fact-label" style={{ marginRight: '0.3rem' }}>Roles:</span>
              {profile.openTo.map((r) => (
                <span key={r} className="badge-pill" style={{ fontSize: '0.74rem', padding: '0.2rem 0.65rem' }}>{r}</span>
              ))}
            </div>

            <div className="hire-roles">
              <span className="hire-fact-label" style={{ marginRight: '0.3rem' }}>Stack:</span>
              {profile.topSkills.map((s) => (
                <span key={s} className="badge-pill" style={{ fontSize: '0.74rem', padding: '0.2rem 0.65rem' }}>{s}</span>
              ))}
            </div>

            {/* Primary actions */}
            <div className="hire-primary">
              <a href={profile.resumeUrl} download={profile.resumeFileName} className="btn-primary">
                <FaFileDownload /> Download Resume
              </a>
              <a href={recruiterMailto()} className="btn-accent">
                <FaEnvelope /> Email Priti
              </a>
            </div>

            {/* Email row with copy */}
            <div className="hire-email-row">
              <span className="hire-email">{profile.email}</span>
              <button onClick={copyEmail} className="btn-outline hire-copy" aria-label="Copy email address">
                {copied ? <FaCheck /> : <FaCopy />} {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            {/* Secondary channels */}
            <div className="hire-channels">
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn-outline">
                <FaLinkedin style={{ color: '#0a66c2' }} /> LinkedIn
              </a>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn-outline">
                <FaWhatsapp style={{ color: '#25D366' }} /> WhatsApp
              </a>
              <a href={`tel:${profile.phone}`} className="btn-outline">
                <FaPhoneAlt style={{ color: '#10b981' }} /> Call
              </a>
              <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn-outline">
                <FaGithub /> GitHub
              </a>
            </div>

            <div className="hire-footer">
              {profile.calendly ? (
                <a href={profile.calendly} target="_blank" rel="noopener noreferrer" className="hire-link">
                  <FaCalendarAlt /> Schedule a call
                </a>
              ) : (
                <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="hire-link">
                  <FaEye /> View resume in browser
                </a>
              )}
              <button onClick={goToContact} className="hire-link">
                <FaPaperPlane /> Send a message instead
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
