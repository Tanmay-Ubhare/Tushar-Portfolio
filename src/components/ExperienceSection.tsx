import React, { useState } from 'react';
import { Cpu, Network, Terminal } from 'lucide-react';
import { CAMPUS_VLAN_PLAN, EXPERIENCES } from '../data/portfolioData';

export const ExperienceSection: React.FC = () => {
  const [track, setTrack] = useState<'ai' | 'network'>('ai');
  const activeExp = EXPERIENCES.find((item) => item.track === track) ?? EXPERIENCES[0];

  return (
    <section id="experience" className="section-band" aria-label="Experience">
      <div className="section-header interactive-surface">
        <div>
          <div className="section-kicker">03 · EXPERIENCE</div>
          <h2 className="section-title">Dual-Track Field Experience</h2>
        </div>

        <div className="glass-pill track-switcher" role="tablist" aria-label="Experience tracks">
          <button
            type="button"
            role="tab"
            aria-selected={track === 'ai'}
            className={`track-btn ${track === 'ai' ? 'active' : ''}`}
            onClick={() => setTrack('ai')}
          >
            <Cpu size={15} />
            <span>AI &amp; Full-Stack</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={track === 'network'}
            className={`track-btn ${track === 'network' ? 'active' : ''}`}
            onClick={() => setTrack('network')}
          >
            <Network size={15} />
            <span>Networking &amp; Infra</span>
          </button>
        </div>
      </div>

      <div className="experience-grid interactive-surface">
        <article className="glass-card exp-card">
          <div className="exp-header">
            <div>
              <div className="section-kicker" style={{ marginBottom: 4 }}>
                {activeExp.badge}
              </div>
              <h3 className="exp-role">{activeExp.role}</h3>
              <div className="exp-org">
                {activeExp.organization} · {activeExp.location}
              </div>
            </div>
            <div className="exp-meta">
              <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                {activeExp.period}
              </div>
              <div style={{ marginTop: 4 }}>{activeExp.telemetryCode}</div>
            </div>
          </div>

          <ul className="exp-list">
            {activeExp.highlights.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>

          <div className="chip-row">
            {activeExp.stack.map((tech) => (
              <span key={tech} className="chip">
                {tech}
              </span>
            ))}
          </div>
        </article>

        {/* Contextual Side Panel */}
        <aside className="glass-card vlan-panel">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              color: 'var(--gold)',
              letterSpacing: '0.08em',
              marginBottom: 8,
            }}
          >
            <Terminal size={14} />
            <span>
              {track === 'ai'
                ? 'VISUAL STAGING PIPELINE'
                : '3-TIER CAMPUS VLAN MATRIX'}
            </span>
          </div>

          {track === 'ai' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p
                style={{
                  fontSize: '0.84rem',
                  lineHeight: 1.55,
                  color: 'var(--text-secondary)',
                  margin: 0,
                }}
              >
                Perspective-accurate room staging pipeline built at RLFB Pvt. Ltd.
                combining classical geometry with generative vision:
              </p>
              <div className="arch-node">
                <div className="metric-label">STAGE 01 · GEOMETRY</div>
                <div className="metric-value">Vanishing-Point &amp; Homography Matrix</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  Computes floor-plane perspective transforms via OpenCV for true-to-scale asset placement.
                </div>
              </div>
              <div className="arch-node">
                <div className="metric-label">STAGE 02 · OCCLUSION</div>
                <div className="metric-value">Foreground Masking &amp; Inpainting</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  Preserves existing furniture silhouettes, ambient lighting, and floor contact shadows.
                </div>
              </div>
              <div className="cli-box">
                {`cv2.findHomography(src_pts, dst_pts, cv2.RANSAC)\n-> gemini_vision.harmonize_lighting(scene, mask)\n-> photorealistic composite exported`}
              </div>
            </div>
          ) : (
            <div>
              <p
                style={{
                  fontSize: '0.83rem',
                  lineHeight: 1.52,
                  color: 'var(--text-secondary)',
                  margin: '0 0 10px',
                }}
              >
                Proposed Core / Distribution / Access segmentation plan validated in Cisco Packet Tracer:
              </p>
              <table className="vlan-table">
                <thead>
                  <tr>
                    <th>VLAN</th>
                    <th>Segment</th>
                    <th>IPv4 Subnet</th>
                    <th>ACL / Scope</th>
                  </tr>
                </thead>
                <tbody>
                  {CAMPUS_VLAN_PLAN.map((row) => (
                    <tr key={row.vlanId}>
                      <td className="vlan-id">{row.vlanId}</td>
                      <td>{row.name}</td>
                      <td>{row.subnet}</td>
                      <td>{row.policy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
};
