import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { isAllowedHref, isStaticGitHubPages } from '../lib/uploadHelper';

export default function ContactView({ profile, onWhatsAppClick, onToast }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: 'idle', text: '' });
  const [copied, setCopied] = useState(false);

  const waHref = `https://wa.me/${(profile.whatsapp || '919258976920').replace(/[^\d]/g, '')}`;
  const phoneHref = `tel:${(profile.phone || '').replace(/[^\d+]/g, '')}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = profile.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    onToast?.('Email copied to clipboard');
    window.setTimeout(() => setCopied(false), 2000);
  };

  const openMailDraft = () => {
    const body = `Hi ${profile.name},\n\n${form.message}\n\n— ${form.name} (${form.email})`;
    const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isStaticGitHubPages()) {
      openMailDraft();
      setStatus({
        type: 'success',
        text: 'Opening your email app with your message prefilled — you can also reach me on WhatsApp!',
      });
      return;
    }
    setStatus({ type: 'loading', text: '' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.status === 404 || res.status === 405) {
        openMailDraft();
        setStatus({
          type: 'success',
          text: 'Opening your email app with your message prefilled — you can also reach me on WhatsApp!',
        });
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ type: 'error', text: data.error || 'Could not send message. Please try WhatsApp or email.' });
        return;
      }
      setForm({ name: '', email: '', subject: '', message: '' });
      setStatus({ type: 'success', text: 'Message sent! Thanks for reaching out — I will reply soon.' });
    } catch {
      setStatus({ type: 'error', text: 'Network error. Please try email or WhatsApp.' });
    }
  };

  return (
    <div className="stack-lg">
      <div className="page-intro">
        <p className="section-eyebrow">Get In Touch</p>
        <h1 className="page-title">Say Hello</h1>
        <p className="page-sub">
          Open to connecting with fellow students, developers, study groups, and internship mentors.
        </p>
      </div>

      <div className="quick-contact-grid">
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="quick-card"
          onClick={onWhatsAppClick}
        >
          <span className="quick-icon quick-icon--green">
            <MessageCircle size={20} />
          </span>
          <div>
            <p style={{ fontWeight: 800, color: 'var(--navy)' }}>WhatsApp</p>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Quick chat</p>
          </div>
        </a>

        <a href={phoneHref} className="quick-card">
          <span className="quick-icon quick-icon--teal">
            <Phone size={20} />
          </span>
          <div>
            <p style={{ fontWeight: 800, color: 'var(--navy)' }}>Call</p>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{profile.phone}</p>
          </div>
        </a>

        <button type="button" className="quick-card" style={{ textAlign: 'left' }} onClick={handleCopyEmail}>
          <span className="quick-icon quick-icon--navy">
            {copied ? <Check size={20} /> : <Mail size={20} />}
          </span>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontWeight: 800, color: 'var(--navy)' }}>
              {copied ? 'Copied!' : 'Email'}
            </p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {profile.email}
            </p>
          </div>
        </button>
      </div>

      <div className="contact-layout">
        <form className="card card-pad stack-md" id="contact-form" onSubmit={handleSubmit}>
          <div>
            <h2 className="section-h2">Send a Message</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Your message goes directly to my inbox.
            </p>
          </div>

          <div className="admin-grid-2">
            <label className="field">
              <span className="field-label">Your Name</span>
              <input
                type="text"
                required
                maxLength={100}
                className="input"
                placeholder="e.g. Rohan Verma"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </label>

            <label className="field">
              <span className="field-label">Email Address</span>
              <input
                type="email"
                required
                maxLength={254}
                className="input"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </label>
          </div>

          <label className="field">
            <span className="field-label">Subject</span>
            <input
              type="text"
              required
              maxLength={160}
              className="input"
              placeholder="Project feedback, collab, or just saying hi"
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
            />
          </label>

          <label className="field">
            <span className="field-label">Message</span>
            <textarea
              required
              maxLength={3000}
              className="textarea"
              placeholder="Write your message here..."
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            />
          </label>

          {status.type === 'success' && (
            <div className="alert alert--success" role="status">
              <CheckCircle2 size={16} /> {status.text}
            </div>
          )}
          {status.type === 'error' && (
            <div className="alert alert--error" role="alert">
              {status.text}
            </div>
          )}

          <button
            type="submit"
            id="contact-submit-btn"
            className="btn btn-teal"
            disabled={status.type === 'loading'}
          >
            <Send size={16} /> {status.type === 'loading' ? 'Sending...' : 'Send Message'}
          </button>
        </form>

        <div className="card card-pad stack-md">
          <div>
            <h2 className="section-h2">Profiles &amp; Links</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Based in {profile.location}
            </p>
          </div>

          <div className="stack-md" style={{ gap: '0.6rem' }}>
            {(profile.socials || []).map((social) => (
              <a
                key={social.id || social.label}
                href={isAllowedHref(social.href) ? social.href : '#'}
                target="_blank"
                rel="noreferrer"
                className="admin-item-row"
                style={{ background: 'var(--surface)' }}
              >
                <div>
                  <p style={{ fontWeight: 700, color: 'var(--navy)' }}>{social.label}</p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {social.handle}
                  </p>
                </div>
                <ExternalLink size={16} color="var(--teal)" />
              </a>
            ))}
          </div>

          <button type="button" className="btn btn-outline btn-sm" onClick={handleCopyEmail}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied email' : 'Copy email address'}
          </button>
        </div>
      </div>
    </div>
  );
}
