
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, ShieldCheck, X } from 'lucide-react'
import ThemeToggle from '../components/ThemeToggle.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Explore Properties', to: '/explore' },
  { label: 'How It Works', to: '/#how-it-works' },
  { label: 'About', to: '/#about' },
]

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, profile, signOut } = useAuth()
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || localStorage.getItem('landtrust-theme') || 'light'
  )

  const location = useLocation()
  const closeMenu = () => setMenuOpen(false)

  const handleLogout = async () => {
    closeMenu()
    await signOut()
  }

  const toggleTheme = () =>
    setTheme((current) => current === 'dark' ? 'light' : 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('landtrust-theme', theme)
  }, [theme])

  return (
    <div className="min-h-screen overflow-x-hidden bg-ivory text-charcoal">
      <header className="sticky top-0 z-50 border-b border-forest/10 bg-ivory/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">

          <Link to="/" onClick={closeMenu} className="group flex items-center gap-3" aria-label="LANDTRUST home">
            <span className="flex size-9 items-center justify-center rounded-full bg-forest text-ivory transition-transform group-hover:rotate-6">
              <ShieldCheck size={18} strokeWidth={1.8} />
            </span>
            <span className="font-serif text-[19px] tracking-[-0.02em] text-forest">
              LANDTRUST
            </span>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavItem key={item.label} item={item} currentPath={location.pathname} />
            ))}
          </nav>

          {/* Desktop navigation */}
          <div className="hidden items-center gap-5 lg:flex">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />

            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-charcoal/70">
                  {profile?.display_name || 'My Account'}
                </span>
                <button onClick={handleLogout} className="text-sm font-medium text-charcoal/70 transition-colors hover:text-forest">
                  Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="text-sm font-medium text-charcoal/70 transition-colors hover:text-forest">
                Login
              </Link>
            )}

            <Link to="/#get-started" className="button button-dark px-4 py-2.5 text-sm">
              Get Started <ArrowUpRight size={15} />
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className={`rounded-full p-2 text-forest transition-colors hover:bg-forest/10 lg:hidden ${menuOpen ? 'bg-forest/10' : ''}`}
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>

        {/* Mobile navigation */}
        <div
          id="mobile-navigation"
          aria-hidden={!menuOpen}
          className={`overflow-hidden border-t border-forest/10 bg-ivory px-5 transition-[max-height,opacity] duration-300 ease-out lg:hidden ${menuOpen ? 'max-h-[560px] pb-6 pt-4 opacity-100' : 'pointer-events-none max-h-0 opacity-0'}`}
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={closeMenu}
                tabIndex={menuOpen ? 0 : -1}
                className="border-b border-forest/10 py-3 text-sm text-charcoal/75 transition-colors hover:pl-1 hover:text-forest"
              >
                {item.label}
              </Link>
            ))}

            <div className="mt-4 flex items-center justify-between">
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-charcoal/70">
                    {profile?.display_name || 'My Account'}
                  </span>
                  <button
                    onClick={handleLogout}
                    tabIndex={menuOpen ? 0 : -1}
                    className="text-sm font-medium text-charcoal/70 hover:text-forest"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={closeMenu}
                  tabIndex={menuOpen ? 0 : -1}
                  className="text-sm font-medium text-charcoal/70 hover:text-forest"
                >
                  Login
                </Link>
              )}

              <div className="flex items-center gap-3">
                <span className="text-xs text-charcoal/50">Theme</span>
                <ThemeToggle theme={theme} onToggle={toggleTheme} tabIndex={menuOpen ? 0 : -1} />
              </div>
            </div>

            <Link
              to="/#get-started"
              onClick={closeMenu}
              tabIndex={menuOpen ? 0 : -1}
              className="button button-dark mt-4 justify-center"
            >
              Get Started <ArrowUpRight size={15} />
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="border-t border-forest/15 bg-forest px-5 py-12 text-ivory sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-[1400px] gap-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-full border border-ivory/30">
                <ShieldCheck size={18} strokeWidth={1.7} />
              </span>
              <span className="font-serif text-xl">LANDTRUST</span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-6 text-ivory/60">
              A clearer way to organise property information before your next land decision.
            </p>
            <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/40">
              Bihar, India · Prototype 01
            </p>
          </div>

          <FooterColumn title="Explore" links={[
            ['Properties', '/explore'],
            ['How it works', '/#how-it-works'],
            ['About LANDTRUST', '/#about'],
          ]} />

          <FooterColumn title="Platform" links={[
            ['For buyers', '/#get-started'],
            ['For sellers', '/#get-started'],
            ['Verification reports', '/#report'],
          ]} />

          <div>
            <p className="eyebrow text-ivory/45">Contact</p>
            <a className="mt-4 block text-sm text-ivory/75 transition-colors hover:text-white" href="mailto:hello@landtrust.example">
              hello@landtrust.example
            </a>
            <div className="mt-12 flex gap-4 text-xs text-ivory/45">
              <Link to="/#about" className="hover:text-ivory">Privacy</Link>
              <Link to="/#about" className="hover:text-ivory">Terms</Link>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-[1400px] border-t border-ivory/15 pt-5 text-xs text-ivory/40">
          © 2026 LANDTRUST. Fictional demonstration data only. Not legal advice.
        </div>
      </footer>
    </div>
  )
}

function NavItem({ item, currentPath }) {
  const active = item.to === '/' ? currentPath === '/' : currentPath === item.to

  return (
    <NavLink
      to={item.to}
      className={`relative text-sm font-medium transition-colors hover:text-forest ${active ? 'text-forest' : 'text-charcoal/60'}`}
    >
      {item.label}
      {active && <span className="absolute -bottom-2 left-0 h-px w-full bg-forest" />}
    </NavLink>
  )
}

function FooterColumn({ title, links }) {
  return (
    <div>
      <p className="eyebrow text-ivory/45">{title}</p>
      <div className="mt-4 flex flex-col gap-3">
        {links.map(([label, to]) => (
          <Link key={label} to={to} className="text-sm text-ivory/65 transition-colors hover:text-white">
            {label}
          </Link>
        ))}
      </div>
    </div>
  )
}
