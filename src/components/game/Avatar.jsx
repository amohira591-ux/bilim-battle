import { cn } from '@/lib/cn';

// O'n ikkita asl personaj. Har biri umumiy ko'z/og'iz qismlaridan va o'ziga xos shakllardan yig'ilgan.
const Eyes = ({ y = 34, dx = 10, r = 4.2, color = '#16103A' }) => (
  <g fill={color}><circle cx={32 - dx} cy={y} r={r} /><circle cx={32 + dx} cy={y} r={r} />
    <g fill="#fff"><circle cx={33.4 - dx} cy={y - 1.500} r={r / 3} /><circle cx={33.4 + dx} cy={y - 1.5} r={r / 3} /></g></g>
);
const Smile = ({ y = 44, w = 5 }) => <path d={`M${32 - w} ${y}q${w} ${w} ${w * 2} 0`} fill="none" stroke="#16103A" strokeWidth="2.4" strokeLinecap="round" />;
const Nose = ({ y = 40, color = '#16103A' }) => <path d={`M29 ${y}h6l-3 3.4Z`} fill={color} stroke={color} strokeWidth="1.5" strokeLinejoin="round" />;
const Head = ({ fill, y = 14 }) => <rect x="10" y={y} width="44" height={58 - y} rx="18" fill={fill} />;
const PointEars = ({ fill, inner }) => <><path d="M12 28 13 7l15 9ZM52 28 51 7l-15 9Z" fill={fill} strokeLinejoin="round" stroke={fill} strokeWidth="3" /><path d="m16 20 .5-8 6 4ZM48 20l-.5-8-6 4Z" fill={inner} /></>;
const RoundEars = ({ fill, inner }) => <><g fill={fill}><circle cx="15" cy="17" r="8.500" /><circle cx="49" cy="17" r="8.5" /></g><g fill={inner}><circle cx="15" cy="17" r="4" /><circle cx="49" cy="17" r="4" /></g></>;

const CHARACTERS = {
  bars: { bg: '#BFE6FB', name: 'Bars', draw: <><RoundEars fill="#E9EDF7" inner="#F7A8BC" /><Head fill="#E9EDF7" /><g fill="#8A93B2"><circle cx="24" cy="20" r="2.400" /><circle cx="32" cy="18" r="2.4" /><circle cx="40" cy="20" r="2.4" /><circle cx="14.500" cy="38" r="2" /><circle cx="49.5" cy="38" r="2" /><circle cx="16" cy="45" r="2" /><circle cx="48" cy="45" r="2" /></g><Eyes color="#0E6FA8" /><Nose color="#D9567A" /><Smile y={45} w={4} /></> },
  tulki: { bg: '#FFE9A8', name: 'Tulki', draw: <><PointEars fill="#F2701D" inner="#FFD9C0" /><Head fill="#F2701D" /><path d="M10 40c8-4 16 0 22 10 6-10 14-14 22-10v1c0 10-8 17-18 17h-8c-10 0-18-7-18-17Z" fill="#FFF4EA" /><Eyes y={33} /><Nose y={44} /></> },
  boyqush: { bg: '#D9CCFF', name: 'Boyqush', draw: <><path d="m12 10 10 7h20l10-7v22H12Z" fill="#7A4A2B" /><Head fill="#7A4A2B" y={16} /><g fill="#FFF0D6"><circle cx="22" cy="33" r="10.500" /><circle cx="42" cy="33" r="10.5" /></g><Eyes y={33} r={5.5} /><path d="m28.500 39 3.500 7 3.500-7Z" fill="#FFB020" stroke="#FFB020" strokeWidth="2" strokeLinejoin="round" /></> },
  robot: { bg: '#C9F2E4', name: 'Robot', draw: <><path d="M32 14V6" stroke="#5B6B8C" strokeWidth="3" strokeLinecap="round" /><circle cx="32" cy="6" r="4" fill="#FFD43B" /><rect x="5" y="30" width="6" height="13" rx="3" fill="#5B6B8C" /><rect x="53" y="30" width="6" height="13" rx="3" fill="#5B6B8C" /><rect x="10" y="14" width="44" height="42" rx="12" fill="#9FB2D4" /><rect x="15" y="22" width="34" height="19" rx="9" fill="#16103A" /><g fill="#38BDF8"><rect x="21" y="27" width="6" height="9" rx="3" /><rect x="37" y="27" width="6" height="9" rx="3" /></g><path d="M24 48h16" stroke="#16103A" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 5" /></> },
  ajdar: { bg: '#FFD3DE', name: 'Ajdar', draw: <><path d="M16 20 11 5l12 9ZM48 20l5-15-12 9Z" fill="#FFD43B" stroke="#FFD43B" strokeWidth="2" strokeLinejoin="round" /><Head fill="#1FA971" /><path d="m26 14 6-8 6 8-6 6Z" fill="#0D7F51" /><ellipse cx="32" cy="46" rx="15" ry="9" fill="#7BDDAE" /><g fill="#0D7F51"><circle cx="27" cy="43" r="1.800" /><circle cx="37" cy="43" r="1.8" /></g><Eyes y={31} /><Smile y={48} w={6} /></> },
  panda: { bg: '#D3F5C6', name: 'Panda', draw: <><RoundEars fill="#221C3F" inner="#221C3F" /><Head fill="#FFFFFF" /><g fill="#221C3F"><ellipse cx="22" cy="34" rx="7.500" ry="9" transform="rotate(18 22 34)" /><ellipse cx="42" cy="34" rx="7.5" ry="9" transform="rotate(-18 42 34)" /></g><Eyes y={34} color="#fff" r={3} /><Nose y={42} /><Smile y={47} w={4} /></> },
  ayiq: { bg: '#FFE0B8', name: 'Ayiq', draw: <><RoundEars fill="#9A5B2E" inner="#E8B68A" /><Head fill="#9A5B2E" /><ellipse cx="32" cy="44" rx="12" ry="9" fill="#F0CDA6" /><Eyes y={32} /><Nose y={39} /><Smile y={46} w={4} /></> },
  quyon: { bg: '#FFD0EA', name: 'Quyon', draw: <><g fill="#FFFFFF"><rect x="16" y="1" width="12" height="28" rx="6" /><rect x="36" y="1" width="12" height="28" rx="6" /></g><g fill="#FFA9CD"><rect x="19.500" y="6" width="5" height="17" rx="2.500" /><rect x="39.500" y="6" width="5" height="17" rx="2.5" /></g><Head fill="#FFFFFF" y={20} /><Eyes y={36} /><Nose y={42} color="#F0609E" /><path d="M29 48h6v4a1.500 1.500 0 0 1-1.500 1.500h-3A1.500 1.500 0 0 1 29 52Z" fill="#fff" stroke="#16103A" strokeWidth="1.800" /></> },
  qurbaqa: { bg: '#FFF0A8', name: 'Qurbaqa', draw: <><g fill="#58B947"><circle cx="19" cy="18" r="10" /><circle cx="45" cy="18" r="10" /></g><Head fill="#58B947" y={18} /><g fill="#fff"><circle cx="19" cy="18" r="6.500" /><circle cx="45" cy="18" r="6.5" /></g><Eyes y={18} dx={13} r={3.6} /><path d="M18 40q14 12 28 0" fill="none" stroke="#16103A" strokeWidth="2.600" strokeLinecap="round" /><g fill="#FF9DB0"><circle cx="16" cy="37" r="3" /><circle cx="48" cy="37" r="3" /></g></> },
  fazogir: { bg: '#2C1A78', name: 'Fazogir', draw: <><g fill="#fff"><circle cx="9" cy="12" r="1.500" /><circle cx="55" cy="9" r="1.500" /><circle cx="57" cy="50" r="1.2" /></g><rect x="8" y="10" width="48" height="48" rx="23" fill="#EEF1FA" /><rect x="14" y="19" width="36" height="28" rx="14" fill="#1C5E9C" /><path d="M20 30c2-5 6-7 11-7" stroke="#8FD8FF" strokeWidth="3" strokeLinecap="round" fill="none" /><Eyes y={34} dx={7} r={3} color="#fff" /><path d="M28 40q4 3 8 0" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" /><rect x="26" y="51" width="12" height="4" rx="2" fill="#FF5C7A" /></> },
  mushuk: { bg: '#CDEBFF', name: 'Mushuk', draw: <><PointEars fill="#4A4168" inner="#FF9DB0" /><Head fill="#4A4168" /><Eyes y={34} r={5} color="#FFD43B" /><g fill="#16103A"><ellipse cx="22" cy="34" rx="1.700" ry="4" /><ellipse cx="42" cy="34" rx="1.7" ry="4" /></g><Nose y={41} color="#FF9DB0" /><path d="M8 40h8M8 45l8-1M56 40h-8M56 45l-8-1" stroke="#CFC7EA" strokeWidth="1.600" strokeLinecap="round" /></> },
  sher: { bg: '#FFC9A8', name: 'Sher', draw: <><path d="m32 2 7 5 9-2 3 8 8 4-1 9 4 7-5 7v9l-9 2-6 7-10-2-10 2-6-7-9-2v-9l-5-7 4-7-1-9 8-4 3-8 9 2Z" fill="#B4541A" /><rect x="14" y="15" width="36" height="40" rx="16" fill="#FFC24A" /><Eyes y={32} dx={9} /><ellipse cx="32" cy="44" rx="9" ry="7" fill="#FFF0D0" /><Nose y={40} /><Smile y={46} w={4} /></> },
};

export const avatarName = (name) => (CHARACTERS[name] ?? CHARACTERS.robot).name;

export function Avatar({ name, className = 'size-12', title }) {
  const character = CHARACTERS[name] ?? CHARACTERS.robot;
  return (
    <svg viewBox="0 0 64 64" className={cn('shrink-0 overflow-hidden rounded-[28%]', className)} style={{ background: character.bg }} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <g transform="translate(0 4)">{character.draw}</g>
    </svg>
  );
}
