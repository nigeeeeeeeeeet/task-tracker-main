import * as React from "react";
import { AnimatePresence, motion, type Transition } from "framer-motion";
import { Check, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Option { value: string; label: string }
export interface Field { id: string; label: string; icon?: React.ReactNode; operators: (Option & { multi?: boolean })[]; options: Option[] }
export interface Filter { id: string; field: string; operator: string; values: string[] }
type Open = { id: string; kind: "field" | "operator" | "value" } | null;

const spring: Transition = { type: "spring", stiffness: 560, damping: 34, mass: 0.7 };
const segment = "px-2 py-1 text-[13px] whitespace-nowrap hover:bg-zinc-200/60";

function Menu({ items, selected, onPick }: { items: Option[]; selected: string[]; onPick: (v: string) => void }) {
  const [q, setQ] = React.useState("");
  return (
    <motion.div initial={{ opacity: 0, y: -3, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.12 }}
      className="absolute left-0 top-full z-50 mt-1.5 w-56 rounded-lg border border-zinc-950/10 bg-white p-1 shadow-lg">
      <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Пошук…" className="w-full border-b border-zinc-950/10 px-2 py-1 text-[13px] text-zinc-900 outline-none" />
      {items.filter((i) => i.label.toLowerCase().includes(q.toLowerCase())).map((i) => (
        <button type="button" key={i.value} onClick={() => onPick(i.value)} className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-[13px] text-zinc-800 hover:bg-zinc-100">
          {i.label}{selected.includes(i.value) && <Check size={12} />}
        </button>
      ))}
    </motion.div>
  );
}

export function FilterBar({ fields, value, onChange, onOpenChange }: {
  fields: Field[]; value: Filter[]; onChange: (f: Filter[]) => void; onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpen] = React.useState<Open>(null);
  const ref = React.useRef<HTMLDivElement>(null);
  const isOpen = open !== null;
  React.useEffect(() => onOpenChange?.(isOpen), [isOpen]);

  React.useEffect(() => {
    const down = (e: Event) => {
      // composedPath, бо компонент живе в Shadow DOM
      if (!e.composedPath().some((n) => n instanceof HTMLElement && n.dataset.menu !== undefined)) setOpen(null);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, []);

  const patch = (id: string, p: Partial<Filter>) => onChange(value.map((f) => (f.id === id ? { ...f, ...p } : f)));
  const unused = fields.filter((f) => !value.some((v) => v.field === f.id));

  return (
    <div ref={ref} className="flex flex-wrap items-center gap-1.5">
      <AnimatePresence initial={false} mode="popLayout">
        {value.map((filter) => {
          const field = fields.find((f) => f.id === filter.field)!;
          const op = field.operators.find((o) => o.value === filter.operator)!;
          const text = filter.values.map((v) => field.options.find((o) => o.value === v)?.label ?? v).join(", ");
          const part = (kind: "field" | "operator" | "value", className: string, content: React.ReactNode) => (
            <span data-menu className="relative flex">
              <button type="button" aria-expanded={open?.id === filter.id && open.kind === kind}
                onClick={() => setOpen({ id: filter.id, kind })} className={cn(segment, "flex items-center gap-1", className)}>{content}</button>
              {open?.id === filter.id && open.kind === kind && (
                <Menu
                  items={kind === "field" ? [field, ...unused].map((f) => ({ value: f.id, label: f.label })) : kind === "operator" ? field.operators : field.options}
                  selected={kind === "field" ? [field.id] : kind === "operator" ? [op.value] : filter.values}
                  onPick={(v) => {
                    if (kind === "field") {
                      if (v === field.id) return setOpen(null);
                      patch(filter.id, { field: v, operator: fields.find((f) => f.id === v)!.operators[0].value, values: [] });
                      setOpen({ id: filter.id, kind: "value" });
                    } else if (kind === "operator") {
                      const multi = field.operators.find((o) => o.value === v)?.multi;
                      patch(filter.id, { operator: v, values: multi ? filter.values : filter.values.slice(0, 1) });
                      setOpen(null);
                    } else if (op.multi) {
                      patch(filter.id, { values: filter.values.includes(v) ? filter.values.filter((x) => x !== v) : [...filter.values, v] });
                    } else {
                      patch(filter.id, { values: [v] });
                      setOpen(null);
                    }
                  }}
                />
              )}
            </span>
          );
          return (
            <motion.div key={filter.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={spring}
              className="flex items-stretch divide-x divide-zinc-950/10 rounded-md border border-zinc-950/10 bg-zinc-100">
              {part("field", "rounded-l-md font-medium text-zinc-800", <>{field.icon}{field.label}</>)}
              {part("operator", "text-zinc-500", op.label)}
              {part("value", text ? "font-medium text-zinc-900" : "text-zinc-400", text || "Оберіть…")}
              <button type="button" aria-label={`Прибрати фільтр ${field.label}`} className="rounded-r-md px-1.5 text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-700"
                onClick={() => { onChange(value.filter((f) => f.id !== filter.id)); setOpen(null); }}><X size={12} /></button>
            </motion.div>
          );
        })}
      </AnimatePresence>
      {unused.length > 0 && (
        <span data-menu className="relative flex">
          <button type="button" onClick={() => setOpen({ id: "add", kind: "field" })}
            className="flex items-center gap-1 rounded-md border border-dashed border-zinc-300 px-2 py-1 text-[13px] font-medium text-zinc-600 hover:bg-zinc-100">
            <Plus size={12} /> Фільтр
          </button>
          {open?.id === "add" && (
            <Menu items={unused.map((f) => ({ value: f.id, label: f.label }))} selected={[]} onPick={(v) => {
              const id = `${v}-${Date.now()}`;
              onChange([...value, { id, field: v, operator: fields.find((f) => f.id === v)!.operators[0].value, values: [] }]);
              setOpen({ id, kind: "value" });
            }} />
          )}
        </span>
      )}
      {value.length > 1 && (
        <button type="button" onClick={() => { onChange([]); setOpen(null); }} className="px-2 py-1 text-[13px] text-zinc-500 hover:text-zinc-800">Очистити</button>
      )}
    </div>
  );
}
