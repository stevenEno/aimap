import { parseVideoUrl } from '@/lib/video'

interface VideoEmbedProps {
  url: string
  title?: string
}

export function VideoEmbed({ url, title }: VideoEmbedProps) {
  const { provider, embedUrl } = parseVideoUrl(url)

  if (provider === 'other') {
    return (
      <div data-testid="video-embed" className="rounded-xl bg-bg-secondary border border-border p-4 flex items-center justify-center">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent-chat hover:opacity-80 transition-opacity text-sm font-medium"
        >
          Watch Video →
        </a>
      </div>
    )
  }

  return (
    <div data-testid="video-embed" className="relative w-full rounded-xl overflow-hidden" style={{ paddingBottom: '56.25%' }}>
      <iframe
        src={embedUrl}
        title={title ?? 'Video'}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="absolute inset-0 w-full h-full"
      />
    </div>
  )
}
