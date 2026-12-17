import { ArrowRight, HeartHandshake, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Container from '../ui/Container';

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-cream warm-grid-pattern py-14 sm:py-20 lg:py-24">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <Badge tone="gold">
              <Sparkles className="h-3.5 w-3.5" />
              Smart Winter Donation &amp; Distribution
            </Badge>

            <h1 className="text-4xl font-extrabold leading-[1.12] text-forest sm:text-5xl lg:text-[3.4rem]">
              Spread Warmth.{' '}
              <span className="relative inline-block text-forest">
                Share Hope.
                <span
                  className="absolute -bottom-1 left-0 h-2.5 w-full rounded-full bg-gold/40 -z-10"
                  aria-hidden="true"
                />
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-charcoal/80 sm:text-lg">
              Your unused winter essentials can bring warmth to someone in need.
              Connect with NGOs and volunteers to make every donation count.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button to="/register?role=donor" variant="primary" size="lg">
                Donate Now
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/register?role=volunteer" variant="outline" size="lg">
                Join as Volunteer
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-forest/10 pt-6 sm:max-w-lg">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-soft-green text-forest">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="text-xs font-medium text-charcoal/80">
                  Verified NGO Shelters
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-soft-green text-forest">
                  <Truck className="h-4 w-4" />
                </span>
                <span className="text-xs font-medium text-charcoal/80">
                  Volunteer Pickups
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-soft-green text-forest">
                  <HeartHandshake className="h-4 w-4" />
                </span>
                <span className="text-xs font-medium text-charcoal/80">
                  Full Status Trail
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl">
              <div className="overflow-hidden rounded-3xl border border-forest/15 bg-forest p-6 text-cream shadow-elevated sm:p-8">
                {/* Custom Winter Warmth Vector Illustration */}
                <div className="relative overflow-hidden rounded-2xl bg-forest-dark/70 p-6 border border-cream/10">
                  <svg
                    viewBox="0 0 520 300"
                    className="h-auto w-full"
                    role="img"
                    aria-label="Illustration of winter blankets, warm jackets, and coordinated volunteer delivery to a shelter"
                  >
                    <defs>
                      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#123D32" />
                        <stop offset="100%" stopColor="#0B2A22" />
                      </linearGradient>
                    </defs>
                    <rect width="520" height="300" rx="18" fill="url(#skyGrad)" />
                    {/* Subtle winter stars */}
                    <circle cx="70" cy="48" r="2.5" fill="#F5EEDC" opacity="0.6" />
                    <circle cx="145" cy="34" r="2" fill="#D69B55" opacity="0.8" />
                    <circle cx="290" cy="42" r="2.5" fill="#F5EEDC" opacity="0.5" />
                    <circle cx="430" cy="54" r="3" fill="#D69B55" opacity="0.7" />
                    <circle cx="470" cy="95" r="2" fill="#F5EEDC" opacity="0.5" />
                    {/* Warm Crescent */}
                    <circle cx="445" cy="65" r="22" fill="#D69B55" opacity="0.22" />
                    <circle cx="445" cy="65" r="14" fill="#D69B55" opacity="0.85" />

                    {/* Rolling winter ground */}
                    <path
                      d="M0 242 Q140 212 270 236 T520 228 L520 300 L0 300 Z"
                      fill="#1B5244"
                    />
                    <path
                      d="M0 262 Q180 240 340 262 T520 255 L520 300 L0 300 Z"
                      fill="#F5EEDC"
                      opacity="0.14"
                    />

                    {/* Cozy Shelter Building */}
                    <rect x="335" y="138" width="130" height="96" rx="10" fill="#F5EEDC" />
                    <path d="M322 145 L400 94 L478 145 Z" fill="#D69B55" />
                    <rect x="382" y="176" width="36" height="58" rx="6" fill="#123D32" />
                    <rect x="350" y="158" width="22" height="22" rx="4" fill="#D69B55" opacity="0.9" />
                    <rect x="428" y="158" width="22" height="22" rx="4" fill="#D69B55" opacity="0.9" />

                    {/* Folded Blanket Stack Box (Donor Hub) */}
                    <rect x="48" y="158" width="112" height="82" rx="12" fill="#FAF6EC" />
                    <rect x="60" y="172" width="88" height="16" rx="6" fill="#D69B55" />
                    <rect x="60" y="194" width="88" height="16" rx="6" fill="#123D32" />
                    <rect x="60" y="216" width="88" height="14" rx="6" fill="#26332E" opacity="0.7" />
                    <text
                      x="104"
                      y="146"
                      textAnchor="middle"
                      fill="#F5EEDC"
                      fontSize="12"
                      fontWeight="600"
                      fontFamily="Poppins, sans-serif"
                    >
                      Winter Bundle
                    </text>

                    {/* Route Path from Donor Bundle to Shelter */}
                    <path
                      d="M168 198 C215 162, 275 162, 326 196"
                      stroke="#D69B55"
                      strokeWidth="3.5"
                      strokeDasharray="7 6"
                      fill="none"
                      strokeLinecap="round"
                    />
                    {/* Delivery Pin */}
                    <circle cx="248" cy="171" r="16" fill="#D69B55" />
                    <path
                      d="M242 171 L246 175 L255 166"
                      stroke="#0B2A22"
                      strokeWidth="2.8"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                {/* Clear Illustrative Workflow Preview Footer */}
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-forest-light/60 p-3.5 border border-cream/10">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">
                      Step 1 · Donate
                    </p>
                    <p className="mt-1 text-sm font-semibold text-cream">
                      List Warm Items
                    </p>
                  </div>
                  <div className="rounded-xl bg-forest-light/60 p-3.5 border border-cream/10">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">
                      Step 2 · Match
                    </p>
                    <p className="mt-1 text-sm font-semibold text-cream">
                      NGO Reviews &amp; Accepts
                    </p>
                  </div>
                  <div className="rounded-xl bg-forest-light/60 p-3.5 border border-cream/10">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">
                      Step 3 · Deliver
                    </p>
                    <p className="mt-1 text-sm font-semibold text-cream">
                      Tracked to Shelter
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
