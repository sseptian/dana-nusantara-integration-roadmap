import { motion } from 'framer-motion';

const VARIANT_CLASSES = {
  default: 'bg-white border-[#D5DFE5]',
  muted: 'bg-[#EDF2F5] border-[#D5DFE5]',
  accent: 'bg-[#F0FAF8] border-[#99D5C9]',
  success: 'bg-[#ECFDF5] border-[#86EFAC]',
  warn: 'bg-[#FEF3C7] border-[#FDBA74]',
  danger: 'bg-[#FEF2F2] border-[#FCA5A5]',
};

export default function Card({
  variant = 'default',
  animate = false,
  className = '',
  children,
}) {
  const base = `rounded-lg border ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.default} ${className}`;

  if (!animate) {
    return <div className={base}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={base}
    >
      {children}
    </motion.div>
  );
}
