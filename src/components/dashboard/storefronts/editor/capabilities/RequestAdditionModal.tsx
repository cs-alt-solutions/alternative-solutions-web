/* src/components/dashboard/storefronts/editor/capabilities/RequestAdditionModal.tsx */
'use client';

import React, { useState } from 'react';
import { X, Send, Loader2, CheckCircle2, Sparkles, AlertTriangle } from 'lucide-react';
import { requestStorefrontAddition } from '@/app/actions/portal';

interface RequestAdditionModalProps {
  isOpen: boolean;
  storefrontId: string;
  itemType: string;
  parentCategory?: string;
  onClose: () => void;
}

export default function RequestAdditionModal({
  isOpen,
  storefrontId,
  itemType,
  parentCategory,
  onClose,
}: RequestAdditionModalProps) {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setTitle('');
    setPrice('');
    setDescription('');
    setNotes('');
    setErrorMsg(null);
    setSubmitted(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await requestStorefrontAddition(storefrontId, {
        itemType,
        title,
        parentCategory,
        price,
        description,
        notes,
      });

      if (!res.success) {
        setErrorMsg(res.error || 'Could not submit request. Please try again.');
        return;
      }

      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not submit request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-zinc-800 bg-zinc-900/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-cyan-400" />
            <h3 className="text-xs font-black text-white uppercase tracking-widest">
              Request New {itemType}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 size={24} />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-sm font-black text-white uppercase tracking-wider">
                Sent for Approval
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Your request to add <span className="text-white font-semibold">{title}</span> is
                in Courtney&rsquo;s queue. You can track updates anytime inside your Support Desk.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-black uppercase tracking-widest transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              New sections are reviewed and styled by your architect before going live so your
              storefront layout stays sharp.
              {parentCategory ? (
                <>
                  {' '}
                  Adding under <span className="text-cyan-400 font-semibold">{parentCategory}</span>.
                </>
              ) : null}
            </p>

            {errorMsg && (
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 flex items-center gap-2 text-xs text-rose-300">
                <AlertTriangle size={14} className="text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                Name / Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`e.g. New ${itemType} name`}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-cyan-500 outline-none"
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                Price or Availability (Optional)
              </label>
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. $25, Starting at $150, Weekends Only"
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-cyan-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What should visitors know about this offering?"
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-cyan-500 outline-none resize-none leading-relaxed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                Notes / Photos (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Drop any photos in Media Vault and mention them here"
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-300 focus:border-cyan-500 outline-none"
              />
            </div>

            <div className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xl border border-zinc-800 text-xs font-bold text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !title.trim()}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-black uppercase tracking-widest transition-all disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                {isSubmitting ? 'Sending...' : 'Submit Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}