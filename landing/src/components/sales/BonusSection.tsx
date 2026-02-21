'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const ease = [0.22, 1, 0.36, 1] as const;

function AnimatedValue({ target }: { target: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let frame: number;
    const duration = 1500;
    const start = performance.now();
    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return <>${count}</>;
}

const bonuses = [
  {
    title: 'Contrato Familiar de Tecnologia',
    format: 'PDF Interactivo',
    value: '$27',
    numericValue: 27,
    description: 'Un acuerdo familiar personalizable que establece reglas claras sobre el uso de tecnologia. Diseñado por psicologos para generar compromiso real.',
    iconPath: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  },
  {
    title: 'Guia de Desintoxicacion de Fin de Semana',
    format: 'PDF con Actividades',
    value: '$19',
    numericValue: 19,
    description: 'Plan paso a paso para un fin de semana completo sin pantallas. Incluye 15 actividades probadas que tus hijos realmente disfrutaran.',
    iconPath: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  },
];

export default function BonusSection() {
  return (
    <section className="relative py-28 sm:py-36 overflow-hidden bg-warm">
      {/* Gold glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-gold/[0.04] rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            whileInView={{ scale: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2, ease }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold/15 to-ember/10 border border-gold/15 flex items-center justify-center mx-auto mb-6"
          >
            <svg className="w-8 h-8 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
            </svg>
          </motion.div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-night mb-3 tracking-tight">
            Si ordenas hoy, recibes{' '}
            <span className="text-gold italic">gratis</span>
          </h2>
          <p className="text-night/45 text-base">
            Bonos exclusivos valorados en $46 — incluidos sin costo adicional.
          </p>
        </motion.div>

        {/* Bonus cards */}
        <div className="grid sm:grid-cols-2 gap-6 lg:gap-8 mb-12">
          {bonuses.map((b, i) => (
            <motion.div
              key={b.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.12, ease }}
              className="group relative bg-white/80 border border-night/[0.04] rounded-2xl p-7 sm:p-8 hover:border-gold/20 transition-colors duration-500"
            >
              {/* Free badge */}
              <div className="absolute -top-3 right-6">
                <div className="bg-ember text-white text-[10px] font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-lg shadow-ember/20">
                  Gratis
                </div>
              </div>

              {/* Icon */}
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold/15 to-gold/5 flex items-center justify-center mb-5">
                <svg className="w-6 h-6 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={b.iconPath} />
                </svg>
              </div>

              <h3 className="font-display text-lg sm:text-xl text-night mb-1.5 tracking-tight pr-12">
                {b.title}
              </h3>

              <p className="text-xs text-night/35 mb-4">
                {b.format} — Valor{' '}
                <span className="line-through text-night/25">{b.value}</span>
              </p>

              <p className="text-sm text-night/50 leading-relaxed">
                {b.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Animated total value */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease }}
          className="text-center"
        >
          <p className="text-night/40 text-sm">
            Valor total de los bonos:{' '}
            <span className="font-bold text-night/60 text-base line-through">
              <AnimatedValue target={46} />
            </span>
            {' '}— <span className="text-ember font-bold">GRATIS</span> con tu compra hoy
          </p>
        </motion.div>
      </div>
    </section>
  );
}
