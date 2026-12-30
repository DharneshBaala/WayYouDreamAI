import { motion } from 'framer-motion';
import { Compass, Heart, Users } from 'lucide-react';
import { Container } from '@/components/common';

const TRAVELLER_JOURNEYS = [
  {
    id: 'solo',
    icon: Compass,
    title: 'Solo Cultural Explorers',
    journey: 'Kyoto, Japan',
    description:
      'Skip juggling twelve browser tabs and spreadsheets. Build a calm, realistically paced schedule with rail transfers, morning shrines, and quiet neighbourhood dining in minutes.',
  },
  {
    id: 'couples',
    icon: Heart,
    title: 'Couples & Romantic Escapes',
    journey: 'Amalfi Coast, Italy',
    description:
      'Adjust budgets, swap restaurants, or tailor vegetarian and dietary preferences effortlessly with the conversational assistant—without rebuilding your entire itinerary.',
  },
  {
    id: 'families',
    icon: Users,
    title: 'Families & Small Groups',
    journey: 'Queenstown, New Zealand',
    description:
      'Balance drive times, kid-friendly pacing, and transparent per-person cost breakdowns with clear labels separating AI suggestions from Google Places-verified listings.',
  },
];

export function TestimonialsSection() {
  return (
    <section
      id="travellers"
      className="border-y border-border bg-surface/65 py-20 sm:py-24"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-ink dark:text-gold">
            Built For Every Traveller
          </span>
          <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl">
            How Travellers Experience WayYouDream AI
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
            Designed around real journeys—whether you are planning a quiet solo retreat, a
            coastal honeymoon, or a multi-day family adventure.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {TRAVELLER_JOURNEYS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: index * 0.06, ease: 'easeOut' }}
                className="flex flex-col rounded-[1.5rem] border border-border bg-surface p-6 shadow-subtle"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent-ink dark:text-gold">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-accent-ink dark:text-gold">
                  {item.journey}
                </p>
                <h3 className="mt-1 font-serif text-xl font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-secondary">
                  {item.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
