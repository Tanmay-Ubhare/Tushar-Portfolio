import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

export const ContactSection: React.FC = () => {
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'fallback'>('idle');

  const handleCopy = async (text: string, key: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const openMailFallback = () => {
    const subject = encodeURIComponent(`Portfolio Inquiry from ${senderName.trim() || 'Visitor'}`);
    const body = encodeURIComponent(
      `From: ${senderName.trim()} (${senderEmail.trim()})\n\n${message.trim()}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !message.trim()) return;

    setStatus('sending');
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${PROFILE.email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: senderName.trim(),
          email: senderEmail.trim(),
          message: message.trim(),
          _subject: `Portfolio Inquiry from ${senderName.trim()}`,
        }),
      });
      if (!res.ok) throw new Error('Delivery failed');
      setStatus('sent');
      setSenderName('');
      setSenderEmail('');
      setMessage('');
    } catch {
      setStatus('fallback');
      openMailFallback();
    }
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

          <form className="editorial-col-side contact-form" onSubmit={(e) => void handleSubmit(e)}>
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

            <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <button
                type="submit"
                className="editorial-btn"
                disabled={status === 'sending'}
                style={{ width: 'auto', padding: '11px 24px' }}
              >
                <span>
                  {status === 'sending'
                    ? 'Sending...'
                    : status === 'sent'
                    ? 'Message Sent'
                    : 'Send Message'}
                </span>
                {status === 'sent' ? <Check size={14} /> : <ArrowUpRight size={14} />}
              </button>

              {status === 'sent' && (
                <span className="hairline-sub" style={{ marginTop: 0, color: 'var(--gold)' }}>
                  Delivered to {PROFILE.email}
                </span>
              )}
              {status === 'fallback' && (
                <button
                  type="button"
                  onClick={openMailFallback}
                  className="inline-link"
                  style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer' }}
                >
                  Open Email App →
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
