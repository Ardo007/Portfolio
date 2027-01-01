import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <section className="panel px-gutter py-16">
      <h1 className="display text-title">Page not found</h1>
      <p className="mt-3 text-lg text-soft">There is nothing at this address.</p>
      <Button asChild className="mt-6">
        <Link to="/#projects">View projects</Link>
      </Button>
    </section>
  )
}
