'use client';

import { motion } from 'framer-motion';

const ease = [0.22, 1, 0.36, 1] as const;

const phrases = [
  'No tienes que seguir asi.',
  'Hay un camino.',
  'Y comienza aqui.',
];

export default function TransitionSection() {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center bg-gradient-to-b from-night via-dawn to-warm overflow-hidden">
      {/* Subtle grain */}
      <div className="sales-grain-dark" />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 text-center py-32">
        <div className="flex flex-col gap-10 sm:gap-14">
          {phrases.map((phrase, i) => (
            <motion.p
              key={phrase}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.8, delay: i * 0.2, ease }}
              className={`font-display text-3xl sm:text-5xl leading-snug tracking-tight ${
                i === 0
                  ? 'text-warm/60'
                  : i === 1
                    ? 'text-warm/80'
                    : 'text-night font-bold'
              }`}
            >
              {phrase}
            </motion.p>
          ))}
        </div>
      </div>
    </section>
  );
}
