import { MenuIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { profile } from '@/data/profile'

const items = [
  { id: 'projects', label: 'Projects' },
  { id: 'awards', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
]

export function Nav() {
  return (
    <header className="panel">
      <nav aria-label="Main" className="flex h-14 items-center justify-between px-gutter">
        <Link to="/" className="display py-2 text-lg">
          {profile.firstName} {profile.lastName}
        </Link>

        <ul className="hidden gap-7 sm:flex">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                to={`/#${item.id}`}
                className="py-3 font-medium underline-offset-4 hover:underline"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="-mr-2.5 sm:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <MenuIcon aria-hidden />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent className="px-gutter pt-4 pb-6">
              <SheetTitle className="text-sm font-medium text-soft">Go to</SheetTitle>
              <ul className="mt-3">
                {items.map((item) => (
                  <li key={item.id}>
                    <SheetClose asChild>
                      <Link to={`/#${item.id}`} className="display block py-2.5 text-2xl">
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
