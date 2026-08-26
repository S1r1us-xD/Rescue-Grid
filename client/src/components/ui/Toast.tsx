import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bell } from "lucide-react";

export interface ToastItem {
  id: string;
  title: string;
  body?: string;
}

export default function ToastStack({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: string) => void }) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-[90vw] max-w-sm">
      <AnimatePresence>
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastCard({ toast, onDismiss }: { toast: ToastItem; onDismiss: (id: string) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 6000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      className="card p-3.5 flex items-start gap-3 shadow-raised border-l-4 border-l-urgency-critical"
    >
      <Bell size={16} className="text-urgency-critical mt-0.5 shrink-0" />
      <div className="flex-1 min-w-0">
        {/* Plain text rendering only -- see Section 3.3, notification previews
            must be XSS-safe too. */}
        <p className="text-sm font-bold text-ink truncate">{toast.title}</p>
        {toast.body && <p className="text-xs text-ink-soft line-clamp-2">{toast.body}</p>}
      </div>
      <button onClick={() => onDismiss(toast.id)} className="text-ink-soft hover:text-ink shrink-0">
        <X size={14} />
      </button>
    </motion.div>
  );
}
