import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { skills } from '../data/profile';
import { Reveal, Section } from './ui';
import { TechIcon } from './TechIcon';

const pad = (n: number) => String(n).padStart(2, '0');

export const Skills: React.FC<{ index: string }> = ({ index }) => {
  const [active, setActive] = useState(0);
  const group = skills[active];

  return (
    <Section
      id="skills"
      index={index}
      label="Skills"
      variant="pink"
      title={
        <>
          The tools I <em className="text-accent">build</em> with.
        </>
      }
    >
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <Reveal>
          <p className="mb-6 font-serif text-5xl leading-none sm:text-6xl">
            {pad(active + 1)}
            <span className="ml-2 text-xl text-white/50">/ {pad(skills.length)}</span>
          </p>
          <div role="tablist" aria-label="Skill categories" className="flex flex-wrap gap-x-6 gap-y-3 lg:flex-col lg:gap-3">
            {skills.map((g, i) => (
              <button
                key={g.label}
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={`w-fit text-left font-serif text-2xl leading-tight transition-colors sm:text-3xl ${
                  i === active ? 'text-white' : 'text-white/45 hover:text-white/80'
                }`}
              >
                {i === active && <span className="mr-2 text-accent">✦</span>}
                {g.label}
              </button>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="rounded-3xl bg-white/10 p-6 ring-1 ring-white/20 sm:p-9">
            <AnimatePresence mode="wait">
              <motion.div
                key={group.label}
                role="tabpanel"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                <h3 className="mb-6 font-serif text-3xl leading-tight sm:text-4xl">{group.label}</h3>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="group flex items-center gap-3.5 rounded-2xl bg-white/5 px-4 py-3 ring-1 ring-white/15 transition-colors hover:bg-white/15"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 p-2 text-white ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-110">
                        <TechIcon name={item} className="size-5" />
                      </span>
                      <span className="text-base font-medium sm:text-lg">{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </Section>
  );
};
