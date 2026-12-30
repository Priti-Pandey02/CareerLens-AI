import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { FileSearch, LogOut, Menu, User, X } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import Button from './Button'

/**
 * Responsive, auth-aware top navigation bar for CareerLens AI.
 */
function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  const navItems = isAuthenticated
    ? [
        { label: 'Home', to: '/' },
        { label: 'Analyze', to: '/analyze' },
        { label: 'History', to: '/history' },
        { label: 'About', to: '/about' },
        { label: 'Contact', to: '/contact' },
      ]
    : [
        { label: 'Home', to: '/' },
        { label: 'About', to: '/about' },
        { label: 'Contact', to: '/contact' },
        { label: 'Sign in', to: '/login' },
      ]

  function handleLogout() {
    logout()
    setMobileOpen(false)
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <FileSearch className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight">
            CareerLens <span className="text-indigo-600">AI</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm transition-colors ${
                  isActive
                    ? 'font-semibold text-indigo-600'
                    : 'font-medium text-slate-700 hover:text-indigo-600'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {isAuthenticated ? (
            <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <User className="h-4 w-4 text-slate-400" aria-hidden="true" />
                {user?.name}
              </span>
              <Button variant="secondary" size="sm" onClick={handleLogout}>
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Logout
              </Button>
            </div>
          ) : (
            <Button to="/register" size="sm">
              Sign Up
            </Button>
          )}
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
          aria-label="Mobile"
        >
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {isAuthenticated ? (
              <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1.5 px-3 text-sm font-medium text-slate-700">
                  <User className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  {user?.name}
                </span>
                <Button variant="secondary" size="sm" onClick={handleLogout}>
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="mt-2 border-t border-slate-100 pt-3">
                <Button
                  to="/register"
                  size="sm"
                  className="w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}

export default Navbar
