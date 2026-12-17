import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import ProfileSettingsPage from '../shared/ProfileSettingsPage';

export default function NgoProfilePage() {
  const { ngoProfile } = useAuth();

  return (
    <div className="space-y-8">
      <div className="mx-auto max-w-2xl">
        <Card variant="white" className="p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-forest">
              {ngoProfile?.organizationName || 'Organization Profile'}
            </h2>
            <StatusBadge status={ngoProfile?.verificationStatus || 'Pending Verification'} />
          </div>
          <p className="text-sm text-charcoal/75">
            {ngoProfile?.description || 'Registered BlanketRun NGO partner.'}
          </p>
          <div className="grid gap-3 rounded-xl bg-cream-light p-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-charcoal/60">Shelter Address</p>
              <p className="font-semibold text-forest">{ngoProfile?.address}</p>
            </div>
            <div>
              <p className="text-xs text-charcoal/60">Contact</p>
              <p className="font-semibold text-forest">{ngoProfile?.contact}</p>
            </div>
          </div>
        </Card>
      </div>

      <ProfileSettingsPage />
    </div>
  );
}
