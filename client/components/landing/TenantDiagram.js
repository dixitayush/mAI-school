"use client";

import { motion } from "framer-motion";
import { Lock, School } from "lucide-react";

const schools = [
  { name: "Greenfield High", slug: "greenfield", color: "#5b8def" },
  { name: "Riverside International", slug: "riverside", color: "#e0a03f" },
  { name: "Sunrise Academy", slug: "sunrise", color: "#d76a94" },
];

const paths = ["M450 0 C450 64 142 26 142 96", "M450 0 L450 96", "M450 0 C450 64 758 26 758 96"];

export default function TenantDiagram() {
  return (
    <figure className="mx-auto mt-14 max-w-4xl">
      <div className="flex justify-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#07100b] text-[#a7efb8] shadow-xl shadow-primary-900/20">
          <School className="h-8 w-8" aria-hidden />
        </span>
      </div>

      <svg viewBox="0 0 900 96" className="hidden w-full sm:block" aria-hidden>
        {paths.map((d, i) => (
          <g key={d}>
            <motion.path
              d={d}
              fill="none"
              stroke="#6FA371"
              strokeWidth="1.5"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: i * 0.12 }}
            />
            <circle r="4" fill="#166534" className="motion-reduce:hidden">
              <animateMotion dur="2.8s" begin={`${i * 0.6}s`} repeatCount="indefinite" path={d} />
            </circle>
          </g>
        ))}
      </svg>

      <ul className="mt-6 grid gap-4 sm:mt-0 sm:grid-cols-3 sm:gap-6">
        {schools.map((s, i) => (
          <motion.li
            key={s.slug}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.3 + i * 0.12 }}
            className="overflow-hidden rounded-2xl bg-white shadow-lg shadow-primary-900/10"
          >
            <div className="h-12" style={{ backgroundColor: s.color }} />
            <div className="p-5">
              <p className="font-[family-name:var(--font-landing-display)] text-base font-semibold text-zinc-900">
                {s.name}
              </p>
              <p className="mt-1 text-sm text-zinc-600">{s.slug} / login</p>
              <p className="mt-4 flex items-center gap-2 text-sm font-medium text-primary-800">
                <Lock className="h-4 w-4" aria-hidden />
                Isolated data
              </p>
            </div>
          </motion.li>
        ))}
      </ul>
      <figcaption className="mt-5 text-center text-sm text-zinc-600">
        Example schools. Each one has its own sign-in address, branding and records.
      </figcaption>
    </figure>
  );
}
