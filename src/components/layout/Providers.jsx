'use client';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from '@/components/ui/Toast';

export const Providers = ({ children }) => (
  <MotionConfig reducedMotion="user"><ToastProvider>{children}</ToastProvider></MotionConfig>
);
