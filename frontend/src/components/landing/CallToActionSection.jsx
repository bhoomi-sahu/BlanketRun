import { ArrowRight, Heart } from 'lucide-react';
import Container from '../ui/Container';
import Button from '../ui/Button';

export default function CallToActionSection() {
  return (
    <section className="bg-cream-light py-16 sm:py-20">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-forest px-6 py-12 text-center text-cream shadow-elevated sm:px-12 sm:py-16">
          <div className="mx-auto max-w-2xl">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/20 text-gold">
              <Heart className="h-6 w-6" />
            </span>
            <h2 className="mt-5 text-3xl font-bold tracking-tight text-cream sm:text-4xl">
              One Donation Can Make Someone&apos;s Winter Warmer.
            </h2>
            <p className="mt-4 text-base text-cream/80 sm:text-lg">
              Create your account in seconds as a Donor, NGO Partner, or Volunteer and track every winter item from pledge to safe delivery.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Button to="/register?role=donor" variant="primary" size="lg">
                Start Donating
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/register?role=ngo" variant="outline-light" size="lg">
                Register an NGO
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
