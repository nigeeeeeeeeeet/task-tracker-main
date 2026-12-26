import * as React from "react";
import { createRoot } from "react-dom/client";
import { animate, hover, stagger } from "framer-motion";
import { List, LogIn, LogOut, SquarePlus } from "lucide-react";
import { ExpandableTabs, type TabItem } from "@/components/ui/expandable-tabs";
import { TaskFilters } from "./task-filters";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import css from "./index.css?inline";

// @property не працює всередині Shadow DOM, тому реєструємо в документі
const props = document.createElement("style");
props.textContent = (css.match(/@property [^{]+\{[^}]*\}/g) ?? []).join("");
document.head.append(props);

// Shadow DOM ізолює Tailwind від Bootstrap. Звичайний HTML лишається запасним варіантом без JS
function mount(host: HTMLElement, node: React.ReactNode) {
  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = css;
  const root = document.createElement("div");
  shadow.append(style, root);
  createRoot(root).render(node);
}

const go = (url: string) => window.location.assign(url);

const nav = document.getElementById("nav-widget");
if (nav) {
  const { list, create, login, auth, current } = nav.dataset;
  const tabs: TabItem[] = [
    { title: "Усі завдання", icon: List },
    { title: "Нове завдання", icon: SquarePlus },
    { type: "separator" },
    auth ? { title: "Вийти", icon: LogOut } : { title: "Увійти", icon: LogIn },
  ];
  const selected = current === "list" ? 0 : current === "create" ? 1 : null;
  mount(nav, <ExpandableTabs tabs={tabs} defaultSelected={selected} onChange={(i) => {
    if (i === 0) go(list!);
    if (i === 1) go(create!);
    if (i === 3) auth ? (document.getElementById("logout-form") as HTMLFormElement).submit() : go(login!);
  }} />);
}

// Плавна поява завдань і коментарів (вимикається, якщо в системі зменшено анімацію)
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const items = document.querySelectorAll<HTMLElement>(".task-row, article[id^='comment-'], .detail-main, .detail-side, .form-narrow > form");
  if (items.length) {
    animate(items, { opacity: [0, 1], y: [16, 0] }, { duration: 0.35, delay: stagger(0.06), ease: "easeOut" });
  }
  hover(".task-row", (row) => {
    animate(row, { x: 6 }, { duration: 0.15 });
    return () => { animate(row, { x: 0 }, { duration: 0.15 }); };
  });
}

const filtersHost = document.getElementById("filter-widget");
if (filtersHost) mount(filtersHost, <TaskFilters />);

const themeHost = document.getElementById("theme-widget");
if (themeHost) mount(themeHost, <ThemeToggle />);
