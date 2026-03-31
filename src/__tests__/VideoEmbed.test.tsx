import { render, screen } from '@testing-library/react'
import { VideoEmbed } from '@/components/VideoEmbed'

describe('VideoEmbed', () => {
  it('renders an iframe for a YouTube URL with correct src', () => {
    render(<VideoEmbed url="https://www.youtube.com/watch?v=dQw4w9WgXcQ" />)

    const embed = screen.getByTestId('video-embed')
    expect(embed).toBeInTheDocument()

    const iframe = embed.querySelector('iframe')
    expect(iframe).toBeInTheDocument()
    expect(iframe).toHaveAttribute('src', 'https://www.youtube.com/embed/dQw4w9WgXcQ')
  })

  it('renders an iframe for a Vimeo URL', () => {
    render(<VideoEmbed url="https://vimeo.com/123456789" />)

    const embed = screen.getByTestId('video-embed')
    const iframe = embed.querySelector('iframe')
    expect(iframe).toBeInTheDocument()
    expect(iframe).toHaveAttribute('src', 'https://player.vimeo.com/video/123456789')
  })

  it('renders a "Watch Video →" link for an unsupported URL', () => {
    render(<VideoEmbed url="https://example.com/video" />)

    expect(screen.getByTestId('video-embed')).toBeInTheDocument()
    const link = screen.getByText('Watch Video →')
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', 'https://example.com/video')
  })

  it('has data-testid="video-embed"', () => {
    render(<VideoEmbed url="https://www.youtube.com/watch?v=dQw4w9WgXcQ" />)
    expect(screen.getByTestId('video-embed')).toBeInTheDocument()
  })
})
