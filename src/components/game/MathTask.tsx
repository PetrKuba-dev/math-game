import type { ComparisonSign, MathTask as MathTaskModel } from '../../game/engine/gameTypes'
import { AnswerOptions } from './AnswerOptions'
import { ComparisonButtons } from './ComparisonButtons'
import { NumberPad } from './NumberPad'
import { TaskRenderer } from './TaskRenderer'

interface MathTaskProps {
  task: MathTaskModel
  level: number
  hint: string | null
  disabled?: boolean
  onAnswer: (value: number | ComparisonSign | string) => void
}

const difficultyLabel = {
  easy: 'Lehký',
  medium: 'Střední',
  hard: 'Těžký',
} as const

const difficultyColor = {
  easy: 'bg-arcade-green text-slate-900',
  medium: 'bg-arcade-orange text-slate-900',
  hard: 'bg-arcade-red text-white',
} as const

export function MathTask({
  task,
  level,
  hint,
  disabled,
  onAnswer,
}: MathTaskProps) {
  return (
    <div className="relative flex w-full flex-col items-center gap-4 sm:gap-6">
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-semibold sm:px-4">
          Level {level}
        </span>
        <span
          className={[
            'rounded-full px-3 py-1 text-sm font-semibold sm:px-4',
            difficultyColor[task.difficulty],
          ].join(' ')}
        >
          {difficultyLabel[task.difficulty]}
        </span>
      </div>

      <TaskRenderer task={task} />

      {hint && (
        <div className="max-w-lg rounded-2xl bg-arcade-cyan/20 px-3 py-2 text-center text-base text-arcade-cyan sm:px-4 sm:py-3 sm:text-lg">
          💡 {hint}
        </div>
      )}

      {task.answerMode === 'choice' && task.choices && (
        <AnswerOptions
          choices={task.choices}
          disabled={disabled}
          onSelect={onAnswer}
        />
      )}
      {task.answerMode === 'numpad' && (
        <NumberPad key={task.id} disabled={disabled} onSubmit={onAnswer} />
      )}
      {task.answerMode === 'comparison' && (
        <ComparisonButtons disabled={disabled} onSelect={onAnswer} />
      )}
    </div>
  )
}
