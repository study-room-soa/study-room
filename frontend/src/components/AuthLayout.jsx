import authImage from '../assets/images/auth-study-desk.jpg'
import Logo from './Logo.jsx'

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <aside
        className="relative hidden overflow-hidden bg-kombu bg-cover bg-center lg:block"
        style={{ backgroundImage: `url(${authImage})` }}
      >
        <div className="absolute inset-0 bg-linear-to-t from-kombu/95 via-kombu/55 to-noir/40" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo inverted />
          <figure className="max-w-md">
            <blockquote className="text-4xl font-bold leading-tight text-paper">
              Miren prostor za zbrano delo.
            </blockquote>
            <figcaption className="mt-4 text-sm text-bone/80">
              Poiščite prosto učilnico, rezervirajte termin in se posvetite študiju.
            </figcaption>
          </figure>
        </div>
      </aside>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-3xl font-semibold text-noir">{title}</h1>
          <p className="mt-2 text-sm text-noir/70">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 border-t border-tan/70 pt-6 text-sm text-noir/70">{footer}</div>}
        </div>
      </section>
    </div>
  )
}
