"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useState, ReactNode } from "react";

type Tab = { id: string; label: string };

export function Tabs({ tabs, children }: { tabs: Tab[]; children: ReactNode }) {
  const [active, setActive] = useState<string>(tabs[0]?.id ?? "");

  const panels = Array.isArray(children) ? (children as ReactNode[]) : [children];

  return (
    <div className="w-full">
      <div className="flex flex-wrap gap-2 border-b border-black/10 dark:border-white/10">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            className={`relative px-4 py-2 rounded-t-md transition-colors text-sm md:text-base ${
              active === t.id
                ? "bg-black/5 dark:bg-white/5"
                : "hover:bg-black/5 dark:hover:bg-white/5"
            }`}
          >
            {t.label}
            {active === t.id && (
              <motion.div
                layoutId="underline"
                className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-foreground"
              />
            )}
          </button>
        ))}
      </div>
      <div className="relative overflow-hidden rounded-b-md border border-t-0 border-black/10 dark:border-white/10">
        <AnimatePresence mode="wait">
          {panels.map((panel: any) => {
            const id = panel?.props?.["data-tab"]; // get data-tab from child
            if (id !== active) return null;
            return (
              <motion.div
                key={id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
                className="p-4 md:p-6"
              >
                {panel}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}


