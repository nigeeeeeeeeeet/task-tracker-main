import { useState, type MouseEvent } from "react"
import { flushSync } from "react-dom"
import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

export function ThemeToggle({ className }: { className?: string }) {
  const root = document.documentElement
  const [isDark, setIsDark] = useState(root.dataset.theme === "dark")

  const toggle = async (e: MouseEvent<HTMLButtonElement>) => {
    const next = !isDark
    const apply = () => {
      root.dataset.theme = root.dataset.bsTheme = next ? "dark" : "light"
      flushSync(() => setIsDark(next))
    }
    try { localStorage.setItem("theme", next ? "dark" : "light") } catch {}
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply()

    // Нова тема розходиться колом від перемикача
    const box = e.currentTarget.getBoundingClientRect()
    const x = box.left + box.width / 2, y = box.top + box.height / 2
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    await document.startViewTransition(apply).ready
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 600, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
    )
  }

  const thumb = "flex justify-center items-center w-6 h-6 rounded-full transition-transform duration-300"
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Темна тема"
      onClick={toggle}
      className={cn("flex w-16 h-8 p-1 rounded-full cursor-pointer transition-all duration-300 border",
        isDark ? "bg-zinc-950 border-zinc-800" : "bg-white border-zinc-200", className)}
    >
      <span className="flex justify-between items-center w-full">
        <span className={cn(thumb, isDark ? "translate-x-0 bg-zinc-800" : "translate-x-8 bg-gray-200")}>
          {isDark ? <Moon className="w-4 h-4 text-white" strokeWidth={1.5} /> : <Sun className="w-4 h-4 text-gray-700" strokeWidth={1.5} />}
        </span>
        <span className={cn(thumb, isDark ? "bg-transparent" : "-translate-x-8")}>
          {isDark ? <Sun className="w-4 h-4 text-gray-500" strokeWidth={1.5} /> : <Moon className="w-4 h-4 text-black" strokeWidth={1.5} />}
        </span>
      </span>
    </button>
  )
}
