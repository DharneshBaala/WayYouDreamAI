import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, MessageSquareText } from 'lucide-react';
import { Button, Container } from '@/components/common';

export function FinalCtaSection() {
  return (
    <section className="pb-20 pt-4 sm:pb-24">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative overflow-hidden rounded-[2rem] bg-forest px-6 py-14 text-center text-white shadow-elevated sm:px-12 sm:py-20 dark:bg-[#132925]"
        >
          {/* Subtle decorative gold glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Dream it. Plan it. Live it.
            </span>
            <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight text-white sm:text-5xl">
              Ready to Shape Your Next Journey?
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ivory/85 sm:text-base">
              Build a personalized itinerary with zero sign-up friction. Save, refine, export to PDF,
              and share whenever you are ready.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link to="/plan">
                <Button variant="accent" size="lg">
                  Plan My Trip
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/plan/chat">
                <Button
                  variant="secondary"
                  size="lg"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                >
                  <MessageSquareText className="h-4 w-4" />
                  Try AI Assistant
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
