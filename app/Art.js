export default function Art() {
  return (
<svg className="art" viewBox="0 0 440 400" role="img" aria-label="Illustration of a layered cake with a cherry and a steaming coffee cup">
    <ellipse cx="230" cy="352" rx="170" ry="22" fill="var(--line)"/>
    <g transform="translate(40 0)">
     <rect x="90" y="240" width="220" height="100" rx="18" fill="var(--plum)"/>
     <rect x="115" y="170" width="170" height="80" rx="16" fill="var(--berry)"/>
     <rect x="140" y="112" width="120" height="68" rx="14" fill="var(--pistachio)"/>
     <g fill="var(--surface)"><rect x="90" y="236" width="220" height="16" rx="8"/><rect x="115" y="166" width="170" height="14" rx="7"/><rect x="140" y="108" width="120" height="14" rx="7"/><rect x="108" y="246" width="14" height="30" rx="7"/><rect x="152" y="246" width="14" height="42" rx="7"/><rect x="204" y="246" width="14" height="28" rx="7"/><rect x="254" y="246" width="14" height="38" rx="7"/><rect x="290" y="246" width="14" height="24" rx="7"/><rect x="130" y="176" width="14" height="26" rx="7"/><rect x="190" y="176" width="14" height="36" rx="7"/><rect x="250" y="176" width="14" height="24" rx="7"/></g>
     <circle cx="200" cy="92" r="17" fill="#d6204f"/><circle cx="194" cy="86" r="4" fill="#fff" opacity=".6"/>
     <path d="M200 76 q4 -24 26 -30" fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round"/>
     <g fill="var(--bg)"><rect className="spr" x="120" y="290" width="14" height="5" rx="2"/><rect className="spr" x="230" y="310" width="14" height="5" rx="2"/><rect className="spr" x="270" y="275" width="14" height="5" rx="2"/><rect className="spr" x="170" y="215" width="14" height="5" rx="2"/><rect className="spr" x="240" y="135" width="14" height="5" rx="2"/></g>
    </g>
    <rect x="14" y="298" width="70" height="50" rx="14" fill="var(--surface)" stroke="var(--ink)" strokeWidth="3"/>
    <path d="M84 310 q22 0 22 16 t-22 16" fill="none" stroke="var(--ink)" strokeWidth="3"/>
    <path className="steam" d="M36 282 q-9 -14 0 -28 M60 282 q-9 -14 0 -28" fill="none" stroke="var(--muted)" strokeWidth="4" strokeLinecap="round"/>
   </svg>
  );
}
