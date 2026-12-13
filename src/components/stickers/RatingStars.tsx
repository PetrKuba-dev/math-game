import type { StickerRating } from '../../game/engine/gameTypes'

interface RatingStarsProps {
  rating: StickerRating
  className?: string
}

const MAX_STARS = 3
const ARC_ROTATION_DEG = 18
const ARC_DROP_PX = 7

/** Stars laid out in a shallow rainbow arc (outer stars lower and tilted). */
export function RatingStars({ rating, className = '' }: RatingStarsProps) {
  const middle = (MAX_STARS - 1) / 2

  return (
    <span
      role="img"
      aria-label={`Hodnocení ${rating} ze ${MAX_STARS}`}
      className={['inline-flex items-start gap-1 text-2xl', className].join(
        ' ',
      )}
    >
      {Array.from({ length: MAX_STARS }, (_, index) => {
        const offset = index - middle
        const distance = Math.abs(offset)
        return (
          <span
            key={index}
            aria-hidden
            className={
              index < rating
                ? 'text-arcade-yellow drop-shadow-[0_2px_2px_rgba(0,0,0,0.55)]'
                : 'text-white/20'
            }
            style={{
              transform: `translateY(${distance * ARC_DROP_PX}px) rotate(${offset * ARC_ROTATION_DEG}deg)`,
              fontSize: '20px',
            }}
          >
            ⭐
          </span>
        )
      })}
    </span>
  )
}
