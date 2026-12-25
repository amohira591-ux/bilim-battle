'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/lib/cn';

/** Native <dialog>: fokus tuzog'i va Esc brauzerning o'zida ishlaydi */
export function Modal({ open, onClose, title, children, wide }) {
  return <AnimatePresence>{open && <Dialog {...{ onClose, title, children, wide }} />}</AnimatePresence>;
}

function Dialog({ onClose, title, children, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = '';
    };
  }, []);
  return (
    <motion.dialog
      ref={ref} aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}
      className="fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none items-end justify-center bg-[#120a33]/60 p-0 backdrop-blur-sm backdrop:bg-transparent sm:items-center sm:p-6"
    >
      <motion.div
        initial={{ y: 48, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 32, scale: 0.98 }} transition={{ type: 'spring', stiffness: 420, damping: 34 }}
        className={cn('flex max-h-[92dvh] w-full flex-col rounded-t-3xl bg-surface text-ink shadow-lift sm:rounded-3xl', wide ? 'sm:max-w-2xl' : 'sm:max-w-lg')}
      >
        <header className="flex items-center justify-between gap-4 px-5 pt-5 pb-3 sm:px-6">
          <h2 className="min-w-0 text-xl font-bold">{title}</h2>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Yopish"><X className="size-5" /></Button>
        </header>
        <div className="overflow-y-auto px-5 pb-6 sm:px-6">{children}</div>
      </motion.div>
    </motion.dialog>
  );
}

/** Qaytarib bo'lmaydigan amallar uchun tasdiqlash oynasi */
export function Confirm({ open, onClose, onConfirm, title, children, confirmLabel = "O'chirish" }) {
  const [busy, setBusy] = useState(false);
  const confirm = async () => {
    setBusy(true);
    try { await onConfirm(); onClose(); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="text-muted">{children}</div>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose}>Bekor qilish</Button>
        <Button variant="danger" loading={busy} onClick={confirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}
