import React from 'react';

interface HeroCarouselArtworkProps {
  nodeId: string;
}

export const HeroCarouselArtwork: React.FC<HeroCarouselArtworkProps> = ({ nodeId }) => {
  if (nodeId === 'ar-eliza') {
    return (
      <svg viewBox="0 0 480 300" className="carousel-svg" aria-hidden="true">
        <defs>
          <radialGradient id="gEliza" cx="50%" cy="48%" r="58%">
            <stop offset="0%" stopColor="#ebd094" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#263547" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0b1017" stopOpacity="0.95" />
          </radialGradient>
          <linearGradient id="beam" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ebd094" stopOpacity="0" />
            <stop offset="50%" stopColor="#fff2cf" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ebd094" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="480" height="300" fill="url(#gEliza)" />
        <path d="M0,250 L480,250 M0,210 L480,210 M60,180 L420,180 M120,150 L360,150" stroke="rgba(235,208,148,0.12)" strokeWidth="1" />
        <path d="M185,34 L295,34 L305,165 C270,180 215,180 175,165 Z" fill="rgba(241,239,233,0.11)" stroke="rgba(235,208,148,0.45)" strokeWidth="1.2" />
        <line x1="204" y1="62" x2="276" y2="62" stroke="rgba(241,239,233,0.45)" strokeWidth="2" />
        <line x1="204" y1="80" x2="262" y2="80" stroke="rgba(241,239,233,0.25)" strokeWidth="1.5" />
        <line x1="204" y1="96" x2="280" y2="96" stroke="rgba(241,239,233,0.25)" strokeWidth="1.5" />
        <line x1="204" y1="112" x2="250" y2="112" stroke="rgba(241,239,233,0.25)" strokeWidth="1.5" />
        {/* Animated Scanner Bar */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 -14; 0 8; 0 -14"
            dur="4.2s"
            repeatCount="indefinite"
          />
          <rect x="118" y="138" width="244" height="22" rx="11" fill="rgba(11,16,23,0.72)" stroke="rgba(235,208,148,0.8)" strokeWidth="1.3" />
          <rect x="128" y="147" width="224" height="3" fill="url(#beam)" />
        </g>
        <path className="svg-dash-flow" d="M185,162 C205,212 240,248 310,275 M215,162 C232,212 262,248 330,275 M245,162 C258,212 284,248 350,275 M275,162 C285,212 310,248 368,275" fill="none" stroke="rgba(235,208,148,0.48)" strokeWidth="1.2" strokeDasharray="4 6" />
        <text x="26" y="34" fill="rgba(235,208,148,0.82)" fontFamily="JetBrains Mono, monospace" fontSize="10" letterSpacing="1.5">OLLAMA · LLAMA 3 · PYDANTIC</text>
        <text x="26" y="274" fill="rgba(241,239,233,0.58)" fontFamily="JetBrains Mono, monospace" fontSize="10">SAP ERP SYNC · 0% CLOUD</text>
      </svg>
    );
  }

  if (nodeId === 'rlfb-ai') {
    return (
      <svg viewBox="0 0 480 300" className="carousel-svg" aria-hidden="true">
        <defs>
          <radialGradient id="gRlfb" cx="52%" cy="46%" r="58%">
            <stop offset="0%" stopColor="#ebd094" stopOpacity="0.28" />
            <stop offset="60%" stopColor="#1b2636" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0b1017" stopOpacity="0.96" />
          </radialGradient>
        </defs>
        <rect width="480" height="300" fill="url(#gRlfb)" />
        <line x1="240" y1="110" x2="20" y2="290" stroke="rgba(235,208,148,0.22)" strokeWidth="1" />
        <line x1="240" y1="110" x2="460" y2="290" stroke="rgba(235,208,148,0.22)" strokeWidth="1" />
        <line x1="240" y1="110" x2="110" y2="10" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
        <line x1="240" y1="110" x2="370" y2="10" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
        <rect x="135" y="72" width="210" height="120" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
        <polygon points="158,195 322,195 352,248 128,248" fill="rgba(235,208,148,0.12)" stroke="#ebd094" strokeWidth="1.4" />
        <rect x="195" y="136" width="90" height="68" rx="10" fill="rgba(16,22,30,0.82)" stroke="rgba(241,239,233,0.55)" strokeWidth="1.3" />
        <circle cx="240" cy="110" r="4" fill="#fff2cf">
          <animate attributeName="r" values="3.5;6;3.5" dur="2.8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.9;0.45;0.9" dur="2.8s" repeatCount="indefinite" />
        </circle>
        <text x="26" y="34" fill="rgba(235,208,148,0.82)" fontFamily="JetBrains Mono, monospace" fontSize="10" letterSpacing="1.5">OPENCV · GEMINI VISION · HOMOGRAPHY</text>
        <text x="26" y="274" fill="rgba(241,239,233,0.58)" fontFamily="JetBrains Mono, monospace" fontSize="10">OCCLUSION MASKING &amp; INPAINTING</text>
      </svg>
    );
  }

  if (nodeId === 'terna-net') {
    return (
      <svg viewBox="0 0 480 300" className="carousel-svg" aria-hidden="true">
        <defs>
          <radialGradient id="gNet" cx="50%" cy="45%" r="58%">
            <stop offset="0%" stopColor="#ebd094" stopOpacity="0.24" />
            <stop offset="60%" stopColor="#182433" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0b1017" stopOpacity="0.96" />
          </radialGradient>
        </defs>
        <rect width="480" height="300" fill="url(#gNet)" />
        <path id="linkLeft" d="M240,68 L145,142" stroke="rgba(235,208,148,0.55)" strokeWidth="1.5" fill="none" />
        <path id="linkRight" d="M240,68 L335,142" stroke="rgba(235,208,148,0.55)" strokeWidth="1.5" fill="none" />
        <line x1="145" y1="142" x2="90" y2="220" stroke="rgba(241,239,233,0.28)" strokeWidth="1.2" />
        <line x1="145" y1="142" x2="195" y2="220" stroke="rgba(241,239,233,0.28)" strokeWidth="1.2" />
        <line x1="335" y1="142" x2="285" y2="220" stroke="rgba(241,239,233,0.28)" strokeWidth="1.2" />
        <line x1="335" y1="142" x2="390" y2="220" stroke="rgba(241,239,233,0.28)" strokeWidth="1.2" />
        {/* Animated Packet Dots */}
        <circle r="3" fill="#fff2cf">
          <animateMotion dur="2.2s" repeatCount="indefinite" path="M240,68 L145,142 L90,220" />
        </circle>
        <circle r="3" fill="#fff2cf">
          <animateMotion dur="2.6s" repeatCount="indefinite" path="M240,68 L335,142 L390,220" />
        </circle>
        <rect x="200" y="50" width="80" height="28" rx="6" fill="#101822" stroke="#ebd094" strokeWidth="1.5" />
        <text x="240" y="68" textAnchor="middle" fill="#f1efe9" fontFamily="JetBrains Mono, monospace" fontSize="10">CORE</text>
        <rect x="108" y="128" width="74" height="26" rx="5" fill="#101822" stroke="rgba(235,208,148,0.65)" strokeWidth="1.2" />
        <text x="145" y="145" textAnchor="middle" fill="#ebd094" fontFamily="JetBrains Mono, monospace" fontSize="9">DIST-A</text>
        <rect x="298" y="128" width="74" height="26" rx="5" fill="#101822" stroke="rgba(235,208,148,0.65)" strokeWidth="1.2" />
        <text x="335" y="145" textAnchor="middle" fill="#ebd094" fontFamily="JetBrains Mono, monospace" fontSize="9">DIST-B</text>
        {['VLAN 10', 'VLAN 20', 'VLAN 30', 'VLAN 40'].map((lbl, idx) => {
          const cx = 90 + idx * 100;
          return (
            <g key={lbl}>
              <circle cx={cx} cy="220" r="18" fill="#101822" stroke="rgba(241,239,233,0.4)" strokeWidth="1.1" />
              <text x={cx} y="223" textAnchor="middle" fill="#f1efe9" fontFamily="JetBrains Mono, monospace" fontSize="8">{lbl}</text>
            </g>
          );
        })}
        <text x="26" y="34" fill="rgba(235,208,148,0.82)" fontFamily="JetBrains Mono, monospace" fontSize="10" letterSpacing="1.5">CISCO PACKET TRACER · 3-TIER TOPOLOGY</text>
        <text x="26" y="274" fill="rgba(241,239,233,0.58)" fontFamily="JetBrains Mono, monospace" fontSize="10">VLAN 10–50 · NAT · ACLs · DHCP</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 480 300" className="carousel-svg" aria-hidden="true">
      <defs>
        <radialGradient id="gAdv" cx="50%" cy="48%" r="58%">
          <stop offset="0%" stopColor="#ebd094" stopOpacity="0.26" />
          <stop offset="60%" stopColor="#1c2635" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#0b1017" stopOpacity="0.96" />
        </radialGradient>
      </defs>
      <rect width="480" height="300" fill="url(#gAdv)" />
      <rect x="64" y="64" width="205" height="170" rx="8" fill="rgba(16,22,30,0.78)" stroke="rgba(235,208,148,0.5)" strokeWidth="1.2" />
      <line x1="86" y1="92" x2="210" y2="92" stroke="#ebd094" strokeWidth="2" />
      <line x1="86" y1="114" x2="242" y2="114" stroke="rgba(241,239,233,0.32)" strokeWidth="1.5" />
      <line x1="86" y1="132" x2="225" y2="132" stroke="rgba(241,239,233,0.22)" strokeWidth="1.5" />
      <line x1="86" y1="150" x2="235" y2="150" stroke="rgba(241,239,233,0.22)" strokeWidth="1.5" />
      <rect x="292" y="84" width="124" height="128" rx="8" fill="rgba(235,208,148,0.08)" stroke="rgba(241,239,233,0.28)" strokeWidth="1.1" />
      <circle cx="314" cy="114" r="4" fill="#ebd094">
        <animate attributeName="opacity" values="1;0.35;1" dur="2.4s" repeatCount="indefinite" />
      </circle>
      <circle cx="314" cy="146" r="4" fill="rgba(241,239,233,0.5)" />
      <circle cx="314" cy="178" r="4" fill="rgba(241,239,233,0.5)" />
      <line x1="328" y1="114" x2="394" y2="114" stroke="rgba(241,239,233,0.45)" strokeWidth="1.5" />
      <line x1="328" y1="146" x2="386" y2="146" stroke="rgba(241,239,233,0.28)" strokeWidth="1.5" />
      <line x1="328" y1="178" x2="390" y2="178" stroke="rgba(241,239,233,0.28)" strokeWidth="1.5" />
      <text x="26" y="34" fill="rgba(235,208,148,0.82)" fontFamily="JetBrains Mono, monospace" fontSize="10" letterSpacing="1.5">JUST CHAMBERS · LEGAL WORKSPACE</text>
      <text x="26" y="274" fill="rgba(241,239,233,0.58)" fontFamily="JetBrains Mono, monospace" fontSize="10">DRAFTING · CASE VAULT · CALENDAR SYNC</text>
    </svg>
  );
};
