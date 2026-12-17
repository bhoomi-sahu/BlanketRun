import { useEffect, useState } from 'react';
import { ShieldCheck, XCircle } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import api from '../../services/api';

export default function NgoVerificationPage() {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/ngos');
      setNgos(data.ngos || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateVerification = async (ngoId, verificationStatus) => {
    setBusyId(ngoId);
    try {
      await api.patch(`/admin/ngos/${ngoId}/verify`, { verificationStatus });
      await load();
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner label="Loading NGO accounts..." size="lg" />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-forest">NGO Verification</h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Explicitly verify partner NGOs before allowing them to accept donations. Unverified NGOs are clearly marked.
        </p>
      </div>

      {ngos.length === 0 ? (
        <EmptyState
          title="No NGO accounts registered"
          description="Registered NGO organizations will appear here for verification review."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {ngos.map((ngo) => (
            <Card key={ngo.ngoId} variant="white" className="p-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-bold text-forest">{ngo.organizationName}</h3>
                  <StatusBadge status={ngo.verificationStatus} />
                </div>
                <p className="mt-2 text-sm text-charcoal/75">{ngo.description}</p>
                <p className="mt-2 text-xs text-charcoal/65">
                  Address: {ngo.address} · Contact: {ngo.contact}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-forest/10 pt-4">
                {ngo.verificationStatus !== 'Verified' && (
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={busyId === ngo.ngoId}
                    onClick={() => updateVerification(ngo.ngoId, 'Verified')}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Approve &amp; Verify
                  </Button>
                )}
                {ngo.verificationStatus !== 'Rejected' && (
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={busyId === ngo.ngoId}
                    onClick={() => updateVerification(ngo.ngoId, 'Rejected')}
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
