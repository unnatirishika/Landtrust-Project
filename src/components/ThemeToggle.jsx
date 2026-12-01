import { Moon, Sun } from 'lucide-react'

export default function ThemeToggle({ theme, onToggle, tabIndex }) {
  const dark = theme === 'dark'
  return <button type="button" tabIndex={tabIndex} onClick={onToggle} className="flex size-9 items-center justify-center rounded-full border border-forest/15 text-forest transition-colors hover:border-forest/35 hover:bg-forest/10" aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`} title={`Switch to ${dark ? 'light' : 'dark'} mode`}>
    {dark ? <Sun size={16} /> : <Moon size={16} />}
  </button>
}
