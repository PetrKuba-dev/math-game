interface StickerImageProps {
  src: string
  alt: string
  silhouette?: boolean
  className?: string
}

export function StickerImage({
  src,
  alt,
  silhouette = false,
  className = '',
}: StickerImageProps) {
  return (
    <img
      src={src}
      alt={silhouette ? '' : alt}
      aria-hidden={silhouette}
      draggable={false}
      className={[
        'select-none object-contain',
        silhouette ? 'brightness-0 opacity-25' : '',
        className,
      ].join(' ')}
    />
  )
}
