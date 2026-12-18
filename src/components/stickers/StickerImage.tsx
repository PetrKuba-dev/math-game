interface StickerImageProps {
  src: string
  alt?: string
  silhouette?: boolean
  className?: string
  style?: React.CSSProperties
}

export function StickerImage({
  src,
  alt,
  silhouette = false,
  className = '',
  style = {},
}: StickerImageProps) {
  return (
    <img
      src={src}
      alt={silhouette ? '' : alt}
      aria-hidden={silhouette}
      decoding="async"
      draggable={false}
      className={[
        'select-none object-contain',
        silhouette ? 'brightness-0 opacity-25' : '',
        className,
      ].join(' ')}
      style={style}
    />
  )
}
