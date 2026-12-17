import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { DONATION_CATEGORIES } from '../../utils/constants';
import api from '../../services/api';

export default function CreateNeedRequestPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    category: 'Blankets',
    itemName: '',
    quantityRequired: 20,
    priority: 'High',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/ngos/requests', {
        ...form,
        quantityRequired: Number(form.quantityRequired),
      });
      navigate('/ngo/requests');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create supply request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-forest">Create Winter Need Request</h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Publish priority shelter needs so donors know exactly which winter essentials to pledge.
        </p>
      </div>

      <Card variant="white" className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
              Item Name *
            </label>
            <input
              type="text"
              required
              value={form.itemName}
              onChange={(e) => setForm({ ...form, itemName: e.target.value })}
              placeholder="e.g., Heavy Fleece Blankets (Adult)"
              className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-3.5 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
              >
                {DONATION_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                Quantity Needed *
              </label>
              <input
                type="number"
                min={1}
                max={2000}
                required
                value={form.quantityRequired}
                onChange={(e) => setForm({ ...form, quantityRequired: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                Priority *
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-3.5 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
              >
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Standard">Standard</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
              Shelter Context &amp; Notes *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Explain shelter demand, preferred sizes, or drop-off hours..."
              className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>

          <Button type="submit" variant="primary" size="lg" disabled={submitting}>
            <PlusCircle className="h-4 w-4" />
            {submitting ? 'Publishing...' : 'Publish Need Request'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
