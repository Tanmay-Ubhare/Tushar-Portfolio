import React, { useState } from 'react';
import { Check, Copy, GraduationCap, Linkedin, Mail, MapPin, Phone, Send } from 'lucide-react';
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
          <div className="section-kicker">06 · CONTACT &amp; EDUCATION</div>
          <h2 className="section-title">Connect Across the Lake</h2>
        </div>
        <p className="section-lead">
          Open to AI/Backend Engineering, Full-Stack Development, and Network Infrastructure roles across Mumbai, Navi Mumbai, and remote teams.
        </p>
      </div>

      <div className="contact-grid interactive-surface">
        {/* Education & Direct Coordinates */}
        <div className="glass-card" style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              color: 'var(--gold)',
              letterSpacing: '0.08em',
            }}
          >
            <GraduationCap size={15} />
            <span>ACADEMIC FOUNDATION</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {EDUCATION.map((edu) => (
              <div key={edu.institution} className={`edu-item ${edu.primary ? 'primary' : ''}`}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: 10,
                  }}
                >
                  <strong style={{ fontSize: '0.96rem', color: 'var(--text-primary)' }}>
                    {edu.institution}
                  </strong>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.74rem',
                      color: 'var(--gold)',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {edu.score}
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: 4,
                    fontSize: '0.81rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span>{edu.degree}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.73rem' }}>
                    {edu.period}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              paddingTop: 12,
              borderTop: '1px solid var(--divider)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                type="button"
                className="filter-pill"
                onClick={() => void handleCopy(PROFILE.email, 'email')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
              >
                <Mail size={14} />
                <span>{PROFILE.email}</span>
                {copied === 'email' ? <Check size={13} color="var(--gold)" /> : <Copy size={13} />}
              </button>

              <button
                type="button"
                className="filter-pill"
                onClick={() => void handleCopy(PROFILE.phone, 'phone')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
              >
                <Phone size={14} />
                <span>{PROFILE.phone}</span>
                {copied === 'phone' ? <Check size={13} color="var(--gold)" /> : <Copy size={13} />}
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={14} color="var(--gold)" />
                {PROFILE.fullLocation}
              </span>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: 'var(--gold)',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.76rem',
                }}
              >
                <Linkedin size={14} />
                <span>{PROFILE.linkedinLabel}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Minimalist Glass Inquiry Form */}
        <form
          className="glass-card"
          onSubmit={handleSubmit}
          style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <h3
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.65rem',
              fontWeight: 600,
              margin: '0 0 4px',
            }}
          >
            Send an Inquiry
          </h3>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <span>Your Name</span>
            <input
              type="text"
              required
              className="glass-input"
              placeholder="e.g., Engineering Lead / Recruiter"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <span>Email Address</span>
            <input
              type="email"
              required
              className="glass-input"
              placeholder="you@company.com"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <span>Message</span>
            <textarea
              required
              rows={4}
              className="glass-textarea"
              placeholder="Tell Tushar about your role, project architecture, or infrastructure challenge..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 12, marginTop: 4 }}>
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
