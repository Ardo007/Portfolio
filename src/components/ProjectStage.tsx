import type { Project } from '@/data/types'

/**
 * The area the particles draw in. It uses CSS sticky, so scrolling is never
 * locked. On small screens it is an opaque band that the text slides under.
 */
export function ProjectStage({ project }: { project: Project }) {
  return (
    <div
      aria-hidden
      className="sticky top-nav z-[5] h-band border-b border-rule bg-ink lg:top-0 lg:col-start-2 lg:row-start-1 lg:h-svh lg:border-0"
    >
      <div className="absolute inset-x-gutter inset-y-3 lg:inset-y-[20svh] lg:left-0">
        {project.visual === 'waveform' ? <WaveformStage /> : <PipelineStage project={project} />}
      </div>
    </div>
  )
}

function WaveformStage() {
  const label = 'absolute inset-x-0 bottom-0 text-center text-sm font-semibold lg:text-lg'
  return (
    <>
      <div data-stage className="absolute inset-x-0 top-0 bottom-8 lg:bottom-14" />
      {/* The three verdicts are the ones the app itself shows. */}
      <p className={`${label} text-mist opacity-0 motion-reduce:hidden group-data-[current='0']/project:opacity-100`}>
        Sounds real
      </p>
      <p className={`${label} opacity-0 motion-reduce:hidden group-data-[current='1']/project:opacity-100`}>
        Not sure yet
      </p>
      <p
        className={`${label} text-signal opacity-0 group-data-[current='2']/project:opacity-100 motion-reduce:opacity-100`}
      >
        Likely synthetic
      </p>
    </>
  )
}

function PipelineStage({ project }: { project: Project }) {
  return (
    <>
      <div data-stage className="absolute inset-x-0 top-0 bottom-8 lg:bottom-14" />
      <ol className="absolute inset-0 flex">
        {project.steps.map((step, i) => (
          <li
            key={step.title}
            data-step={i}
            className="relative flex flex-1 items-end border-l border-rule pl-2 text-xs font-semibold text-mist transition-colors duration-300 data-[on=true]:border-mist data-[on=true]:text-paper motion-reduce:text-paper lg:pl-3 lg:text-base"
          >
            {step.label ?? step.title}
            {i === project.steps.length - 1 && (
              <span className="absolute inset-x-0 top-0 bottom-8 text-right opacity-0 transition-opacity duration-300 group-data-[current='3']/project:opacity-100 motion-reduce:opacity-100 lg:bottom-14">
                <span className="absolute top-0 right-0 text-mist lg:top-[4%]">Benign</span>
                <span className="absolute right-0 bottom-0 text-signal lg:bottom-[4%]">Tunnel</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    </>
  )
}
