import { ArrowRight, CalendarCheck, CircleCheck, DoorOpen } from 'lucide-react'
import { Link } from 'react-router'
import heroImage from '../assets/images/hero-library.jpg'
import { useAuth } from '../auth/context.js'
import SectionHeading from '../components/SectionHeading.jsx'

const steps = [
  { icon: DoorOpen, title: 'Izberite učilnico', text: 'Preglejte stavbe in učilnice glede na kapaciteto in nadstropje.' },
  { icon: CalendarCheck, title: 'Rezervirajte termin', text: 'Termin se ne sme prekrivati z drugo rezervacijo iste učilnice.' },
  { icon: CircleCheck, title: 'Potrdite prihod', text: 'Ko pridete v učilnico, potrdite prisotnost s prijavo (check-in).' },
]

function firstName(name = '') {
  return name.split(/\s+/)[0]
}

export default function HomePage() {
  const { user } = useAuth()

  return (
    <>
      <section
        className="relative bg-kombu bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-linear-to-b from-kombu/70 via-noir/70 to-kombu/85" />
        <div className="relative px-6 py-20 text-center sm:py-28 lg:px-12">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-bone/80">Vaš študijski prostor</p>
          <h1 className="mt-4 text-4xl font-semibold text-paper sm:text-5xl">Dober dan, {firstName(user.name)}</h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-bone/90">
            Rezervirajte miren prostor za učenje, skupinsko delo ali pripravo na izpit.
          </p>
          <Link
            to="/ucilnice"
            className="group mt-9 inline-flex items-center gap-2 rounded-xl bg-bone px-6 py-3 text-sm font-bold text-kombu transition-colors hover:bg-kombu hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone"
          >
            Poišči prosto učilnico
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <div className="px-6 py-14 lg:px-12">
        <section>
          <SectionHeading
            title="Kako poteka rezervacija"
            description="Do svojega kotička za učenje pridete v treh korakih. Izberete prostor, ki vam ustreza, zasedete termin in se posvetite delu brez motenj."
          />
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <li key={title} className="rounded-2xl border border-moss/30 border-t-4 border-t-moss bg-white/60 p-5">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-xl bg-moss/20 text-kombu">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="text-2xl font-bold text-moss">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-noir">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-noir/70">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  )
}
