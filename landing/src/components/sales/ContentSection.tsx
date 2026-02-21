'use client';

import { motion } from 'framer-motion';

const ease = [0.22, 1, 0.36, 1] as const;

const blocks = [
  {
    days: '1–5',
    phase: 'FASE I',
    title: 'Fundamentos',
    experts: 'Dra. Elena Martinez · Dr. Marco Villanueva',
    description: 'Comprende como funciona la adiccion digital en el cerebro de tu hijo. Bases neurocientificas y primeros pasos.',
  },
  {
    days: '6–10',
    phase: 'FASE II',
    title: 'Comunicacion',
    experts: 'Dra. Carolina Reyes · Coach David Gutierrez',
    description: 'Tecnicas de comunicacion no violenta y escucha activa. Abre canales de dialogo autentico con tu adolescente.',
  },
  {
    days: '11–15',
    phase: 'FASE III',
    title: 'Salud Digital',
    experts: 'Dr. Esteban Navarro · Dra. Monica Silva',
    description: 'Establece limites saludables sin conflicto. Herramientas practicas para crear un ambiente digital seguro.',
  },
  {
    days: '16–21',
    phase: 'FASE IV',
    title: 'Reconexion',
    experts: 'Coach Victor Ramirez · Henry Orellana',
    description: 'Estrategias avanzadas de reconexion. Crea un plan familiar sostenible para la era digital.',
  },
];

export default function ContentSection() {
  return (
    <section className="relative py-28 sm:py-36 overflow-hidden bg-warm">
      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease }}
          className="text-center mb-12 sm:mb-16"
        >
          <div className="inline-block bg-night/5 text-night/50 text-[11px] font-bold tracking-widest uppercase px-4 py-2 rounded-full mb-6">
            Tu recorrido
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-night mb-4 tracking-tight">
            21 Dias de Expertos
          </h2>
          <p className="text-night/45 max-w-lg mx-auto text-base">
            Por menos de lo que cuesta una pizza, accedes a 21 especialistas que te
            guian dia a dia.
          </p>
        </motion.div>

        {/* Vertical Timeline */}
        <div className="relative pl-8 sm:pl-12">
          {/* Animated vertical line */}
          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 1.2, ease }}
            className="absolute left-3 sm:left-5 top-0 bottom-0 w-[2px] bg-gradient-to-b from-gold via-ember to-gold origin-top"
          />

          <div className="flex flex-col gap-10 sm:gap-14">
            {blocks.map((b, i) => (
              <motion.div
                key={b.phase}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, delay: i * 0.12, ease }}
                className="relative"
              >
                {/* Timeline node */}
                <div className="absolute -left-8 sm:-left-12 top-1 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-warm border-2 border-gold flex items-center justify-center">
                  <span className="text-[10px] sm:text-xs font-bold text-gold">{b.days.split('–')[0]}</span>
                </div>

                {/* Content */}
                <div className="bg-white/60 rounded-xl p-6 sm:p-8 border border-night/[0.04]">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="text-[10px] font-bold tracking-[0.2em] text-gold uppercase">
                      {b.phase}
                    </span>
                    <span className="text-[10px] text-night/25">·</span>
                    <span className="text-[11px] text-night/30 font-medium">
                      Dias {b.days}
                    </span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl text-night mb-2 tracking-tight">
                    {b.title}
                  </h3>

                  <p className="text-xs text-gold/70 font-semibold mb-3">
                    {b.experts}
                  </p>

                  <p className="text-sm sm:text-base text-night/50 leading-relaxed">
                    {b.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
