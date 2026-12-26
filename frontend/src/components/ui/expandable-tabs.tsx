import * as React from "react";
import { AnimatePresence, motion, type Transition } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type TabItem =
  | { title: string; icon: LucideIcon; type?: never }
  | { type: "separator"; title?: never; icon?: never };

interface Props {
  tabs: TabItem[];
  className?: string;
  defaultSelected?: number | null;
  onChange?: (index: number | null) => void;
}

const transition: Transition = { delay: 0.1, type: "spring", bounce: 0, duration: 0.6 };

export function ExpandableTabs({ tabs, className, defaultSelected = null, onChange }: Props) {
  const [selected, setSelected] = React.useState(defaultSelected);
  const ref = React.useRef<HTMLDivElement>(null);

  // composedPath бачить елементи всередині Shadow DOM
  React.useEffect(() => {
    const outside = (e: Event) => {
      if (ref.current && !e.composedPath().includes(ref.current)) setSelected(defaultSelected);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [defaultSelected]);

  return (
    <div ref={ref} className={cn("flex flex-wrap items-center gap-2 rounded-2xl border bg-background p-1 shadow-sm", className)}>
      {tabs.map((tab, index) => {
        if (tab.type === "separator")
          return <div key={index} className="mx-1 h-6 w-px bg-border" aria-hidden="true" />;
        const Icon = tab.icon;
        const active = selected === index;
        return (
          <motion.button
            key={tab.title}
            type="button"
            aria-label={tab.title}
            initial={false}
            animate={{ gap: active ? ".5rem" : "0rem", paddingLeft: active ? "1rem" : ".5rem", paddingRight: active ? "1rem" : ".5rem" }}
            transition={transition}
            onClick={() => { setSelected(index); onChange?.(index); }}
            className={cn("flex items-center rounded-xl py-2 text-sm font-medium",
              active ? "bg-muted text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground")}
          >
            <Icon size={20} />
            <AnimatePresence initial={false}>
              {active && (
                <motion.span initial={{ width: 0, opacity: 0 }} animate={{ width: "auto", opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }} transition={transition} className="overflow-hidden whitespace-nowrap">
                  {tab.title}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        );
      })}
    </div>
  );
}
