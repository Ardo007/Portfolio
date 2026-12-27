import { MenuIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { profile } from '@/data/profile'
import { ScrollTrigger, useGSAP } from '@/lib/gsap'

const items = [
  { id: 'projects', label: 'Projects' },
  { id: 'awards', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
]

export function Nav() {
  // Changes only when a new section becomes current, not on every scroll event.
  const [section, setSection] = useState('intro')
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const current = isHome ? section : 'projects'

  useGSAP(() => {
    if (!isHome) return
    for (const id of ['intro', ...items.map((item) => item.id)]) {
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => self.isActive && setSection(id),
      })
    }
  }, { dependencies: [isHome], revertOnUpdate: true })

  const currentLabel = items.find((item) => item.id === current)?.label

  return (
    <header className="fixed inset-x-0 top-0 z-30 h-nav border-b border-rule bg-ink">
      <nav aria-label="Main" className="flex h-full items-center justify-between px-gutter">
        <Link to="/" className="py-2 font-bold hover:text-signal">
          {profile.firstName} {profile.lastName}
        </Link>

        <ul className="hidden h-full gap-8 md:flex">
          {items.map((item) => (
            <li key={item.id} className="h-full">
              <Link
                to={`/#${item.id}`}
                aria-current={current === item.id ? 'location' : undefined}
                className="flex h-full items-center border-b-2 border-transparent text-sm font-medium text-mist hover:text-paper aria-[current]:border-signal aria-[current]:text-paper"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="-mr-2.5 flex items-center gap-1 md:hidden">
          <span className="text-sm text-mist">{currentLabel}</span>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <MenuIcon aria-hidden />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent className="px-gutter pt-4 pb-6">
              <SheetTitle className="text-sm font-medium text-mist">Go to</SheetTitle>
              <ul className="mt-4">
                {items.map((item) => (
                  <li key={item.id}>
                    <SheetClose asChild>
                      <Link
                        to={`/#${item.id}`}
                        aria-current={current === item.id ? 'location' : undefined}
                        className="block py-3 text-2xl font-bold aria-[current]:text-signal"
                      >
                        {item.label}
                      </Link>
                    </SheetClose>
                  </li>
                ))}
              </ul>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  )
}
