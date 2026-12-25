import { NavLink, Outlet } from 'react-router'
import Logo from './Logo.jsx'
import NotificationBell from './NotificationBell.jsx'
import UserMenu from './UserMenu.jsx'

const links = [
  { to: '/', label: 'Domov', end: true },
  { to: '/ucilnice', label: 'Učilnice' },
  { to: '/rezervacije', label: 'Moje rezervacije' },
  { to: '/status', label: 'Stanje storitev' },
]

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-kombu text-paper">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-6 px-6 py-4 lg:px-12">
          <div className="justify-self-start">
            <Logo inverted />
          </div>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Glavna navigacija">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `text-sm font-semibold underline-offset-8 transition-colors ${
                    isActive ? 'text-paper underline decoration-moss decoration-2' : 'text-bone/75 hover:text-paper'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="col-start-3 flex items-center gap-2 justify-self-end">
            <NotificationBell />
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-kombu">
        <div className="flex flex-col gap-1 px-6 py-6 text-xs text-bone/70 sm:flex-row sm:justify-between lg:px-12">
          <span>StudyRoom · rezervacija študijskih prostorov</span>
          <span>Projekt pri predmetu Storitveno usmerjene arhitekture</span>
        </div>
      </footer>
    </div>
  )
}
