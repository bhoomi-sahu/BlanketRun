import { Layers, Users, Building2, Bike } from 'lucide-react';
import Container from '../ui/Container';
import SectionHeading from '../ui/SectionHeading';
import { SAMPLE_IMPACT_METRICS } from '../../data/landingData';

const iconMap = {
  blankets: Layers,
  people: Users,
  ngos: Building2,
  volunteers: Bike,
};

export default function ImpactSection({ liveStats = null }) {
  const hasLiveStats = Boolean(liveStats && liveStats.totalDonations > 0);

  const metrics = hasLiveStats
    ? [
        {
          id: 'blankets',
          label: 'Active Donations Logged',
          value: String(liveStats.totalDonations),
          note: 'Live Platform Data',
        },
        {
          id: 'people',
          label: 'Items Pledged',
          value: String(liveStats.totalItems || liveStats.totalDonations),
          note: 'Live Platform Data',
        },
        {
          id: 'ngos',
          label: 'NGO Partners',
          value: String(liveStats.totalNgos),
          note: 'Live Platform Data',
        },
        {
          id: 'volunteers',
          label: 'Registered Volunteers',
          value: String(liveStats.totalVolunteers),
          note: 'Live Platform Data',
        },
      ]
    : SAMPLE_IMPACT_METRICS;

  return (
    <section className="bg-forest forest-grid-pattern py-16 sm:py-20 text-cream">
      <Container>
        <SectionHeading
          eyebrow={hasLiveStats ? 'Live Community Impact' : 'Sample Impact Preview (Demo Data)'}
          title="Every Coat and Blanket Multiplies Warmth"
          subtitle={
            hasLiveStats
              ? 'Aggregated directly from verified BlanketRun donations and partner shelters.'
              : 'Illustrative sample metrics shown for demo preview until live donations are recorded in your local environment.'
          }
          light
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = iconMap[metric.id] || Layers;
            return (
              <div
                key={metric.id}
                className="rounded-2xl border border-cream/15 bg-forest-light/45 p-6 backdrop-blur-xs transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/20 text-gold">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-cream/10 px-2.5 py-1 text-[11px] font-medium text-gold-light">
                    {metric.note}
                  </span>
                </div>
                <p className="mt-5 font-heading text-3xl font-bold text-cream sm:text-4xl">
                  {metric.value}
                </p>
                <p className="mt-1.5 text-sm font-medium text-cream/80">
                  {metric.label}
                </p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
