import { MapPin, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import Container from '../ui/Container';
import SectionHeading from '../ui/SectionHeading';
import Card from '../ui/Card';
import StatusBadge from '../ui/StatusBadge';
import Button from '../ui/Button';
import { SAMPLE_NGOS } from '../../data/landingData';

export default function NGOSection({ ngos = null }) {
  const list = ngos && ngos.length > 0 ? ngos.slice(0, 3) : SAMPLE_NGOS;
  const showingSample = !(ngos && ngos.length > 0);

  return (
    <section className="bg-cream py-16 sm:py-22">
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow={showingSample ? 'Partner Shelters (Sample Demo)' : 'Verified & Active Partners'}
            title="NGOs Coordinating Winter Relief"
            subtitle="Organizations post real winter item needs so donors give what matters most, and admins verify NGO authenticity."
          />
          <Button to="/ngos" variant="outline" size="md">
            View NGO Directory
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {list.map((ngo) => {
            const isVerified = ngo.verificationStatus === 'Verified';
            return (
              <Card key={ngo.id || ngo.ngoId} variant="white" hover className="p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <StatusBadge status={ngo.verificationStatus || 'Pending Verification'} />
                    {ngo.isDemo && (
                      <span className="text-[11px] font-medium text-charcoal/55">
                        Demo Data
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-forest">
                    {ngo.organizationName}
                  </h3>

                  <p className="mt-2 flex items-center gap-1.5 text-sm text-charcoal/70">
                    <MapPin className="h-4 w-4 shrink-0 text-gold-hover" />
                    <span>{ngo.location || ngo.address}</span>
                  </p>

                  <div className="mt-4 rounded-xl bg-soft-green/70 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-forest/75">
                      Current Winter Needs
                    </p>
                    <p className="mt-1 text-sm font-medium text-forest">
                      {ngo.requirements || ngo.description || 'Blankets, Jackets & Thermal Kits'}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 text-xs text-charcoal/70">
                  {isVerified ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      <span>Admin verified partner shelter</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4 text-amber-700" />
                      <span>Awaiting admin verification review</span>
                    </>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
