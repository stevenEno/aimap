import { parseVideoUrl, isValidVideoUrl } from '@/lib/video'

describe('parseVideoUrl', () => {
  it('parses a YouTube watch URL', () => {
    const result = parseVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
    expect(result.provider).toBe('youtube')
    expect(result.embedUrl).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ')
  })

  it('parses a YouTube short URL (youtu.be)', () => {
    const result = parseVideoUrl('https://youtu.be/dQw4w9WgXcQ')
    expect(result.provider).toBe('youtube')
    expect(result.embedUrl).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ')
  })

  it('parses a YouTube embed URL', () => {
    const result = parseVideoUrl('https://www.youtube.com/embed/dQw4w9WgXcQ')
    expect(result.provider).toBe('youtube')
    expect(result.embedUrl).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ')
  })

  it('parses a Vimeo URL', () => {
    const result = parseVideoUrl('https://vimeo.com/123456789')
    expect(result.provider).toBe('vimeo')
    expect(result.embedUrl).toBe('https://player.vimeo.com/video/123456789')
  })

  it('parses a Loom share URL', () => {
    const result = parseVideoUrl('https://www.loom.com/share/abc123def456')
    expect(result.provider).toBe('loom')
    expect(result.embedUrl).toBe('https://www.loom.com/embed/abc123def456')
  })

  it('returns provider "other" and original URL for a random URL', () => {
    const url = 'https://example.com/some-video'
    const result = parseVideoUrl(url)
    expect(result.provider).toBe('other')
    expect(result.embedUrl).toBe(url)
  })
})

describe('isValidVideoUrl', () => {
  it('returns true for a YouTube URL', () => {
    expect(isValidVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(true)
  })

  it('returns true for a Vimeo URL', () => {
    expect(isValidVideoUrl('https://vimeo.com/123456789')).toBe(true)
  })

  it('returns true for a Loom URL', () => {
    expect(isValidVideoUrl('https://www.loom.com/share/abc123')).toBe(true)
  })

  it('returns false for an unsupported URL', () => {
    expect(isValidVideoUrl('https://example.com/video')).toBe(false)
  })
})
