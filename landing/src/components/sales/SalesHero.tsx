'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

const ease = [0.22, 1, 0.36, 1] as const;

export default function SalesHero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-night">
      {/* Dark grain texture */}
      <div className="sales-grain-dark" />

      {/* Decorative glow orb */}
      <div className="glow-orb w-[500px] h-[500px] top-1/4 left-1/2 -translate-x-1/2" />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 text-center pt-32 pb-24">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="mb-10"
        >
          <span className="text-[11px] font-bold tracking-[0.3em] uppercase text-gold">
            Para padres que no se rinden
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease }}
          className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl leading-[1.08] text-warm mb-7 tracking-tight"
        >
          Las pantallas te{' '}
          <span className="italic text-ember">robaron</span>{' '}
          a tu hijo.
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease }}
          className="font-display text-xl sm:text-2xl text-warm/50 mb-12 max-w-xl mx-auto leading-relaxed"
        >
          Recuperalo en 21 dias con ciencia.
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35, ease }}
          className="flex flex-col items-center gap-5"
        >
          <Link
            href="/auth/magic"
            className="group relative btn-cta-ember rounded-2xl px-8 py-5 text-base sm:text-lg font-bold text-white shadow-[0_8px_30px_rgba(232,115,74,0.3)] hover:shadow-[0_12px_40px_rgba(232,115,74,0.5)] transition-all duration-300 hover:scale-[1.02]"
          >
            {/* Shimmer */}
            <span className="absolute inset-0 overflow-hidden rounded-2xl">
              <span className="absolute inset-0 -translate-x-full animate-[ember-shimmer_3s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            </span>
            <span className="relative z-10 flex items-center gap-3">
              COMENZAR MI TRANSFORMACION — $17
              <motion.span
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </motion.span>
            </span>
          </Link>

          {/* Trust pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex items-center gap-4 text-xs text-warm/30"
          >
            <span>Acceso inmediato</span>
            <span className="text-warm/15">·</span>
            <span>Garantia 7 dias</span>
            <span className="text-warm/15">·</span>
            <span>Pago unico</span>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-20"
        >
          <motion.svg
            className="w-6 h-6 text-warm/20 mx-auto"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
            animate={{ y: [0, 6, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </motion.svg>
        </motion.div>
      </div>
    </section>
  );
}
