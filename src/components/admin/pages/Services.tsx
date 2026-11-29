import { Edit3, Eye, EyeOff, Loader2, Plus, Sparkles, X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { useStudio } from '../../../contexts/StudioContext';
import type { Service } from '../../../types/database';
import { formatCurrency, formatDuration } from '../../../utils/format';
import { serviceImageFor } from '../../../utils/images';
import PageHeader from '../PageHeader';

interface FormState {
  name: string;
  description: string;
  duration_minutes: string;
  price: string;
  is_active: boolean;
}

const empty: FormState = {
  name: '',
  description: '',
  duration_minutes: '60',
  price: '0',
  is_active: true,
};

export default function ServicesAdmin() {
  const { services, refresh, loading } = useStudio();
  const [editor, setEditor] = useState<{ open: boolean; service: Service | null }>({ open: false, service: null });

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => setEditor({ open: true, service: null });
  const openEdit = (s: Service) => setEditor({ open: true, service: s });
  const close = () => setEditor({ open: false, service: null });

  const toggleActive = async (s: Service) => {
    await supabase.from('services').update({ is_active: !s.is_active }).eq('id', s.id);
    await refresh();
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Services"
        title="Curate the studio menu"
        description="Add and refine the makeup services that clients can book. Inactive services stay visible here but disappear from the public site."
        actions={
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-3.5 w-3.5" />
            New Service
          </button>
        }
      />

      {loading ? (
        <div className="card-luxe p-14 grid place-items-center text-graphite-400">
          <Loader2 className="h-4 w-4 animate-spin" />
        </div>
      ) : services.length === 0 ? (
        <div className="card-luxe p-14 text-center">
          <Sparkles className="h-7 w-7 text-mauve-300 mx-auto" />
          <p className="mt-3 font-serif text-[22px] text-graphite-900 tracking-editorial">No services yet</p>
          <p className="text-[13px] text-graphite-500 mt-1">Start by adding your signature soft glam or bridal session.</p>
          <button onClick={openCreate} className="btn-primary mt-5">
            <Plus className="h-3.5 w-3.5" /> Create your first service
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {services.map((s) => (
            <article
              key={s.id}
              className={`group rounded-2xl bg-white border shadow-soft overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card ${
                s.is_active ? 'border-ivory-200' : 'border-dashed border-graphite-200 opacity-90'
              }`}
            >
              <div className="relative h-36 overflow-hidden">
                <img
                  src={serviceImageFor(s.name)}
                  alt={s.name}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-graphite-900/55 via-graphite-900/10 to-transparent" />
                <span
                  className={`absolute top-3 right-3 text-[9.5px] uppercase tracking-[0.22em] px-2 py-1 rounded-full backdrop-blur ${
                    s.is_active
                      ? 'bg-emerald-50/90 text-emerald-700 ring-1 ring-emerald-200'
                      : 'bg-graphite-50/90 text-graphite-600 ring-1 ring-graphite-200'
                  }`}
                >
                  {s.is_active ? 'Active' : 'Inactive'}
                </span>
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-ivory-50 gap-2">
                  <h3 className="font-serif text-[17px] leading-tight pr-2 tracking-editorial truncate">{s.name}</h3>
                  <span className="font-serif text-[16px] tracking-editorial">{formatCurrency(s.price)}</span>
                </div>
              </div>
              <div className="p-4">
                <p className="text-[12.5px] text-graphite-500 line-clamp-2 leading-relaxed min-h-[42px]">
                  {s.description || 'A tailored makeup session.'}
                </p>
                <p className="mt-2.5 text-[10px] uppercase tracking-[0.28em] text-mauve-400">
                  {formatDuration(s.duration_minutes)}
                </p>
                <div className="mt-3.5 pt-3.5 border-t border-ivory-200 flex items-center gap-2">
                  <button
                    onClick={() => openEdit(s)}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] bg-graphite-900 text-ivory-50 hover:bg-graphite-700 transition"
                  >
                    <Edit3 className="h-3 w-3" />
                    Edit
                  </button>
                  <button
                    onClick={() => toggleActive(s)}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] bg-ivory-100 text-graphite-700 hover:bg-ivory-200 transition"
                  >
                    {s.is_active ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    {s.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {editor.open && (
        <ServiceEditor
          initial={editor.service}
          onClose={close}
          onSaved={async () => {
            await refresh();
            close();
          }}
        />
      )}
    </div>
  );
}

function ServiceEditor({
  initial,
  onClose,
  onSaved,
}: {
  initial: Service | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const uid = useId();
  const [form, setForm] = useState<FormState>(() =>
    initial
      ? {
          name: initial.name,
          description: initial.description ?? '',
          duration_minutes: String(initial.duration_minutes),
          price: String(initial.price),
          is_active: initial.is_active,
        }
      : empty
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update =
    (k: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [k]: e.target.value } as FormState));
    };

  const save = async () => {
    setError(null);
    const duration = Number(form.duration_minutes);
    const price = Number(form.price);
    if (!form.name.trim()) {
      setError('Please provide a service name.');
      return;
    }
    if (!Number.isFinite(duration) || duration <= 0) {
      setError('Duration must be greater than 0.');
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setError('Price must be 0 or higher.');
      return;
    }

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      duration_minutes: duration,
      price,
      is_active: form.is_active,
    };

    let result;
    if (initial) {
      result = await supabase.from('services').update(payload).eq('id', initial.id);
    } else {
      result = await supabase.from('services').insert(payload);
    }
    setSaving(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-graphite-900/40 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-lg bg-white shadow-2xl h-full overflow-y-auto animate-fade-up flex flex-col">
        <div className="px-6 py-5 border-b border-ivory-200 flex items-center justify-between">
          <div>
            <p className="eyebrow"><Sparkles className="h-3 w-3" /> {initial ? 'Edit' : 'New'} Service</p>
            <p className="font-serif text-[22px] text-graphite-900 mt-1 tracking-editorial">
              {initial ? 'Refine this offering' : 'Add a new service'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-ivory-100" aria-label="Close">
            <X className="h-3.5 w-3.5 text-graphite-500" />
          </button>
        </div>
        <div className="p-6 space-y-3.5 flex-1">
          <FormField label="Service name" htmlFor={`${uid}-name`}>
            <input id={`${uid}-name`} className="input" value={form.name} onChange={update('name')} placeholder="Bridal Makeup Session" />
          </FormField>
          <FormField label="Description" htmlFor={`${uid}-description`}>
            <textarea
              id={`${uid}-description`}
              className="input resize-none"
              rows={4}
              value={form.description}
              onChange={update('description')}
              placeholder="A premium bridal makeup experience..."
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Duration (minutes)" htmlFor={`${uid}-duration`}>
              <input
                id={`${uid}-duration`}
                type="number"
                inputMode="numeric"
                className="input"
                value={form.duration_minutes}
                onChange={update('duration_minutes')}
              />
            </FormField>
            <FormField label="Price (USD)" htmlFor={`${uid}-price`}>
              <input
                id={`${uid}-price`}
                type="number"
                inputMode="decimal"
                step="0.01"
                className="input"
                value={form.price}
                onChange={update('price')}
              />
            </FormField>
          </div>
          <label className="flex items-center gap-3 rounded-xl border border-ivory-200 bg-ivory-50/60 px-4 py-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))}
              className="h-4 w-4 accent-graphite-900"
            />
            <span className="text-[13px]">
              <span className="font-medium text-graphite-900">Active</span>{' '}
              <span className="text-graphite-500">— show on public booking</span>
            </span>
          </label>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-[13px] px-3.5 py-2.5">
              {error}
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t border-ivory-200 flex items-center justify-end gap-3">
          <button onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button onClick={save} disabled={saving} className="btn-primary">
            {saving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                {initial ? 'Save changes' : 'Create service'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function FormField({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-[10px] uppercase tracking-[0.28em] text-mauve-400 font-medium mb-1.5">{label}</label>
      {children}
    </div>
  );
}
