import { motion } from 'framer-motion';
import { CheckCircle2, Globe2, LockKeyhole, ShieldAlert, Sparkles } from 'lucide-react';
import { Container } from '@/components/common';

const PILLARS = [
  {
    icon: ShieldAlert,
    title: 'Zero Fabricated Business Details',
    description: 'AI drafts travel flow while location providers verify actual venues, addresses, ratings, and hours—and clearly flag unverified suggestions.',
  },
  {
    icon: LockKeyhole,
    title: 'Guest-First Freedom',
    description: 'Experience the full trip wizard, AI planning, and budget tools immediately. Create an account only when saving or sharing permanently.',
  },
  {
    icon: Globe2,
    title: 'Built for Worldwide Travel',
    description: 'No single-country assumptions. Support international destinations, time zones, dietary needs, and ISO currencies seamlessly.',
  },
  {
    icon: Sparkles,
    title: 'You Stay in Full Control',
    description: 'Edit activities directly, drag to reorder, regenerate just one day, or review every proposed AI edit before it touches your saved trip.',
  },
];

const ACCURACY_CHECKLIST = [
  'Deterministic budget math performed in application code',
  'Clear badges distinguishing AI suggestions from verified listings',
  'Server-only AI & Maps secret keys—never leaked to the browser',
  'Free to start, structured cleanly for optional future plans',
];

export function WhyChooseSection() {
  return (
    <section
      id="why-choose"
      className="scroll-mt-20 bg-forest py-20 text-ivory sm:py-24 dark:bg-[#102420]"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="lg:col-span-5"
          >
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
              Why Choose WayYouDream AI
            </span>
            <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl lg:text-[2.75rem]">
              Built for Trust, Clarity, and Calm Journeys
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ivory/80 sm:text-base">
              Most AI travel tools invent hotel names, guess prices, and force sign-ups before you
              see value. WayYouDream AI is engineered differently from the ground up.
            </p>

            <ul className="mt-7 space-y-3">
              {ACCURACY_CHECKLIST.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-ivory/90">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {PILLARS.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.45, delay: index * 0.06, ease: 'easeOut' }}
                  className="rounded-[1.5rem] border border-white/12 bg-white/[0.06] p-6 backdrop-blur-sm"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gold/15 text-gold">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-lg font-semibold text-white">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ivory/75">
                    {pillar.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
