import { Book, Calculator, Clapperboard, Code, Cpu, FlaskConical, Globe, Goal, Heart, Landmark, Music, Palette, PawPrint, Rocket, Sparkles } from 'lucide-react';

const ICONS = {
  sparkles: Sparkles, rocket: Rocket, landmark: Landmark, cpu: Cpu, globe: Globe, goal: Goal, flask: FlaskConical, paw: PawPrint,
  calculator: Calculator, film: Clapperboard, code: Code, music: Music, book: Book, palette: Palette, heart: Heart,
};
export function CategoryIcon({ name, ...props }) {
  const Glyph = ICONS[name] ?? Sparkles;
  return <Glyph aria-hidden {...props} />;
}
