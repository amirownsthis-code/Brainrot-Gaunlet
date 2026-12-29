import { useState } from 'react';
import { X } from 'lucide-react';
import { submitLevelReport } from '../lib/db';
import type { User } from 'firebase/auth';

interface ReportSheetProps {
  open: boolean;
  levelId: number;
  user: User | null;
  displayName: string;
  onClose: () => void;
  onSignIn: () => void;
  onToast: (message: string, tone?: 'info' | 'warn' | 'good') => void;
}

export function ReportSheet({ open, levelId, user, displayName, onClose, onSignIn, onToast }: ReportSheetProps) {
  const [category, setCategory] = useState<'bug' | 'unfair' | 'idea' | 'typo'>('bug');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const submit = async () => {
    if (!user) {
      onSignIn();
      return;
    }
    if (message.trim().length < 5) {
      onToast('Write at least 5 characters.', 'warn');
      return;
    }
    setSubmitting(true);
    try {
      await submitLevelReport(user, displayName, levelId, category, message);
      setMessage('');
      onToast(`Report sent for Level #${levelId}!`, 'good');
      onClose();
    } catch {
      onToast('Could not submit report right now.', 'warn');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="ink-card animate-pop-in w-full max-w-md rounded-t-3xl p-5 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Report Level Issue"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden" aria-hidden="true" />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold">Report Level #{levelId}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[#111318] bg-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        {!user ? (
          <div className="space-y-4 text-sm text-slate-600">
            <p>Sign in with Google to send bug reports and ideas straight to the moderation queue.</p>
            <button type="button" onClick={onSignIn} className="ink-btn w-full min-h-[48px] rounded-xl bg-[#1D4ED8] font-display text-base font-extrabold text-white">
              Sign in with Google
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-2">
              {(['bug', 'unfair', 'idea', 'typo'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[40px] rounded-lg border-2 border-[#111318] text-xs font-bold capitalize ${category === cat ? 'bg-[#111318] text-white' : 'bg-white'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              maxLength={320}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What went wrong or how can we make this trap funnier?"
              className="w-full rounded-xl border-2 border-[#111318] bg-white p-3 text-sm"
            />
            <button type="button" disabled={submitting} onClick={() => void submit()} className="ink-btn w-full min-h-[48px] rounded-xl bg-[#A3E635] font-display text-base font-extrabold">
              {submitting ? 'Sending...' : 'Send Report'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
