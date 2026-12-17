import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Package, Building2, Truck } from 'lucide-react';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import DonationTimeline from '../../components/shared/DonationTimeline';
import api from '../../services/api';

export default function DonationDetailsPage() {
  const { id } = useParams();
  const [donation, setDonation] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/donations/${id}`);
        setDonation(data.donation);
        setActivities(data.activities || []);
      } catch (err) {
        setError(err.response?.data?.error || 'Could not load donation details.');
      } finally {
        setLoading(false);
      }
    };
    loadDetails();
  }, [id]);

  if (loading) return <Spinner label="Loading donation journey..." size="lg" />;

  if (error || !donation) {
    return (
      <Card variant="white" className="p-8 text-center">
        <p className="text-sm text-rose-700">{error || 'Donation not found.'}</p>
        <Link to="/donor/donations" className="mt-4 inline-block text-sm font-semibold text-forest underline">
          Back to My Donations
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/donor/donations"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-gold-hover"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Donations
      </Link>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card variant="white" className="p-6 sm:p-7 lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-gold-hover">
                {donation.category}
              </span>
              <h2 className="mt-1 text-2xl font-bold text-forest">{donation.title}</h2>
            </div>
            <StatusBadge status={donation.status} />
          </div>

          <p className="text-sm leading-relaxed text-charcoal/80">{donation.description}</p>

          {donation.imageUrl && (
            <img
              src={donation.imageUrl}
              alt={donation.title}
              className="max-h-64 w-full rounded-2xl border border-forest/10 object-cover"
            />
          )}

          <div className="grid gap-4 rounded-2xl bg-cream-light p-4 sm:grid-cols-2 text-sm">
            <div className="flex items-start gap-2.5">
              <Package className="mt-0.5 h-4 w-4 text-forest shrink-0" />
              <div>
                <p className="text-xs text-charcoal/60">Quantity &amp; Condition</p>
                <p className="font-semibold text-forest">
                  {donation.quantity} item(s) · {donation.condition}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Truck className="mt-0.5 h-4 w-4 text-forest shrink-0" />
              <div>
                <p className="text-xs text-charcoal/60">Delivery Method</p>
                <p className="font-semibold text-forest capitalize">{donation.deliveryMethod}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 sm:col-span-2">
              <MapPin className="mt-0.5 h-4 w-4 text-forest shrink-0" />
              <div>
                <p className="text-xs text-charcoal/60">Pickup Location</p>
                <p className="font-semibold text-forest">{donation.pickupAddress}</p>
              </div>
            </div>

            {donation.ngoName && (
              <div className="flex items-start gap-2.5 sm:col-span-2">
                <Building2 className="mt-0.5 h-4 w-4 text-forest shrink-0" />
                <div>
                  <p className="text-xs text-charcoal/60">Partner NGO</p>
                  <p className="font-semibold text-forest">{donation.ngoName}</p>
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card variant="white" className="p-6 sm:p-7 lg:col-span-5">
          <h3 className="text-lg font-bold text-forest mb-5">Donation Journey</h3>
          <DonationTimeline activities={activities} />
        </Card>
      </div>
    </div>
  );
}
