import { Compass } from 'lucide-react';
import Container from '../../components/ui/Container';
import Button from '../../components/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="bg-cream py-24">
      <Container className="text-center">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-soft-green text-forest">
          <Compass className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-4xl font-bold text-forest">Page Not Found</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-charcoal/75">
          The page you are looking for has moved or does not exist. Return to the BlanketRun home page to continue.
        </p>
        <div className="mt-7">
          <Button to="/" variant="primary" size="md">
            Back to Home
          </Button>
        </div>
      </Container>
    </div>
  );
}
