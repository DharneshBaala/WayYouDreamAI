import { motion } from 'framer-motion';
import {
  BadgeCheck,
  CalendarRange,
  FileDown,
  MessageCircleHeart,
  Share2,
  Wallet,
} from 'lucide-react';
import { Container } from '@/components/common';

const FEATURES = [
  {
    icon: CalendarRange,
    title: 'Realistic Day-by-Day Schedules',
    description: 'Morning, afternoon, and evening blocks paced with sensible travel times, meal breaks, and local rhythm—never rushed checklists.',
  },
  {
    icon: MessageCircleHeart,
    title: 'Conversational AI Editing',
    description: 'Ask to swap restaurants, lower costs, add adventure days, or shift dietary needs. Review every proposed update before saving.',
  },
  {
    icon: BadgeCheck,
    title: 'Verified Stays & Dining',
    description: 'Cross-check hotels, restaurants, ratings, and opening hours with Google Places—always separating verified listings from AI suggestions.',
  },
  {
    icon: Wallet,
    title: 'Deterministic Budget Planner',
    description: 'Track accommodation, food, transit, activities, and shopping across international ISO currencies with code-verified calculations.',
  },
  {
    icon: FileDown,
    title: 'Print-Ready PDF Export',
    description: 'Export clean, magazine-styled trip booklets with daily schedules, stays, travel tips, and budget breakdowns for offline travel.',
  },
  {
    icon: Share2,
    title: 'Private & Shareable Links',
    description: 'Generate read-only share links backed by hashed tokens, optional expiry dates, and instant revocation without exposing account info.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-20 py-20 sm:py-24">
      <Container>
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-ink dark:text-gold">
            Platform Capabilities
          </span>
          <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl lg:text-[2.75rem]">
            Everything Serious Travellers Need in One Calm Workspace
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
            Built as a cohesive travel-planning product—not a generic chat box glued to static text.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.4, delay: index * 0.04, ease: 'easeOut' }}
                className="rounded-[1.5rem] border border-border bg-surface p-6 shadow-subtle transition-colors hover:border-border-strong"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent-ink dark:text-gold">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="text-xl font-semibold text-ink">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
