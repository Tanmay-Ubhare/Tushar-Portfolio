import React, { useState } from 'react';
import { Check, Copy, Linkedin, Mail, MapPin, Phone, Send } from 'lucide-react';
import { EDUCATION, PROFILE } from '../data/portfolioData';

export const ContactSection: React.FC = () => {
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleCopy = async (text: string, key: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !message.trim()) return;
    setSent(true);
    const subject = encodeURIComponent(`Portfolio Inquiry from ${senderName.trim()}`);
    const body = encodeURIComponent(
      `From: ${senderName.trim()} (${senderEmail.trim()})\n\n${message.trim()}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  };

  return (
    <section id="contact" className="section-band" aria-label="Contact and Education">
      <div className="section-header interactive-surface">
        <div>
          <div className="section-kicker">06 · Contact &amp; Education</div>
          <h2 className="section-title">Connect</h2>
        </div>
        <p className="section-lead">
          Open to AI/Backend Engineering, Full-Stack Development, and Network Infrastructure roles.
        </p>
      </div>

      <div className="contact-grid interactive-surface">
        <div className="glass-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
          <div>
            <div className="section-kicker" style={{ marginBottom: 10 }}>
              Education
            </div>
            {EDUCATION.map((edu) => (
              <div key={edu.institution} className="hairline-row">
                <div className="edu-top">
                  <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                    {edu.institution}
                  </strong>
                  <span className="edu-score">{edu.score}</span>
                </div>
                <div className="edu-sub">
                  <span>{edu.degree}</span>
                  <span>{edu.period}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="contact-footer-links">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className="filter-pill"
                onClick={() => void handleCopy(PROFILE.email, 'email')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
              >
                <Mail size={13} />
                <span>{PROFILE.email}</span>
                {copied === 'email' ? <Check size={12} color="var(--gold)" /> : <Copy size={12} />}
              </button>

              <button
                type="button"
                className="filter-pill"
                onClick={() => void handleCopy(PROFILE.phone, 'phone')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
              >
                <Phone size={13} />
                <span>{PROFILE.phone}</span>
                {copied === 'phone' ? <Check size={12} color="var(--gold)" /> : <Copy size={12} />}
              </button>
            </div>

            <div className="contact-meta-row">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={13} />
                {PROFILE.fullLocation}
              </span>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-link"
              >
                <Linkedin size={13} />
                <span>{PROFILE.linkedinLabel}</span>
              </a>
            </div>
          </div>
        </div>

        <form
          className="glass-card"
          onSubmit={handleSubmit}
          style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <h3
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.65rem',
              fontWeight: 500,
              margin: '0 0 4px',
            }}
          >
            Send a Message
          </h3>

          <label className="field-label">
            <span>Name</span>
            <input
              type="text"
              required
              className="glass-input"
              placeholder="Your name"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
            />
          </label>

          <label className="field-label">
            <span>Email</span>
            <input
              type="email"
              required
              className="glass-input"
              placeholder="you@company.com"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
            />
          </label>

          <label className="field-label">
            <span>Message</span>
            <textarea
              required
              rows={4}
              className="glass-textarea"
              placeholder="Role, project, or inquiry..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>

          <div style={{ marginTop: 4 }}>
            <button type="submit" className="cta-primary">
              <Send size={14} />
              <span>{sent ? 'Mail Client Opened' : 'Send Message'}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
