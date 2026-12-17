import { PackagePlus, Handshake, Truck } from 'lucide-react';
import Container from '../ui/Container';
import SectionHeading from '../ui/SectionHeading';
import Card from '../ui/Card';
import { HOW_IT_WORKS_STEPS } from '../../data/landingData';

const stepIcons = [PackagePlus, Handshake, Truck];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-cream py-16 sm:py-22">
      <Container>
        <SectionHeading
          eyebrow="Simple 3-Step Workflow"
          title="How BlanketRun Works"
          subtitle="From closet shelf to community shelter, every handoff is coordinated, verified, and visible."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((item, idx) => {
            const Icon = stepIcons[idx] || PackagePlus;
            return (
              <Card key={item.step} variant="white" hover className="p-7 relative overflow-hidden">
                <span className="absolute right-6 top-5 font-heading text-5xl font-extrabold text-soft-green select-none">
                  {item.step}
                </span>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-forest text-gold">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-6 text-xl font-bold text-forest">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm font-semibold text-gold-hover">
                  {item.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/75">
                  {item.description}
                </p>
              </Card>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
