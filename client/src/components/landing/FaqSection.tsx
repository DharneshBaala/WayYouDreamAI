import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { Container } from '@/components/common';
import { FAQ_ITEMS } from '@/data/landingData';
import { cn } from '@/utils/cn';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section id="faq" className="scroll-mt-20 py-20 sm:py-24">
      <Container className="max-w-4xl">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-ink dark:text-gold">
            Frequently Asked Questions
          </span>
          <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl">
            Clear Answers Before You Depart
          </h2>
        </div>

        <div className="mt-10 divide-y divide-border overflow-hidden rounded-[1.5rem] border border-border bg-surface shadow-subtle">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `${item.id}-panel`;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-canvas/50"
                >
                  <span className="font-serif text-lg font-semibold text-ink sm:text-xl">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      'h-5 w-5 shrink-0 text-ink-muted transition-transform duration-200',
                      isOpen && 'rotate-180 text-accent-ink dark:text-gold',
                    )}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-5 text-sm leading-relaxed text-ink-secondary">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
