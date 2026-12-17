import { ShieldCheck, HeartHandshake, Truck, Users, ArrowRight } from 'lucide-react';
import Container from '../../components/ui/Container';
import SectionHeading from '../../components/ui/SectionHeading';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const pillars = [
  {
    icon: HeartHandshake,
    title: 'Dignified Winter Giving',
    description:
      'Donors list clean, wearable blankets, jackets, and winter essentials matched directly to active shelter needs rather than random drop-offs.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified NGO Accountability',
    description:
      'Admins review and verify NGO registrations explicitly so donors and volunteers always know which shelters are verified versus pending review.',
  },
  {
    icon: Truck,
    title: 'Coordinated Volunteer Logistics',
    description:
      'Local volunteers accept pickup tasks, update collection progress in real time, and complete verified handoffs at partner NGO hubs.',
  },
  {
    icon: Users,
    title: 'Complete End-to-End Visibility',
    description:
      'Every donation carries a timestamped activity trail from Pending to Completed, eliminating uncertainty after you give.',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-cream py-14 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="Our Mission"
          title="Making Winter Relief Transparent, Fast, and Human"
          subtitle="Every winter, households hold unused blankets and coats while shelters face urgent shortages. BlanketRun bridges that gap with structured coordination."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} variant="white" className="p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-soft-green text-forest">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-forest">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-charcoal/80">
                  {item.description}
                </p>
              </Card>
            );
          })}
        </div>

        <Card variant="forest" className="mt-14 p-8 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-3">
              <h3 className="text-2xl font-bold text-cream">
                Four Connected Roles. One Shared Winter Goal.
              </h3>
              <p className="text-sm leading-relaxed text-cream/80 sm:text-base">
                Donors contribute essentials, NGOs publish real winter shortages and confirm receipt,
                Volunteers bridge last-mile pickups, and Admins safeguard trust through verification and monitoring.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap gap-3 lg:justify-end">
              <Button to="/register" variant="primary" size="md">
                Join BlanketRun
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/how-it-works" variant="outline-light" size="md">
                See Workflow
              </Button>
            </div>
          </div>
        </Card>
      </Container>
    </div>
  );
}
