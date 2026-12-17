import { ArrowRight, BedDouble, Shirt, Wind, Sparkles, Footprints } from 'lucide-react';
import { Link } from 'react-router-dom';
import Container from '../ui/Container';
import SectionHeading from '../ui/SectionHeading';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { CATEGORY_SHOWCASE } from '../../data/landingData';

const categoryIcons = {
  Blankets: BedDouble,
  Jackets: Wind,
  Sweaters: Shirt,
  'Winter clothes': Sparkles,
  Shoes: Footprints,
};

export default function DonationCategoriesSection() {
  return (
    <section className="bg-cream-light py-16 sm:py-22 border-y border-forest/10">
      <Container>
        <SectionHeading
          eyebrow="Essential Categories"
          title="What You Can Donate This Winter"
          subtitle="Clean, wearable winter essentials prioritized by partner shelters and outreach teams."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_SHOWCASE.map((cat) => {
            const Icon = categoryIcons[cat.id] || Sparkles;
            return (
              <Card key={cat.id} variant="white" hover className="flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-soft-green text-forest">
                      <Icon className="h-6 w-6" />
                    </div>
                    <Badge tone="gold">{cat.tag}</Badge>
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-forest">{cat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-forest/10 pt-4">
                  <p className="text-xs font-medium text-charcoal/65">{cat.impactUnit}</p>
                  <Link
                    to={`/register?role=donor&category=${encodeURIComponent(cat.id)}`}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-gold-hover transition-colors"
                  >
                    Donate {cat.title}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
