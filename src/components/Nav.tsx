import { MenuIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { profile } from '@/data/profile'
import { projects } from '@/data/projects'
import { ScrollTrigger, useGSAP } from '@/lib/gsap'

const items = [
  ...projects.map((p) => ({ id: p.id, label: p.navLabel })),
  { id: 'awards', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
]

export function Nav() {
  // Changes only when a new section becomes current, not on every scroll event.
  const [current, setCurrent] = useState('intro')

  useGSAP(() => {
    for (const id of ['intro', ...items.map((item) => item.id)]) {
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => self.isActive && setCurrent(id),
      })
    }
  })

  const currentLabel = items.find((item) => item.id === current)?.label

  return (
    <header className="fixed inset-x-0 top-0 z-30 h-nav border-b border-rule bg-ink">
      <nav aria-label="Main" className="flex h-full items-center justify-between px-gutter">
        <a href="#intro" className="py-2 font-bold hover:text-signal">
          {profile.firstName} {profile.lastName}
        </a>

        <ul className="hidden h-full gap-8 md:flex">
          {items.map((item) => (
            <li key={item.id} className="h-full">
              <a
                href={`#${item.id}`}
                aria-current={current === item.id ? 'location' : undefined}
                className="flex h-full items-center border-b-2 border-transparent text-sm font-medium text-mist hover:text-paper aria-[current]:border-signal aria-[current]:text-paper"
              >
                {item.label}
              </a>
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
                      <a
                        href={`#${item.id}`}
                        aria-current={current === item.id ? 'location' : undefined}
                        className="block py-3 text-2xl font-bold aria-[current]:text-signal"
                      >
                        {item.label}
                      </a>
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
