import { motion } from 'framer-motion';
import { Calculator, MessageSquareText, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { Container } from '@/components/common';

const STEPS = [
  {
    number: '01',
    icon: SlidersHorizontal,
    title: 'Share your travel style',
    description: 'Set your destination, dates, travellers, budget in any ISO currency, dietary needs, and pace—no login required.',
  },
  {
    number: '02',
    icon: MessageSquareText,
    title: 'Generate or converse with AI',
    description: 'Build a complete multi-day schedule instantly or refine ideas interactively with a context-aware travel assistant.',
  },
  {
    number: '03',
    icon: ShieldCheck,
    title: 'Verify real places & routes',
    description: 'We ground suggested attractions, stays, and restaurants with location providers and separate verified details from estimates.',
  },
  {
    number: '04',
    icon: Calculator,
    title: 'Track budgets, save & share',
    description: 'Review deterministic expense breakdowns, save to your account when ready, export a polished PDF, or share a secure link.',
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-y border-border bg-surface/65 py-20 sm:py-24"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-ink dark:text-gold">
            How It Works
          </span>
          <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl lg:text-[2.75rem]">
            From Spark of an Idea to a Realistic Itinerary
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
            Designed like a travel studio—combining editorial pacing with structured validation and
            transparent budgeting.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: index * 0.06, ease: 'easeOut' }}
                className="relative flex flex-col rounded-[1.5rem] border border-border bg-surface p-6 shadow-subtle"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-forest dark:text-gold">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <span className="font-serif text-2xl font-semibold text-border-strong">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
