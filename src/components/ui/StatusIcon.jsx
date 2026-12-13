import {
  AlertTriangle,
  CheckCircle2,
  GitCompare,
  Info,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

const ICON_MAP = {
  ok: CheckCircle2,
  warn: AlertTriangle,
  danger: ShieldAlert,
  accent: Sparkles,
  compare: GitCompare,
  neutral: Info,
};

export default function StatusIcon({ tone = 'neutral', className = 'w-4 h-4' }) {
  const Icon = ICON_MAP[tone] || Info;
  return <Icon className={`${className} shrink-0`} aria-hidden="true" />;
}
