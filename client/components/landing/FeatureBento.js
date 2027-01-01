"use client";

import { motion } from "framer-motion";
import { Check, Lock } from "lucide-react";

const ABSENT_CELLS = new Set([4, 13, 22, 31, 38]);

function AttendanceVisual() {
  return (
    <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1.5">
      {Array.from({ length: 42 }, (_, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0.15, scale: 0.6 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3, delay: i * 0.018 }}
          className={`aspect-square rounded-[5px] ${ABSENT_CELLS.has(i) ? "bg-[#f0a590]" : "bg-[#6fcf8b]"}`}
        />
      ))}
    </div>
  );
}

function ExamsVisual() {
  return (
    <div className="flex h-28 items-end gap-3">
      {[52, 64, 58, 76, 70, 88].map((height, i) => (
        <motion.span
          key={i}
          initial={{ height: "8%" }}
          whileInView={{ height: `${height}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
          className={`flex-1 rounded-t-lg ${i === 5 ? "bg-[#a7efb8]" : "bg-[#3f7d54]"}`}
        />
      ))}
    </div>
  );
}

function FeesVisual() {
  const rows = [
    { term: "Term 1", status: "Paid", width: "100%", bar: "bg-[#6fcf8b]" },
    { term: "Term 2", status: "Part paid", width: "58%", bar: "bg-[#6fcf8b]" },
    { term: "Term 3", status: "Due", width: "12%", bar: "bg-[#f0a590]" },
  ];
  return (
    <div className="space-y-4">
      {rows.map((row, i) => (
        <div key={row.term}>
          <div className="flex justify-between text-sm text-white/80">
            <span>{row.term}</span>
            <span>{row.status}</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: row.width }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              className={`h-full rounded-full ${row.bar}`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function SignInVisual() {
  return (
    <div className="flex items-center gap-2.5 rounded-full border border-white/15 bg-black/30 px-4 py-3 text-sm text-white/80">
      <Lock className="h-4 w-4 shrink-0 text-[#a7efb8]" aria-hidden />
      <span className="truncate">
        <span className="font-semibold text-[#a7efb8]">your-school</span> / login
      </span>
    </div>
  );
}

function AiVisual() {
  return (
    <div className="space-y-2.5">
      {["Draft a notice for Grade 10 parents", "Summarize this week's updates"].map((line, i) => (
        <motion.div
          key={line}
          initial={{ opacity: 0, x: -14 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.2 + i * 0.18 }}
          className="flex items-center gap-3 rounded-2xl bg-white/[0.07] px-4 py-3 text-sm text-white/90"
        >
          <Check className="h-4 w-4 shrink-0 text-[#a7efb8]" aria-hidden />
          {line}
        </motion.div>
      ))}
    </div>
  );
}

/** `feature` is the index into the features prop; spans pair up into full 12-column rows. */
const cards = [
  { feature: 0, span: "lg:col-span-7", Visual: AttendanceVisual },
  { feature: 1, span: "lg:col-span-5", Visual: ExamsVisual },
  { feature: 2, span: "lg:col-span-5", Visual: FeesVisual },
  { feature: 7, span: "lg:col-span-7", Visual: AiVisual },
  { feature: 4, span: "lg:col-span-6", Visual: SignInVisual },
  { feature: 5, span: "lg:col-span-6" },
  { feature: 3, span: "lg:col-span-6" },
  { feature: 6, span: "lg:col-span-6" },
];

export default function FeatureBento({ features }) {
  const trackPointer = (e) => {
    for (const card of e.currentTarget.children) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    }
  };

  return (
    <div onPointerMove={trackPointer} className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
      {cards.map(({ feature, span, Visual }, slot) => {
        const f = features[feature];
        return (
          <motion.article
            key={f.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: (slot % 2) * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className={`landing-spotlight relative flex flex-col overflow-hidden rounded-3xl bg-[#0f1e15] p-6 sm:p-8 ${span}`}
          >
            <f.icon className="relative h-6 w-6 text-[#a7efb8]" aria-hidden />
            <h3 className="relative mt-4 font-[family-name:var(--font-landing-display)] text-xl font-semibold text-white">
              {f.title}
            </h3>
            <p className="relative mt-2 max-w-prose text-base leading-relaxed text-white/70">{f.description}</p>
            {Visual ? (
              <div className="relative mt-auto pt-8" aria-hidden>
                <Visual />
              </div>
            ) : null}
          </motion.article>
        );
      })}
    </div>
  );
}
