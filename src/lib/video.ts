interface VideoInfo {
  provider: 'youtube' | 'vimeo' | 'loom' | 'other'
  embedUrl: string
}

export function parseVideoUrl(url: string): VideoInfo {
  // YouTube: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/
  )
  if (ytMatch) {
    return { provider: 'youtube', embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}` }
  }

  // Vimeo: vimeo.com/ID
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/)
  if (vimeoMatch) {
    return { provider: 'vimeo', embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}` }
  }

  // Loom: loom.com/share/ID
  const loomMatch = url.match(/loom\.com\/share\/([\w]+)/)
  if (loomMatch) {
    return { provider: 'loom', embedUrl: `https://www.loom.com/embed/${loomMatch[1]}` }
  }

  return { provider: 'other', embedUrl: url }
}

export function isValidVideoUrl(url: string): boolean {
  const { provider } = parseVideoUrl(url)
  return provider !== 'other'
}
