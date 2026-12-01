import { useEffect, useState } from 'react'
import { Button } from '../ui/Button'

interface NumberPadProps {
  disabled?: boolean
  onSubmit: (value: number) => void
}

export function NumberPad({ disabled, onSubmit }: NumberPadProps) {
  const [value, setValue] = useState('')

  useEffect(() => {
    setValue('')
  }, [])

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
    <div className="mx-auto flex w-full max-w-xs flex-col gap-3">
      <div className="rounded-2xl bg-black/30 px-4 py-3 text-center text-4xl font-bold tracking-widest min-h-16">
        {value || <span className="text-white/30">?</span>}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <Button
            key={digit}
            variant="ghost"
            size="lg"
            disabled={disabled}
            className="min-h-14 text-2xl bg-white/15"
            onClick={() => append(digit)}
          >
            {digit}
          </Button>
        ))}
        <Button
          variant="ghost"
          size="lg"
          disabled={disabled}
          className="min-h-14 text-xl bg-white/15"
          onClick={() => setValue((prev) => prev.slice(0, -1))}
        >
          ⌫
        </Button>
        <Button
          variant="ghost"
          size="lg"
          disabled={disabled}
          className="min-h-14 text-2xl bg-white/15"
          onClick={() => append('0')}
        >
          0
        </Button>
        <Button
          variant="success"
          size="lg"
          disabled={disabled || value === ''}
          className="min-h-14 text-lg"
          onClick={submit}
        >
          OK
        </Button>
      </div>
    </div>
  )
}
