import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Upload, PackagePlus, CheckCircle2 } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { DONATION_CATEGORIES, ITEM_CONDITIONS } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2MB safe upload limit

export default function CreateDonationPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [ngos, setNgos] = useState([]);
  const [form, setForm] = useState({
    title: '',
    category: searchParams.get('category') || 'Blankets',
    quantity: 1,
    condition: 'Gently Used (Clean)',
    description: '',
    pickupAddress: user?.address || '',
    deliveryMethod: 'pickup',
    ngoId: searchParams.get('ngoId') || '',
    imageData: '',
    imageName: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchNgos = async () => {
      try {
        const { data } = await api.get('/ngos');
        setNgos((data.ngos || []).filter((n) => n.verificationStatus === 'Verified'));
      } catch {
        setNgos([]);
      }
    };
    fetchNgos();
  }, []);

  const handleImageChange = (e) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please upload a JPG, PNG, or WEBP image.');
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setError('Image size must be 2 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        imageData: String(reader.result || ''),
        imageName: file.name,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || !form.pickupAddress.trim() || Number(form.quantity) < 1) {
      setError('Please provide a valid title, quantity, and address.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        quantity: Number(form.quantity),
        condition: form.condition,
        description: form.description.trim(),
        pickupAddress: form.pickupAddress.trim(),
        deliveryMethod: form.deliveryMethod,
        ngoId: form.ngoId || null,
        imageData: form.imageData || null,
      };
      const { data } = await api.post('/donations', payload);
      navigate(`/donor/donations/${data.donation.donationId}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not submit donation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-forest">Create Winter Donation</h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Submitted donations begin in Pending status until reviewed and accepted by a verified NGO.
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
              Donation Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., 5 Heavy Wool Thermal Blankets"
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
                Quantity *
              </label>
              <input
                type="number"
                min={1}
                max={500}
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                Condition *
              </label>
              <select
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-3.5 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
              >
                {ITEM_CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
              Description &amp; Sizing Notes *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Include fabric type, sizes, or packaging notes..."
              className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                Handoff Method *
              </label>
              <select
                value={form.deliveryMethod}
                onChange={(e) => setForm({ ...form, deliveryMethod: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-3.5 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
              >
                <option value="pickup">Volunteer Doorstep Pickup</option>
                <option value="dropoff">Direct Donor Drop-off at NGO</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                Preferred Verified NGO (Optional)
              </label>
              <select
                value={form.ngoId}
                onChange={(e) => setForm({ ...form, ngoId: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-3.5 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
              >
                <option value="">Open to any verified NGO</option>
                {ngos.map((ngo) => (
                  <option key={ngo.ngoId} value={ngo.ngoId}>
                    {ngo.organizationName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
              Pickup / Donor Location *
            </label>
            <input
              type="text"
              required
              value={form.pickupAddress}
              onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })}
              placeholder="Street address, landmark, and area"
              className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
              Item Photo (Optional, JPG/PNG/WEBP, max 2 MB)
            </label>
            <label className="mt-1.5 flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-forest/25 bg-cream-light/40 px-4 py-4 hover:bg-soft-green/40">
              <div className="flex items-center gap-3">
                <Upload className="h-5 w-5 text-forest" />
                <span className="text-sm text-charcoal/80">
                  {form.imageName || 'Click to attach an image of your winter bundle'}
                </span>
              </div>
              {form.imageData && <CheckCircle2 className="h-5 w-5 text-emerald-700" />}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="sr-only"
              />
            </label>
            {form.imageData && (
              <img
                src={form.imageData}
                alt="Donation preview"
                className="mt-3 h-36 w-48 rounded-xl border border-forest/15 object-cover"
              />
            )}
          </div>

          <div className="pt-2">
            <Button type="submit" variant="primary" size="lg" disabled={submitting}>
              <PackagePlus className="h-4 w-4" />
              {submitting ? 'Submitting Donation...' : 'Submit Donation'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
