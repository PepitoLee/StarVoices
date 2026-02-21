'use client';

import { motion } from 'framer-motion';

const ease = [0.22, 1, 0.36, 1] as const;

const benefits = [
  {
    emoji: '🧠',
    title: 'Entender su Cerebro',
    text: 'Comprende como la dopamina digital secuestra la atencion de tu hijo y aprende a contrarrestarlo con ciencia.',
  },
  {
    emoji: '💬',
    title: 'Romper el Silencio',
    text: 'Tecnicas probadas para abrir conversaciones significativas, incluso con adolescentes que "no quieren hablar".',
  },
  {
    emoji: '🛡️',
    title: 'Blindar su Mente',
    text: 'Protege a tu hijo del cyberbullying, contenido toxico y manipulacion algoritmica sin ser el "padre malo".',
  },
  {
    emoji: '❤️',
    title: 'Convertirte en su Heroe',
    text: 'Pasa de ser "el que quita el WiFi" a ser la persona que tu hijo busca cuando necesita ayuda.',
  },
];

export default function BenefitsSection() {
  return (
    <section className="relative py-28 sm:py-36 overflow-hidden bg-warm">
      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease }}
          className="mb-16 sm:mb-20"
        >
          <div className="inline-block bg-night/5 text-night/50 text-[11px] font-bold tracking-widest uppercase px-4 py-2 rounded-full mb-6">
            Transformacion
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-night leading-[1.15] tracking-tight">
            Lo que lograras<br />
            <span className="text-night/35">en 21 dias</span>
          </h2>
        </motion.div>

        {/* Benefits — vertical list */}
        <div className="flex flex-col">
          {benefits.map((b, i) => (
            <motion.div
              key={b.title}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.08, ease }}
              className="flex items-start gap-5 sm:gap-6 py-8 border-b border-night/[0.06] last:border-b-0"
            >
              <span className="text-3xl flex-shrink-0 mt-1">{b.emoji}</span>
              <div>
                <h3 className="font-display text-xl sm:text-2xl text-night mb-2 tracking-tight">
                  {b.title}
                </h3>
                <p className="text-sm sm:text-base text-night/50 leading-relaxed">
                  {b.text}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
