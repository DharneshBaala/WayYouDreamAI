import { motion } from 'framer-motion';
import { Info, Quote } from 'lucide-react';
import { Badge, Container } from '@/components/common';
import { SAMPLE_TESTIMONIALS } from '@/data/landingData';

export function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      className="border-y border-border bg-surface/65 py-20 sm:py-24"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="accent" className="mb-4">
            <Info className="h-3.5 w-3.5" />
            Sample Testimonials · Placeholder Content
          </Badge>
          <h2 className="text-3xl font-semibold text-ink sm:text-4xl">
            How Travellers Experience WayYouDream AI
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            The quotes below are illustrative sample personas showing target traveller scenarios.
            They will be replaced with genuine verified traveller reviews after launch.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {SAMPLE_TESTIMONIALS.map((item, index) => (
            <motion.figure
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.45, delay: index * 0.06, ease: 'easeOut' }}
              className="flex flex-col rounded-[1.5rem] border border-border bg-surface p-6 shadow-subtle"
            >
              <Quote className="h-6 w-6 text-gold" strokeWidth={1.6} />
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                “{item.quote}”
              </blockquote>
              <figcaption className="mt-6 border-t border-border pt-4">
                <p className="text-sm font-semibold text-ink">{item.author}</p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {item.role} · {item.trip}
                </p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
