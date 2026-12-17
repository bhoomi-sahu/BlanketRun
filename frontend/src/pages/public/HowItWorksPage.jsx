import { CheckCircle2, ArrowRight } from 'lucide-react';
import Container from '../../components/ui/Container';
import SectionHeading from '../../components/ui/SectionHeading';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import HowItWorksSection from '../../components/landing/HowItWorksSection';

const journeySteps = [
  {
    phase: 'Donor Action',
    title: 'Submit Donation Offer',
    detail: 'Donor logs in, enters item title, category, quantity, condition, pickup address, and optional image. Status starts as Pending.',
  },
  {
    phase: 'NGO Review',
    title: 'Accept & Match Demand',
    detail: 'Verified NGOs review incoming offers against current winter needs and accept or reject the pledge. Accepted offers move to Approved.',
  },
  {
    phase: 'Dispatch',
    title: 'Volunteer Assignment',
    detail: 'NGO assigns an available volunteer or a volunteer claims an open pickup task. Status transitions through Assigned and Pickup Scheduled.',
  },
  {
    phase: 'Collection',
    title: 'Doorstep Pickup & Transit',
    detail: 'Volunteer collects the winter items from the donor and marks the bundle Picked Up and Out for Delivery.',
  },
  {
    phase: 'Completion',
    title: 'NGO Receipt Confirmation',
    detail: 'Volunteer marks the bundle Delivered; the receiving NGO confirms receipt, setting the donation to Completed with full timeline history.',
  },
];

export default function HowItWorksPage() {
  return (
    <div className="bg-cream">
      <HowItWorksSection />

      <section className="bg-cream-light py-14 sm:py-20 border-t border-forest/10">
        <Container>
          <SectionHeading
            eyebrow="End-to-End Lifecycle"
            title="Every Handoff Tracked With Timestamped Activity"
            subtitle="Strict status transitions prevent unauthorized edits while keeping donors, NGOs, and volunteers aligned."
          />

          <div className="mt-12 space-y-4 max-w-4xl mx-auto">
            {journeySteps.map((item, index) => (
              <Card key={item.title} variant="white" className="p-6 flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-forest text-gold font-heading font-bold text-lg">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gold-hover">
                    {item.phase}
                  </span>
                  <h3 className="text-lg font-bold text-forest">{item.title}</h3>
                  <p className="mt-1 text-sm text-charcoal/75">{item.detail}</p>
                </div>
                <CheckCircle2 className="hidden h-5 w-5 shrink-0 text-emerald-700 sm:block" />
              </Card>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Button to="/register?role=donor" variant="primary" size="lg">
              Create Your First Donation
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Container>
      </section>
    </div>
  );
}
