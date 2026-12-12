import type { SVGProps } from "react";
import type { GameId } from "@/lib/games/types";

const base = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", "aria-hidden": true } as const;
type P = SVGProps<SVGSVGElement>;

export const IconBoussole = (p: P) => (<svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M15.2 8.8 13 13l-4.2 2.2L11 11z" fill="currentColor" /></svg>);
export const IconNuee = (p: P) => (<svg {...base} {...p}>{[[5,6],[10,4.5],[16,6.5],[7.5,11],[13,9.5],[18.5,11.5],[4.5,16],[10,15],[15,14.5],[19,17.5],[8,19.5],[13.5,19]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%3===0?1.7:1.25} fill="currentColor" stroke="none" />)}</svg>);
export const IconFrise = (p: P) => (<svg {...base} {...p}><path d="M3 12h18" /><circle cx="6" cy="12" r="2" fill="currentColor" /><circle cx="12" cy="12" r="2" fill="currentColor" /><circle cx="18" cy="12" r="2" fill="currentColor" /><path d="M6 9.5V6M12 14.5V18M18 9.5V7" /></svg>);
export const IconEchelle = (p: P) => (<svg {...base} {...p}><path d="M3 15h18" /><path d="M4 15v-3M8.5 15v-2M12 15v-4M15.5 15v-2M20 15v-3" /><path d="m12 6 2.2 2.8h-4.4z" fill="currentColor" /></svg>);
export const IconPrisme = (p: P) => (<svg {...base} {...p}><path d="M12 4 20 19H4z" /><path d="M2 13h6.5" /><path d="M15 11.5l7-2M16 13.5l6 .5M16.5 15.5l5.5 2.5" /></svg>);
export const IconGlobe = (p: P) => (<svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.8 2.6 4 5.6 4 9s-1.2 6.4-4 9c-2.8-2.6-4-5.6-4-9s1.2-6.4 4-9z" /></svg>);
export const IconDiapason = (p: P) => (<svg {...base} {...p}><path d="M3 12h2l2-5 3 10 3-12 3 9 2-4h3" /></svg>);
export const IconMillesime = (p: P) => (<svg {...base} {...p}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /><path d="M9 15h6" /></svg>);
export const IconDuel = (p: P) => (<svg {...base} {...p}><path d="M12 4v16M5 20h14M6 8h12" /><path d="m6 8-3 6h6zM18 8l-3 6h6z" /></svg>);
export const IconMosaique = (p: P) => (<svg {...base} {...p}><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" /><rect x="4" y="4" width="5.3" height="5.3" fill="currentColor" /><rect x="14.7" y="9.3" width="5.3" height="5.4" fill="currentColor" /><rect x="9.3" y="14.7" width="5.4" height="5.3" fill="currentColor" /></svg>);
export const IconEcho = (p: P) => (<svg {...base} {...p}><circle cx="12" cy="12" r="2.5" fill="currentColor" /><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14" /></svg>);
export const GameIcon = ({ id, ...p }: { id: GameId } & P) => {
  const C = { boussole: IconBoussole, globe: IconGlobe, nuee: IconNuee, prisme: IconPrisme, diapason: IconDiapason, frise: IconFrise, millesime: IconMillesime, echelle: IconEchelle, duel: IconDuel, mosaique: IconMosaique, echo: IconEcho }[id];
  return <C {...p} />;
};

export const IconHome = (p: P) => (<svg {...base} {...p}><path d="M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1h-4.5V15h-5v5.5H5a1 1 0 0 1-1-1z" /></svg>);
export const IconTrophy = (p: P) => (<svg {...base} {...p}><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M9.5 17h5" /></svg>);
export const IconArchive = (p: P) => (<svg {...base} {...p}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>);
export const IconStats = (p: P) => (<svg {...base} {...p}><path d="M5 20V11M12 20V5M19 20v-6" /></svg>);
export const IconUser = (p: P) => (<svg {...base} {...p}><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></svg>);
export const IconGear = (p: P) => (<svg {...base} {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z" /></svg>);
export const IconStar = (p: P) => (<svg {...base} {...p}><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" /></svg>);
export const IconInfo = (p: P) => (<svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.6v.2" /></svg>);
export const IconArrowLeft = (p: P) => (<svg {...base} {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>);
export const IconArrowRight = (p: P) => (<svg {...base} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconUp = (p: P) => (<svg {...base} {...p}><path d="m6 15 6-6 6 6" /></svg>);
export const IconDown = (p: P) => (<svg {...base} {...p}><path d="m6 9 6 6 6-6" /></svg>);
export const IconGrip = (p: P) => (<svg {...base} {...p}>{[7, 12, 17].map((y) => [9, 15].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" fill="currentColor" stroke="none" />))}</svg>);
export const IconShare = (p: P) => (<svg {...base} {...p}><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12" /></svg>);
export const IconCopy = (p: P) => (<svg {...base} {...p}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" /></svg>);
export const IconCheck = (p: P) => (<svg {...base} {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>);
export const IconX = (p: P) => (<svg {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const IconFlame = (p: P) => (<svg {...base} {...p}><path d="M12 21a6 6 0 0 0 6-6c0-4-3.5-6-4-10-2.5 2-3 4.5-3 6.5-1-.6-1.6-1.6-1.8-2.8C7.6 10.4 6 12.6 6 15a6 6 0 0 0 6 6z" /></svg>);
export const IconDownload = (p: P) => (<svg {...base} {...p}><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14" /></svg>);
export const IconLock = (p: P) => (<svg {...base} {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>);
