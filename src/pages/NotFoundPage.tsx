import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <section className="flex min-h-svh flex-col items-start justify-center px-gutter">
      <h1 className="text-title wide">Page not found</h1>
      <p className="mt-5 text-lede text-mist">There is nothing at this address.</p>
      <Button asChild className="mt-8">
        <Link to="/#projects">See my projects</Link>
      </Button>
    </section>
  )
}
