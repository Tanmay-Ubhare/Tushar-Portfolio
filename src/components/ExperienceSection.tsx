import React, { useState } from 'react';
import { CAMPUS_VLAN_PLAN, EXPERIENCES } from '../data/portfolioData';

export const ExperienceSection: React.FC = () => {
  const [track, setTrack] = useState<'ai' | 'network'>('ai');
  const activeExp = EXPERIENCES.find((item) => item.track === track) ?? EXPERIENCES[0];

  return (
    <section id="experience" className="section-band" aria-label="Experience">
      <div className="section-header interactive-surface">
        <div>
          <div className="section-kicker">03 · Experience</div>
          <h2 className="section-title">Field Logs</h2>
        </div>

        <div className="glass-pill track-switcher" role="tablist" aria-label="Experience tracks">
          <button
            type="button"
            role="tab"
            aria-selected={track === 'ai'}
            className={`track-btn ${track === 'ai' ? 'active' : ''}`}
            onClick={() => setTrack('ai')}
          >
            AI &amp; Full-Stack
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={track === 'network'}
            className={`track-btn ${track === 'network' ? 'active' : ''}`}
            onClick={() => setTrack('network')}
          >
            Networking &amp; Infra
          </button>
        </div>
      </div>

      <div className="experience-grid interactive-surface">
        <article className="glass-card exp-card">
          <div className="exp-header">
            <div>
              <h3 className="exp-role">{activeExp.role}</h3>
              <div className="exp-org">
                {activeExp.organization} · {activeExp.location}
              </div>
            </div>
            <div className="exp-meta">
              <div style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                {activeExp.period}
              </div>
              <div style={{ marginTop: 3 }}>{activeExp.telemetryCode}</div>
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

        <aside className="glass-card vlan-panel">
          <div className="section-kicker" style={{ marginBottom: 10 }}>
            {track === 'ai' ? 'Visual Staging Pipeline' : 'Proposed 3-Tier VLAN Matrix'}
          </div>

          {track === 'ai' ? (
            <div>
              <p className="panel-intro">
                Perspective-accurate room staging pipeline built at RLFB Pvt. Ltd.:
              </p>
              <div className="hairline-row">
                <div className="metric-label">01 · Geometry</div>
                <div className="metric-value">Vanishing-Point &amp; Homography</div>
                <div className="hairline-sub">
                  Computes floor-plane perspective transforms via OpenCV for true-to-scale asset placement.
                </div>
              </div>
              <div className="hairline-row">
                <div className="metric-label">02 · Occlusion</div>
                <div className="metric-value">Masking &amp; Inpainting</div>
                <div className="hairline-sub">
                  Preserves foreground furniture geometry, ambient lighting, and floor contact shadows.
                </div>
              </div>
              <pre className="cli-box" style={{ marginTop: 14, marginBottom: 0 }}>
                {`cv2.findHomography(src_pts, dst_pts, cv2.RANSAC)\n-> gemini_vision.harmonize_lighting(scene, mask)`}
              </pre>
            </div>
          ) : (
            <div>
              <p className="panel-intro">
                Core / Distribution / Access segmentation validated in Cisco Packet Tracer:
              </p>
              <table className="vlan-table">
                <thead>
                  <tr>
                    <th>VLAN</th>
                    <th>Segment</th>
                    <th>Subnet</th>
                    <th>Policy</th>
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
