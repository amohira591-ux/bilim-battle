'use client';
import { motion } from 'framer-motion';

export default function Template({ children }) {
  return <motion.div initial={{ y: 14 }} animate={{ y: 0 }} transition={{ duration: 0.3, ease: 'easeOut' }}>{children}</motion.div>;
}
