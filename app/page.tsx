'use client'

import { useState, useRef } from 'react'

type MediaType = 'video' | 'audio' | 'image'
type AppMode = 'dl' | 'cmd'

interface HistoryItem {
  id: string; url: string; platform: string
  type: MediaType; format: string; quality: string; ts: Date
}

const VIDEO_Q = [
  { l: 'Best', v: 'best', n: 'highest' }, { l: '4K', v: '2160', n: '2160p' },
  { l: '1080p', v: '1080', n: 'Full HD' }, { l: '720p', v: '720', n: 'HD' },
  { l: '480p', v: '480', n: '' }, { l: '360p', v: '360', n: '' },
]
const AUDIO_Q = [
  { l: 'Best', v: '0', n: 'highest' }, { l: '320', v: '320', n: 'kbps' },
  { l: '192', v: '192', n: 'kbps' }, { l: '128', v: '128', n: 'kbps' },
  { l: '96', v: '96', n: 'kbps' },
]
const VIDEO_F = ['mp4', 'mkv', 'webm', 'mov', 'avi']
const AUDIO_F = ['mp3', 'aac', 'flac', 'ogg', 'wav', 'opus']
const IMAGE_F = ['jpg', 'png', 'webp']

function detectPlatform(url: string) {
  if (!url) return null
  const l = url.toLowerCase()
  if (l.includes('youtube') || l.includes('youtu.be')) return 'YouTube'
  if (l.includes('tiktok')) return 'TikTok'
  if (l.includes('instagram')) return 'Instagram'
  if (l.includes('twitter') || l.includes('x.com')) return 'Twitter/X'
  if (l.includes('vimeo')) return 'Vimeo'
  if (l.includes('facebook') || l.includes('fb.watch')) return 'Facebook'
  if (l.includes('twitch')) return 'Twitch'
  if (l.includes('bilibili')) return 'Bilibili'
  try { return new URL(url).hostname.replace('www.', '') } catch { return 'Unknown' }
}

function buildCommand(url: string, type: MediaType, quality: string, format: string, subs: boolean, thumb: boolean) {
  if (!url) return ''
  const p: string[] = ['yt-dlp']
  if (type === 'audio') {
    p.push('-x', `--audio-format ${format}`)
    if (quality !== '0') p.push(`--audio-quality ${quality}`)
  } else if (type === 'video') {
    if (quality === 'best') p.push(`-f "bestvideo[ext=${format}]+bestaudio/best"`)
    else p.push(`-f "bestvideo[height<=${quality}]+bestaudio/best"`, `--merge-output-format ${format}`)
    if (subs) p.push('--write-subs --write-auto-subs', '--sub-langs "en,id"')
    if (thumb) p.push('--embed-thumbnail')
  } else {
    p.push('--write-thumbnail', '--skip-download', `--convert-thumbnails ${format}`)
  }
  p.push('-o "%(title)s.%(ext)s"', `"${url}"`)
  return p.join(' \\\n  ')
}

export default function Home() {
  const [url, setUrl] = useState('')
  const [type, setType] = useState<MediaType>('video')
  const [quality, setQuality] = useState('1080')
  const [format, setFormat] = useState('mp4')
  const [subs, setSubs] = useState(false)
  const [thumb, setThumb] = useState(false)
  const [mode, setMode] = useState<AppMode>('dl')
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState<string>('')
  const inputRef = useRef<HTMLInputElement>(null)

  const qualities = type === 'audio' ? AUDIO_Q : VIDEO_Q
  const formats = type === 'audio' ? AUDIO_F : type === 'image' ? IMAGE_F : VIDEO_F
  const platform = detectPlatform(url)
  const command = buildCommand(url, type, quality, format, subs, thumb)
  const isValid = url.startsWith('http://') || url.startsWith('https://')

  function handleTypeChange(t: MediaType) {
    setType(t)
    if (t === 'audio') { setQuality('0'); setFormat('mp3') }
    else if (t === 'image') { setFormat('jpg') }
    else { setQuality('1080'); setFormat('mp4') }
  }

  function handleDownload() {
    if (!isValid) return
    const params = new URLSearchParams(); params.set('url', url)
    if (type === 'audio') { params.set('downloadMode', 'audio'); params.set('audioFormat', format) }
    window.open(`https://cobalt.tools/?${params.toString()}`, '_blank')
    setStatus('Opening Cobalt downloader in new tab…')
    const item: HistoryItem = { id: Date.now().toString(), url, platform: platform || 'Unknown', type, format, quality, ts: new Date() }
    setHistory(prev => [item, ...prev.slice(0, 19)])
  }

  function copyCmd() {
    navigator.clipboard.writeText(command)
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }

  function pasteUrl() {
    navigator.clipboard.readText().then(t => { setUrl(t); inputRef.current?.focus() }).catch(() => inputRef.current?.focus())
  }

  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })

  return (
    <main style={{ position: 'relative', zIndex: 1 }}>
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '0 24px 80px' }}>

        {/* Masthead */}
        <header style={{ borderBottom: '2px solid var(--ink)', padding: '40px 0 16px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 40 }}>
          <div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--copper)', marginBottom: 6 }}>
              Vol. I · Issue No. 1 · Universal Downloader
            </div>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: 52, lineHeight: 1, letterSpacing: '-0.02em' }}>
              Media<em style={{ color: 'var(--copper)', fontStyle: 'italic' }}>DL</em>
            </h1>
          </div>
          <div style={{ textAlign: 'right', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--ink3)', lineHeight: 1.8, paddingBottom: 4 }}>
            1500+ Platforms<br />Video · Audio · Image<br />
            <span style={{ color: 'var(--copper)' }}>{today}</span>
          </div>
        </header>

        {/* Stats */}
        <div style={{ display: 'flex', border: '1px solid var(--rule)', marginBottom: 32 }}>
          {[['4K', 'Max Quality'], ['11', 'Formats'], ['1500+', 'Platforms'], ['Free', 'Open Source']].map(([num, label]) => (
            <div key={label} style={{ flex: 1, padding: '12px 16px', borderRight: '1px solid var(--rule)', textAlign: 'center' }}
              className="last:border-r-0">
              <div style={{ fontFamily: 'var(--serif)', fontSize: 28, lineHeight: 1 }}>{num}</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ink3)', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* URL */}
        <div style={{ marginBottom: 32 }}>
          <SectionRule label="01 — Source URL" />
          <div style={{ display: 'flex', border: '1px solid var(--ink)', background: 'var(--cream)' }}>
            <input
              ref={inputRef} type="url" value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              style={{ flex: 1, padding: '14px 16px', fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--ink)', background: 'transparent', border: 'none', outline: 'none' }}
            />
            <button onClick={pasteUrl}
              style={{ padding: '14px 18px', background: 'var(--ink)', color: 'var(--cream)', border: 'none', cursor: 'pointer', fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Paste
            </button>
          </div>
          {platform && url && (
            <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--copper)', marginTop: 8 }}>↳ {platform} detected</div>
          )}
        </div>

        {/* Type */}
        <div style={{ marginBottom: 32 }}>
          <SectionRule label="02 — Media Type" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', border: '1px solid var(--ink)' }}>
            {(['video', 'audio', 'image'] as MediaType[]).map((t, i) => (
              <button key={t} onClick={() => handleTypeChange(t)}
                style={{
                  padding: '14px 12px', border: 'none', background: type === t ? 'var(--ink)' : 'transparent',
                  cursor: 'pointer', color: type === t ? 'var(--cream)' : 'var(--ink3)',
                  borderRight: i < 2 ? '1px solid var(--ink)' : 'none',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, transition: 'all 0.15s',
                  fontFamily: 'var(--sans)', fontSize: 13, fontWeight: 500,
                }}>
                <span style={{ fontSize: 18 }}>{t === 'video' ? '▶' : t === 'audio' ? '♫' : '⊡'}</span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  {t === 'image' ? 'Thumbnail' : t}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Quality */}
        {type !== 'image' && (
          <div style={{ marginBottom: 24 }}>
            <SectionRule label={`03 — ${type === 'audio' ? 'Bitrate' : 'Resolution'}`} />
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${qualities.length}, 1fr)`, border: '1px solid var(--rule)' }}>
              {qualities.map((q, i) => (
                <button key={q.v} onClick={() => setQuality(q.v)}
                  style={{
                    padding: '10px 6px', border: 'none', cursor: 'pointer', textAlign: 'center',
                    borderRight: i < qualities.length - 1 ? '1px solid var(--rule)' : 'none',
                    background: quality === q.v ? 'var(--copper-light)' : 'transparent',
                    transition: 'all 0.15s',
                  }}>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 500, color: quality === q.v ? 'var(--copper)' : 'var(--ink2)', display: 'block' }}>{q.l}</span>
                  {q.n && <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--ink3)', display: 'block', marginTop: 2 }}>{q.n}</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Format */}
        <div style={{ marginBottom: 32 }}>
          <SectionRule label="04 — Output Format" />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {formats.map(f => (
              <button key={f} onClick={() => setFormat(f)}
                style={{
                  padding: '8px 14px', border: `1px solid ${format === f ? 'var(--copper)' : 'var(--rule)'}`,
                  background: format === f ? 'var(--copper-light)' : 'transparent',
                  cursor: 'pointer', fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 500,
                  color: format === f ? 'var(--copper)' : 'var(--ink3)', transition: 'all 0.15s',
                }}>
                .{f}
              </button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        {type === 'video' && (
          <div style={{ marginBottom: 32 }}>
            <SectionRule label="05 — Options" />
            <div style={{ display: 'flex', gap: 24, padding: '16px', border: '1px solid var(--rule)' }}>
              {[
                { label: 'Subtitles (EN + ID)', val: subs, toggle: () => setSubs(!subs) },
                { label: 'Embed Thumbnail', val: thumb, toggle: () => setThumb(!thumb) },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={item.toggle}>
                  <div style={{
                    width: 36, height: 18, border: `1px solid ${item.val ? 'var(--ink)' : 'var(--rule)'}`,
                    background: item.val ? 'var(--ink)' : 'var(--cream2)',
                    position: 'relative', transition: 'all 0.2s', flexShrink: 0,
                  }}>
                    <div style={{
                      position: 'absolute', top: 2, left: item.val ? 20 : 2,
                      width: 12, height: 12,
                      background: item.val ? 'var(--cream)' : 'var(--ink3)',
                      transition: 'all 0.2s',
                    }} />
                  </div>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--ink3)' }}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mode Tabs */}
        <div style={{ marginBottom: 32 }}>
          <SectionRule label="06 — Action" />
          <div style={{ display: 'flex', borderBottom: '1px solid var(--ink)' }}>
            {[['dl', 'Download Now'], ['cmd', 'CLI Command']].map(([m, label]) => (
              <button key={m} onClick={() => setMode(m as AppMode)}
                style={{
                  padding: '10px 20px', border: 'none', background: 'transparent', cursor: 'pointer',
                  fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase',
                  color: mode === m ? 'var(--copper)' : 'var(--ink3)',
                  borderBottom: `2px solid ${mode === m ? 'var(--copper)' : 'transparent'}`,
                  marginBottom: -1, transition: 'all 0.15s',
                }}>{label}</button>
            ))}
          </div>

          <div style={{ border: '1px solid var(--ink)', borderTop: 'none', padding: 24 }}>
            {mode === 'dl' ? (
              <>
                <button onClick={handleDownload} disabled={!isValid}
                  style={{
                    width: '100%', padding: 20, background: 'var(--ink)', color: 'var(--cream)',
                    border: 'none', cursor: isValid ? 'pointer' : 'not-allowed',
                    fontFamily: 'var(--serif)', fontSize: 24, letterSpacing: '0.02em',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                    opacity: isValid ? 1 : 0.4, position: 'relative', overflow: 'hidden',
                    transition: 'all 0.2s',
                  }}>
                  <span>Download via Cobalt</span>
                  <span style={{ fontSize: 20 }}>→</span>
                </button>
                {status && (
                  <div style={{ marginTop: 12, padding: '10px 14px', border: '1px solid #2D6A2D', background: '#F0F8F0', fontFamily: 'var(--mono)', fontSize: 11, color: '#2D6A2D', display: 'flex', alignItems: 'center', gap: 8 }}>
                    ↳ {status}
                  </div>
                )}
                <p style={{ textAlign: 'center', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--ink3)', marginTop: 12 }}>
                  Powered by <a href="https://cobalt.tools" target="_blank" rel="noreferrer" style={{ color: 'var(--copper)', textDecoration: 'none' }}>cobalt.tools</a> — open source, privacy-first
                </p>
              </>
            ) : (
              <>
                <div style={{ background: 'var(--ink)', position: 'relative', minHeight: 80 }}>
                  <pre style={{ color: '#a8d8a8', fontFamily: 'var(--mono)', fontSize: 12, lineHeight: 1.8, padding: 20, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                    {command || <span style={{ color: '#6B6658', fontStyle: 'italic' }}>Enter a URL above to generate the yt-dlp command…</span>}
                  </pre>
                  {command && (
                    <button onClick={copyCmd}
                      style={{ position: 'absolute', top: 12, right: 12, padding: '6px 12px', background: 'transparent', color: '#a8d8a8', border: '1px solid rgba(168,216,168,0.3)', cursor: 'pointer', fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      {copied ? 'Copied ✓' : 'Copy'}
                    </button>
                  )}
                </div>
                <p style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--ink3)', marginTop: 10 }}>
                  Install: <span style={{ color: 'var(--ink2)' }}>pip install yt-dlp</span> — run in local terminal
                </p>
              </>
            )}
          </div>
        </div>

        {/* History */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--ink3)' }}>
            <span style={{ width: 20, height: 1, background: 'var(--rule)', display: 'inline-block' }} />
            Download History
            <span style={{ flex: 1, height: 1, background: 'var(--rule)', display: 'inline-block' }} />
            {history.length > 0 && (
              <button onClick={() => setHistory([])} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Clear</button>
            )}
          </div>
          <div style={{ border: '1px solid var(--rule)' }}>
            {history.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--ink3)', fontStyle: 'italic' }}>
                No downloads yet — results appear here
              </div>
            ) : history.map((item, i) => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderBottom: i < history.length - 1 ? '1px solid var(--rule)' : 'none' }}>
                <div style={{ width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cream2)', fontSize: 10, flexShrink: 0 }}>
                  {item.type === 'video' ? '▶' : item.type === 'audio' ? '♫' : '⊡'}
                </div>
                <a href={item.url} target="_blank" rel="noreferrer"
                  style={{ flex: 1, fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--ink3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textDecoration: 'none' }}>
                  {item.platform} — {item.url.substring(0, 50)}…
                </a>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--copper)', whiteSpace: 'nowrap', flexShrink: 0 }}>
                  .{item.format}{item.quality && item.quality !== '0' ? ` · ${item.quality}` : ''}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <hr style={{ border: 'none', borderTop: '2px solid var(--ink)', margin: '40px 0 16px' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--ink3)', lineHeight: 1.8 }}>
            Powered by yt-dlp + cobalt.tools<br />For personal &amp; educational use only
          </div>
          <a href="https://deerflow.tech" target="_blank" rel="noreferrer"
            style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--ink3)', textDecoration: 'none', letterSpacing: '0.08em', opacity: 0.5 }}>
            ✦ Deerflow
          </a>
        </div>

      </div>
    </main>
  )
}

function SectionRule({ label }: { label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--ink3)' }}>
      <span style={{ width: 20, height: 1, background: 'var(--rule)', display: 'inline-block', flexShrink: 0 }} />
      {label}
      <span style={{ flex: 1, height: 1, background: 'var(--rule)', display: 'inline-block' }} />
    </div>
  )
}
