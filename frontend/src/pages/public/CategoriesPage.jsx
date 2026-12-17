import { Check, AlertCircle } from 'lucide-react';
import Container from '../../components/ui/Container';
import SectionHeading from '../../components/ui/SectionHeading';
import Card from '../../components/ui/Card';
import DonationCategoriesSection from '../../components/landing/DonationCategoriesSection';

const checklist = [
  'Freshly washed, dry, and free of dampness or mold.',
  'Zippers, buttons, and seams intact for immediate outdoor wear.',
  'Folded and labeled by size or category when donating multiple items.',
  'Pairs of socks and shoes tied or bundled together.',
];

export default function CategoriesPage() {
  return (
    <div className="bg-cream">
      <DonationCategoriesSection />

      <section className="bg-cream py-14 sm:py-18">
        <Container>
          <div className="grid gap-8 lg:grid-cols-2 items-start">
            <Card variant="white" className="p-7">
              <SectionHeading
                align="left"
                eyebrow="Quality Checklist"
                title="Preparing Your Winter Donation"
                subtitle="Clean, ready-to-wear items help NGO teams distribute warmth immediately without sorting delays."
              />
              <ul className="mt-6 space-y-3">
                {checklist.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-charcoal/85">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-soft-green text-forest">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card variant="soft" className="p-7">
              <div className="flex items-center gap-3 text-forest">
                <AlertCircle className="h-6 w-6 text-gold-hover" />
                <h3 className="text-xl font-bold">Pickup &amp; Drop-Off Flexibility</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-charcoal/80">
                When creating a donation on BlanketRun, choose whether you prefer doorstep volunteer pickup or direct drop-off at a partner NGO hub. Verified NGOs review all incoming pledges and coordinate scheduling right inside the platform.
              </p>
            </Card>
          </div>
        </Container>
      </section>
    </div>
  );
}
