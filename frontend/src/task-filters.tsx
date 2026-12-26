import * as React from "react";
import { CircleDashed, Signal, User } from "lucide-react";
import { FilterBar, type Field, type Filter } from "@/components/ui/filter-token-bar";

const operators = [{ value: "is", label: "є" }, { value: "is_not", label: "не є" }, { value: "is_any", label: "один із", multi: true }];
const fields: Field[] = [
  { id: "status", label: "Статус", icon: <CircleDashed size={14} />, operators,
    options: [{ value: "todo", label: "До виконання" }, { value: "in_progress", label: "У роботі" }, { value: "done", label: "Виконано" }] },
  { id: "priority", label: "Пріоритет", icon: <Signal size={14} />, operators,
    options: [{ value: "low", label: "Низький" }, { value: "medium", label: "Середній" }, { value: "high", label: "Високий" }] },
  { id: "mine", label: "Мої завдання", icon: <User size={14} />, operators: [operators[0]], options: [{ value: "on", label: "Так" }] },
];

function read(): Filter[] {
  const params = new URLSearchParams(location.search);
  return fields.flatMap((f) => [false, true].flatMap((not) => {
    const values = params.getAll(not ? `${f.id}_not` : f.id).filter(Boolean);
    if (!values.length) return [];
    return [{ id: `${f.id}-${not}`, field: f.id, operator: not ? "is_not" : values.length > 1 ? "is_any" : "is", values }];
  }));
}

function query(filters: Filter[], q: string) {
  const params = new URLSearchParams(q ? { q } : {});
  filters.forEach((f) => f.values.forEach((v) => params.append(f.operator === "is_not" ? `${f.field}_not` : f.field, v)));
  return params.toString();
}

export function TaskFilters() {
  const [filters, setFilters] = React.useState(read);
  const [q, setQ] = React.useState(() => new URLSearchParams(location.search).get("q") ?? "");
  const [open, setOpen] = React.useState(false);
  const initial = React.useRef(query(filters, q));

  // Фільтр застосовується, коли меню закрито
  const apply = () => {
    const next = query(filters, q);
    if (next !== initial.current) location.assign(`${location.pathname}?${next}`);
  };
  React.useEffect(() => { if (!open) applyFilters(); }, [open, filters]);
  function applyFilters() {
    const saved = new URLSearchParams(initial.current).get("q") ?? "";
    const next = query(filters, saved);
    if (next !== initial.current) location.assign(`${location.pathname}?${next}`);
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-background p-3">
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && apply()}
        placeholder="Пошук за назвою або описом, потім Enter" className="rounded-md border px-2 py-1 text-[13px] text-foreground" />
      <FilterBar fields={fields} value={filters} onChange={setFilters} onOpenChange={setOpen} />
    </div>
  );
}
