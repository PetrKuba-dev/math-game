import type { MathTask } from '../../game/engine/gameTypes'

interface TaskRendererProps {
  task: MathTask
}

export function TaskRenderer({ task }: TaskRendererProps) {
  return (
    <div
      className="font-mono flex flex-wrap items-center justify-center gap-2 text-4xl font-bold tracking-wide sm:text-5xl md:text-6xl"
      aria-label={task.question}
    >
      {task.parts.map((part, index) => {
        if (part.kind === 'blank') {
          return (
            <span
              key={`${part.kind}-${index}`}
              className="inline-flex min-w-16 items-center justify-center rounded-2xl bg-arcade-yellow px-3 py-1 text-slate-900"
            >
              ?
            </span>
          )
        }
        if (part.kind === 'operator' || part.kind === 'equals' || part.kind === 'paren') {
          return (
            <span key={`${part.kind}-${index}`} className="text-arcade-cyan">
              {part.value}
            </span>
          )
        }
        return (
          <span key={`${part.kind}-${index}`} className="text-white">
            {part.value}
          </span>
        )
      })}
    </div>
  )
}
