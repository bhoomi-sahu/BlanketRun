import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, HeartHandshake, Globe, Share2 } from 'lucide-react';
import BrandLogo from './BrandLogo';
import Container from '../ui/Container';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-forest-dark text-cream">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo light />
            <p className="text-sm leading-relaxed text-cream/75">
              BlanketRun connects generous winter donors, verified NGOs, and local volunteers
              so blankets, coats, and thermal essentials reach shelters quickly and transparently.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-forest-light/60 px-3 py-1.5 text-xs font-medium text-gold-light">
              <HeartHandshake className="h-3.5 w-3.5 text-gold" />
              Spread Warmth. Share Hope.
            </div>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-gold">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/80">
              <li>
                <Link to="/about" className="hover:text-gold transition-colors">
                  About BlanketRun
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-gold transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-gold transition-colors">
                  Donation Categories
                </Link>
              </li>
              <li>
                <Link to="/ngos" className="hover:text-gold transition-colors">
                  NGO Directory
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-gold transition-colors">
                  Join as Donor / Volunteer
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-gold">
              Contact Dispatch
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-cream/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>Bhopal, Madhya Pradesh, India</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold" />
                <a href="mailto:blanketrun.team@gmail.com" className="hover:text-gold">
                  blanketrun.team@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold" />
                <a href="tel:+917224014511" className="hover:text-gold">
                  call - 7224014511
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-gold">
              Community & Updates
            </h3>
            <p className="mt-4 text-sm text-cream/75">
              Follow winter dispatch drives, shelter urgency notices, and volunteer coordination milestones.
            </p>
            <div className="mt-4 flex items-center gap-3">
              <Link
                to="/contact"
                aria-label="Community updates"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-cream/15 bg-forest text-cream hover:border-gold hover:text-gold transition-colors"
              >
                <Globe className="h-4 w-4" />
              </Link>
              <Link
                to="/ngos"
                aria-label="Partner NGO network"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-cream/15 bg-forest text-cream hover:border-gold hover:text-gold transition-colors"
              >
                <Share2 className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-cream/10 pt-6 text-xs text-cream/60 sm:flex-row">
          <p>© {year} BlanketRun — Smart Winter Donation & Distribution Platform.</p>
          <p>Built with transparent role-based workflows for Donors, NGOs, and Volunteers.</p>
        </div>
      </Container>
    </footer>
  );
}
