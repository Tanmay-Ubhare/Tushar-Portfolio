import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CAMPUS_VLAN_PLAN, EXPERIENCES, RESUMES } from '../data/portfolioData';

interface ExperienceSectionProps {
  track: 'ai' | 'network';
  onChangeTrack: (track: 'ai' | 'network') => void;
}

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({
  track,
  onChangeTrack,
}) => {
  const activeExp = EXPERIENCES.find((item) => item.track === track) ?? EXPERIENCES[0];
  const resumeLink = RESUMES.find((r) => r.id === track) ?? RESUMES[0];

  return (
    <section id="experience" className="section-band" aria-label="Experience">
      <div className="section-header interactive-surface">
        <div>
          <span className="index-label">02 / Experience</span>
          <h2 className="section-title">Selected Roles</h2>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 20 }}>
          <div className="tab-row" role="tablist" aria-label="Experience tracks">
            <button
              type="button"
              role="tab"
              aria-selected={track === 'ai'}
              className={`tab-link ${track === 'ai' ? 'active' : ''}`}
              onClick={() => onChangeTrack('ai')}
            >
              AI &amp; Full-Stack
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={track === 'network'}
              className={`tab-link ${track === 'network' ? 'active' : ''}`}
              onClick={() => onChangeTrack('network')}
            >
              Networking &amp; Infra
            </button>
          </div>

          <a
            href={resumeLink.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-link"
          >
            <span>{resumeLink.label}</span>
            <ArrowUpRight size={13} />
          </a>
        </div>
      </div>

      <div className="editorial-sheet interactive-surface">
        <div className="editorial-split">
          <div className="editorial-col-main">
            <div className="exp-meta-top">
              <span>{activeExp.organization} · {activeExp.location}</span>
              <span>{activeExp.period}</span>
            </div>
            <h3 className="exp-role">{activeExp.role}</h3>

            <ul className="exp-list">
              {activeExp.highlights.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>

            <div className="mono-stack-line">
              {activeExp.stack.join('  ·  ')}
            </div>
          </div>

          <div className="editorial-col-side">
            <div className="side-heading">
              {track === 'ai' ? 'Visual Staging Pipeline' : 'Proposed 3-Tier VLAN Plan'}
            </div>

            {track === 'ai' ? (
              <div>
                <div className="hairline-row">
                  <div className="spec-label">01 · Geometry</div>
                  <div className="spec-title">Vanishing-Point &amp; Homography</div>
                  <div className="hairline-sub">
                    Computes floor-plane perspective transforms via OpenCV for true-to-scale asset projection.
                  </div>
                </div>
                <div className="hairline-row">
                  <div className="spec-label">02 · Occlusion</div>
                  <div className="spec-title">Masking &amp; Inpainting</div>
                  <div className="hairline-sub">
                    Preserves foreground furniture geometry, ambient lighting, and floor contact shadows.
                  </div>
                </div>
                <pre className="cli-box" style={{ marginTop: 18, marginBottom: 0 }}>
                  {`cv2.findHomography(src_pts, dst_pts, cv2.RANSAC)\n-> gemini_vision.harmonize_lighting(scene, mask)`}
                </pre>
              </div>
            ) : (
              <div>
                <p className="hairline-sub" style={{ marginTop: 0, marginBottom: 14 }}>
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
          </div>
        </div>
      </div>
    </section>
  );
};
