import { useEffect, useState } from 'react'
import { Button } from '../ui/Button'

interface NumberPadProps {
  disabled?: boolean
  onSubmit: (value: number) => void
}

export function NumberPad({ disabled, onSubmit }: NumberPadProps) {
  const [value, setValue] = useState('')

  // Reset the input whenever an answer is submitted (pad gets disabled),
  // so the player starts from a clean state when retrying after a wrong answer.
  useEffect(() => {
    if (disabled) setValue('')
  }, [disabled])

  useEffect(() => {
    if (disabled) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key >= '0' && event.key <= '9') {
        setValue((prev) => (prev.length >= 4 ? prev : prev + event.key))
      } else if (event.key === 'Backspace') {
        setValue((prev) => prev.slice(0, -1))
      } else if (event.key === 'Enter') {
        if (value !== '') onSubmit(Number(value))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [disabled, onSubmit, value])

  const append = (digit: string) => {
    setValue((prev) => (prev.length >= 4 ? prev : prev + digit))
  }

  const submit = () => {
    if (value === '') return
    onSubmit(Number(value))
  }

  return (
    <div className="font-mono mx-auto flex w-full max-w-xs flex-col gap-3">
      <div className="min-h-10 rounded-2xl bg-black/30 px-4 py-3 text-center text-xl font-bold tracking-widest sm:min-h-16 sm:text-4xl">
        {value || <span className="text-white/30">?</span>}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <Button
            key={digit}
            variant="ghost"
            size="md"
            disabled={disabled}
            className="min-h-10 bg-white/15 text-2xl"
            onClick={() => append(digit)}
          >
            {digit}
          </Button>
        ))}
        <Button
          variant="ghost"
          size="md"
          disabled={disabled}
          className="min-h-10 bg-white/15 text-xl sm:min-h-14"
          onClick={() => setValue((prev) => prev.slice(0, -1))}
        >
          ⌫
        </Button>
        <Button
          variant="ghost"
          size="md"
          disabled={disabled}
          className="min-h-10 bg-white/15 text-2xl sm:min-h-14"
          onClick={() => append('0')}
        >
          0
        </Button>
        <Button
          variant="success"
          size="md"
          disabled={disabled || value === ''}
          className="min-h-10 text-lg sm:min-h-14"
          onClick={submit}
        >
          OK
        </Button>
      </div>
    </div>
  )
}
