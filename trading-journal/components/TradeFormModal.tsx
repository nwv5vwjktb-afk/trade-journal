'use client';

import { useEffect, useState } from 'react';
import { Trade } from '@/lib/supabaseClient';
import TradeImage from './TradeImage';

const SETUP_TYPES = ['Liquidity Sweep', 'FVG', 'iFVG', 'SMT Divergence', 'Session Range', 'Other'];

export type TradeFormValues = {
  trade_date: string;
  pair: string;
  direction: 'Long' | 'Short';
  pnl: string;
  setup_type: string;
  notes: string;
  imageFile: File | null;
};

export default function TradeFormModal({
  open,
  onClose,
  onSave,
  editingTrade
}: {
  open: boolean;
  onClose: () => void;
  onSave: (values: TradeFormValues) => Promise<void>;
  editingTrade: Trade | null;
}) {
  const [values, setValues] = useState<TradeFormValues>({
    trade_date: new Date().toISOString().slice(0, 10),
    pair: '',
    direction: 'Long',
    pnl: '',
    setup_type: '',
    notes: '',
    imageFile: null
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingTrade) {
      setValues({
        trade_date: editingTrade.trade_date,
        pair: editingTrade.pair,
        direction: editingTrade.direction,
        pnl: String(editingTrade.pnl),
        setup_type: editingTrade.setup_type || '',
        notes: editingTrade.notes || '',
        imageFile: null
      });
      setPreviewUrl(null);
    } else {
      setValues({
        trade_date: new Date().toISOString().slice(0, 10),
        pair: '',
        direction: 'Long',
        pnl: '',
        setup_type: '',
        notes: '',
        imageFile: null
      });
      setPreviewUrl(null);
    }
    setError('');
  }, [editingTrade, open]);

  if (!open) return null;

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setValues((v) => ({ ...v, imageFile: file }));
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!values.pair.trim()) return setError('Add a pair / instrument');
    if (values.pnl === '') return setError('Add a P&L value');
    setSaving(true);
    await onSave(values);
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-base font-semibold">{editingTrade ? 'Edit Trade' : 'Add Trade'}</h3>
          <button onClick={onClose} className="text-dim hover:text-text text-xl leading-none">
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-dim mb-1.5">Pair / Instrument</label>
              <input
                type="text"
                value={values.pair}
                onChange={(e) => setValues((v) => ({ ...v, pair: e.target.value }))}
                placeholder="NQ, ES, EURUSD…"
                className="w-full bg-surface2 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-dim"
              />
            </div>
            <div>
              <label className="block text-xs text-dim mb-1.5">Date</label>
              <input
                type="date"
                value={values.trade_date}
                onChange={(e) => setValues((v) => ({ ...v, trade_date: e.target.value }))}
                className="w-full bg-surface2 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-dim"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-dim mb-1.5">Direction</label>
            <div className="flex gap-2">
              {(['Long', 'Short'] as const).map((d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => setValues((v) => ({ ...v, direction: d }))}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold border ${
                    values.direction === d
                      ? d === 'Long'
                        ? 'bg-win/10 text-win border-win'
                        : 'bg-loss/10 text-loss border-loss'
                      : 'bg-surface2 text-dim border-border'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-dim mb-1.5">P&L ($)</label>
            <input
              type="number"
              step="0.01"
              value={values.pnl}
              onChange={(e) => setValues((v) => ({ ...v, pnl: e.target.value }))}
              placeholder="250 or -120"
              className="w-full bg-surface2 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-dim"
            />
          </div>

          <div>
            <label className="block text-xs text-dim mb-1.5">Setup type (optional)</label>
            <select
              value={values.setup_type}
              onChange={(e) => setValues((v) => ({ ...v, setup_type: e.target.value }))}
              className="w-full bg-surface2 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-dim"
            >
              <option value="">None</option>
              {SETUP_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-dim mb-1.5">Notes</label>
            <textarea
              value={values.notes}
              onChange={(e) => setValues((v) => ({ ...v, notes: e.target.value }))}
              placeholder="Setup, entry reasoning, what went well or wrong…"
              className="w-full bg-surface2 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-dim min-h-[70px] resize-y"
            />
          </div>

          <div>
            <label className="block text-xs text-dim mb-1.5">Screenshot</label>
            <label className="block border border-dashed border-border rounded-lg p-4 text-center text-xs text-faint cursor-pointer hover:border-dim">
              {previewUrl ? (
                <img src={previewUrl} className="max-h-40 mx-auto rounded-lg mb-1" alt="preview" />
              ) : editingTrade?.image_url ? (
                <TradeImage path={editingTrade.image_url} className="max-h-40 mx-auto rounded-lg mb-1 w-auto" />
              ) : null}
              <span>{previewUrl || editingTrade?.image_url ? 'Click to replace' : 'Click to upload a chart screenshot'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </label>
          </div>

          {error && <p className="text-loss text-xs">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-border rounded-lg py-2.5 text-sm text-dim hover:bg-surface2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-text text-bg font-semibold rounded-lg py-2.5 text-sm disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save Trade'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
