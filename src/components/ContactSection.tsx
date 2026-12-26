import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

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
    <section id="contact" className="section-band" aria-label="Contact">
      <div className="editorial-sheet interactive-surface">
        <div className="editorial-split">
          <div className="editorial-col-main" style={{ justifyContent: 'space-between' }}>
            <div>
              <span className="index-label">05 / Contact</span>
              <h2 className="section-title" style={{ marginTop: 6, marginBottom: 14 }}>
                Let&apos;s Build Together.
              </h2>
              <p className="section-lead" style={{ maxWidth: 400 }}>
                Available for AI Engineering, Backend/Full-Stack Development, and Network Infrastructure roles across Mumbai, Navi Mumbai, and remote teams.
              </p>
            </div>

            <div className="contact-direct-list">
              <div className="hairline-row">
                <div className="spec-label">Email</div>
                <button
                  type="button"
                  className="contact-copy-btn"
                  onClick={() => void handleCopy(PROFILE.email, 'email')}
                >
                  <span>{PROFILE.email}</span>
                  {copied === 'email' ? <Check size={13} /> : <Copy size={13} />}
                </button>
              </div>
              <div className="hairline-row">
                <div className="spec-label">Phone</div>
                <button
                  type="button"
                  className="contact-copy-btn"
                  onClick={() => void handleCopy(PROFILE.phone, 'phone')}
                >
                  <span>{PROFILE.phone}</span>
                  {copied === 'phone' ? <Check size={13} /> : <Copy size={13} />}
                </button>
              </div>
              <div className="hairline-row">
                <div className="spec-label">LinkedIn · Location</div>
                <div className="contact-meta-row" style={{ marginTop: 4 }}>
                  <span>{PROFILE.fullLocation}</span>
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-link"
                  >
                    <span>{PROFILE.linkedinLabel}</span>
                    <ArrowUpRight size={13} />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <form className="editorial-col-side contact-form" onSubmit={handleSubmit}>
            <div className="side-heading">Send a Note</div>

            <label className="field-label">
              <span>Name</span>
              <input
                type="text"
                required
                className="line-input"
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
                className="line-input"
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
                className="line-textarea"
                placeholder="Role, architecture, or inquiry..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>

            <div style={{ marginTop: 8 }}>
              <button type="submit" className="editorial-btn" style={{ width: 'auto', padding: '11px 24px' }}>
                <span>{sent ? 'Mail Client Opened' : 'Send Message'}</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
