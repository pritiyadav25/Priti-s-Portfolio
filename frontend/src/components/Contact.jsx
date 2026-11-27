import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FaWhatsapp, FaEnvelope, FaLinkedin, FaFileDownload, FaPaperPlane, FaCopy, FaCheck,
} from 'react-icons/fa';
import { profile, whatsappLink } from '../data/profile';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const inquiryTypes = ['Full-time role', 'Internship', 'Freelance project', 'Other'];

const emptyForm = {
  inquiryType: inquiryTypes[0],
  name: '',
  email: '',
  company: '',
  role: '',
  message: '',
};

const DRAFT_KEY = 'contactDraft:v2';

function readDraft() {
  try {
    const saved = localStorage.getItem(DRAFT_KEY);
    return saved ? { ...emptyForm, ...JSON.parse(saved) } : emptyForm;
  } catch {
    return emptyForm;
  }
}

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Please enter your name';
  if (!form.email.trim()) errors.email = 'Please enter your email';
  else if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Please enter a valid email address';
  if (form.message.trim().length < 10) errors.message = 'Please add a few details (at least 10 characters)';
  return errors;
}

function buildSubject(f) {
  const what = f.role.trim() ? `${f.inquiryType}: ${f.role.trim()}` : f.inquiryType;
  return f.company.trim() ? `${what} at ${f.company.trim()}` : what;
}

function buildPlainText(f) {
  return [
    `Inquiry: ${f.inquiryType}`,
    `Name: ${f.name.trim()}`,
    `Email: ${f.email.trim()}`,
    f.company.trim() && `Company: ${f.company.trim()}`,
    f.role.trim() && `Role: ${f.role.trim()}`,
    '',
    f.message.trim(),
  ]
    .filter((line) => line !== false && line !== '')
    .join('\n');
}

export default function Contact() {
  const [form, setForm] = useState(readDraft);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      /* storage unavailable — drafts just won't persist */
    }
  }, [form]);

  const update = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const reset = () => {
    setForm(emptyForm);
    setErrors({});
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
  };

  const checkValid = () => {
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error('Please fill in the highlighted fields.');
      return false;
    }
    return true;
  };

  const openMailFallback = () => {
    const url = `mailto:${profile.email}?subject=${encodeURIComponent(buildSubject(form))}&body=${encodeURIComponent(buildPlainText(form))}`;
    window.location.href = url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!checkValid()) return;

    setIsLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/contact`, { ...form, subject: buildSubject(form) }, { timeout: 12000 });
      toast.success(res.data?.message || "Thanks! Your message was sent — I'll be in touch soon.");
      reset();
    } catch {
      // Never lose a recruiter's message: fall back to their own email client, pre-filled.
      toast("Couldn't reach the server — opening your email app with the message ready to send.", { icon: '✉️' });
      openMailFallback();
    } finally {
      setIsLoading(false);
    }
  };

  const handleWhatsApp = () => {
    if (!checkValid()) return;
    const text = `Hi Priti, I found your portfolio.\n\n${buildPlainText(form)}`;
    window.open(whatsappLink(text), '_blank', 'noopener,noreferrer');
    // Best-effort copy in the backend inbox too
    axios.post(`${API_URL}/api/contact`, { ...form, subject: buildSubject(form), channel: 'whatsapp' }).catch(() => {});
    toast.success('Opening WhatsApp with your message');
    reset();
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      toast.success('Email copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(`Copy failed — email is ${profile.email}`);
    }
  };

  const field = (name, label, { optional, type = 'text', placeholder, autoComplete } = {}) => (
    <div>
      <label htmlFor={`c-${name}`} className="form-label">
        {label} {optional && <span className="optional">(optional)</span>}
      </label>
      <input
        id={`c-${name}`}
        type={type}
        name={name}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={form[name]}
        onChange={(e) => update(name, e.target.value)}
        className={`form-field${errors[name] ? ' has-error' : ''}`}
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `c-${name}-err` : undefined}
      />
      {errors[name] && <span id={`c-${name}-err`} className="form-error">{errors[name]}</span>}
    </div>
  );

  return (
    <section id="contact" style={{ padding: '4rem 1rem' }}>
      <div className="container" style={{ maxWidth: '760px', margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: '1.8rem' }}
        >
          {profile.openToWork && (
            <span className="open-badge" style={{ marginBottom: '0.8rem' }}>
              <span className="open-dot" /> {profile.availability}
            </span>
          )}
          <h2 className="section-title" style={{ marginBottom: '0.6rem' }}>
            HIRING? <span className="gradient-text">LET'S TALK</span>
          </h2>
          <p className="section-subtitle" style={{ maxWidth: '560px', margin: '0 auto', fontSize: '0.95rem' }}>
            Recruiters and hiring managers: share the role below, or reach me directly through any channel.
            I'll get back to you quickly.
          </p>

          {/* Direct channels */}
          <div className="contact-channels">
            <button type="button" onClick={copyEmail} className="btn-outline">
              {copied ? <FaCheck style={{ color: '#10b981' }} /> : <FaCopy style={{ color: 'var(--accent)' }} />}
              {copied ? 'Copied!' : 'Copy email'}
            </button>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn-outline">
              <FaLinkedin style={{ color: '#0a66c2' }} /> LinkedIn
            </a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn-outline">
              <FaWhatsapp style={{ color: '#25D366' }} /> WhatsApp
            </a>
            <a href={profile.resumeUrl} download={profile.resumeFileName} className="btn-outline">
              <FaFileDownload style={{ color: 'var(--accent)' }} /> Resume
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card"
          style={{ padding: 'clamp(1.4rem, 3.5vw, 2.2rem)', borderRadius: '24px' }}
        >
          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Inquiry type chips */}
            <fieldset style={{ border: 'none' }}>
              <legend className="form-label">What's this about?</legend>
              <div className="inquiry-chips" role="radiogroup">
                {inquiryTypes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={form.inquiryType === t}
                    onClick={() => update('inquiryType', t)}
                    className={`inquiry-chip${form.inquiryType === t ? ' active' : ''}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="form-grid">
              {field('name', 'Your name', { placeholder: 'Jane Doe', autoComplete: 'name' })}
              {field('email', 'Work email', { type: 'email', placeholder: 'jane@company.com', autoComplete: 'email' })}
              {field('company', 'Company', { optional: true, placeholder: 'Acme Corp', autoComplete: 'organization' })}
              {field('role', 'Role / position', { optional: true, placeholder: 'Frontend Developer' })}
            </div>

            <div>
              <label htmlFor="c-message" className="form-label">Message</label>
              <textarea
                id="c-message"
                name="message"
                rows={5}
                placeholder="A few lines about the role, team, location and next steps…"
                value={form.message}
                onChange={(e) => update('message', e.target.value)}
                className={`form-field${errors.message ? ' has-error' : ''}`}
                style={{ resize: 'vertical' }}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? 'c-message-err' : undefined}
              />
              {errors.message && <span id="c-message-err" className="form-error">{errors.message}</span>}
            </div>

            <div className="contact-actions">
              <button type="submit" disabled={isLoading} className="btn-accent" style={{ opacity: isLoading ? 0.7 : 1 }}>
                <FaPaperPlane /> {isLoading ? 'Sending…' : 'Send message'}
              </button>
              <button type="button" onClick={handleWhatsApp} disabled={isLoading} className="btn-outline">
                <FaWhatsapp style={{ color: '#25D366' }} /> Send via WhatsApp
              </button>
            </div>

            <p style={{ fontSize: '0.78rem', color: 'var(--text-subtle)', textAlign: 'center' }}>
              Prefer email? Write to{' '}
              <a href={`mailto:${profile.email}`} style={{ color: 'var(--accent)' }}>
                <FaEnvelope style={{ verticalAlign: '-2px', marginRight: '0.2rem' }} />
                {profile.email}
              </a>
            </p>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
