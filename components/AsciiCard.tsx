'use client'
import { useRef, useState } from 'react'
import { AsciiParams, CHARSETS } from '@/lib/asciiEngine'
import { useAsciiRenderer } from '@/hooks/useAsciiRenderer'
import { SettingsPanel } from './SettingsPanel'

const DEFAULT_PARAMS: AsciiParams = {
  cols: 110,
  fps: 24,
  brightness: 0,
  contrast: 0,
  invert: false,
  colorMode: 'single',
  fgColor: '#5250e0',
  bgColor: '#ffffff',
  charset: CHARSETS.digits,
}

interface Props {
  title: string
  description: string
  darkMode: boolean
  onToggleDark: () => void
  defaultFgColor?: string
}

/** Four L-shaped corner brackets — z-30 so they sit above the inner card surface */
function CornerBrackets() {
  const base = 'absolute pointer-events-none z-30 w-4 h-4 text-neutral-700 dark:text-neutral-400'
  const bw = '1.5px'
  const bc = { borderColor: 'currentColor' }
  return (
    <>
      <div className={`${base} top-0 left-0`}     style={{ borderTopWidth: bw, borderLeftWidth: bw,    ...bc }} />
      <div className={`${base} top-0 right-0`}    style={{ borderTopWidth: bw, borderRightWidth: bw,   ...bc }} />
      <div className={`${base} bottom-0 left-0`}  style={{ borderBottomWidth: bw, borderLeftWidth: bw,  ...bc }} />
      <div className={`${base} bottom-0 right-0`} style={{ borderBottomWidth: bw, borderRightWidth: bw, ...bc }} />
    </>
  )
}

function DropZone({ isDragging }: { isDragging: boolean }) {
  return (
    <div className="flex items-center justify-center w-full h-full">
      <div className={`flex flex-col items-center gap-3 border border-dashed px-10 py-9 transition-all duration-200 ${
        isDragging
          ? 'border-neutral-500 dark:border-neutral-400 bg-black/5 dark:bg-white/5 scale-[1.02]'
          : 'border-neutral-200 dark:border-neutral-700'
      }`}>
        <i className={`text-[26px] transition-colors ${
          isDragging
            ? 'ri-drag-drop-2-fill text-neutral-600 dark:text-neutral-300'
            : 'ri-film-line text-neutral-300 dark:text-neutral-600'
        }`} />
        <p className="text-[10px] tracking-[0.22em] uppercase text-neutral-400 dark:text-neutral-500">
          {isDragging ? 'Release to Convert' : 'Drop Video Here'}
        </p>
      </div>
    </div>
  )
}

/** Capture current canvas frame and download as JPEG for Instagram */
function downloadCanvas(canvas: HTMLCanvasElement | null) {
  if (!canvas) return
  canvas.toBlob(
    blob => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `ascii-art-${Date.now()}.jpg`
      a.click()
      URL.revokeObjectURL(url)
    },
    'image/jpeg',
    0.95,
  )
}

export function AsciiCard({ title: propTitle, description: propDesc, darkMode, onToggleDark, defaultFgColor }: Props) {
  const videoRef     = useRef<HTMLVideoElement>(null)
  const canvasRef    = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const dropUrlRef   = useRef('')

  const [params, setParams] = useState<AsciiParams>({
    ...DEFAULT_PARAMS,
    fgColor: defaultFgColor ?? DEFAULT_PARAMS.fgColor,
  })
  const [renderActive, setRenderActive] = useState(false)
  const [isDragging,   setIsDragging]   = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  // AI-generated title/description — starts from props, updated after video analysis
  const [title,       setTitle]       = useState(propTitle)
  const [description, setDescription] = useState(propDesc)
  const [analyzing,   setAnalyzing]   = useState(false)

  useAsciiRenderer(videoRef, canvasRef, containerRef, params, renderActive)

  function updateParams(patch: Partial<AsciiParams>) {
    setParams(prev => ({ ...prev, ...patch }))
  }

  /** Extract first frame from video, send to Gemini, update title + description */
  async function analyzeFrame(video: HTMLVideoElement) {
    setAnalyzing(true)
    try {
      const W = Math.min(640, video.videoWidth || 640)
      const H = Math.round(W * (video.videoHeight || W) / (video.videoWidth || W))
      const fc = document.createElement('canvas')
      fc.width = W; fc.height = H
      fc.getContext('2d')!.drawImage(video, 0, 0, W, H)
      const base64 = fc.toDataURL('image/jpeg', 0.8).split(',')[1]

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64 }),
      })
      if (res.ok) {
        const { title: t, description: d } = await res.json()
        if (t) setTitle(t)
        if (d) setDescription(d)
      }
    } catch {
      // keep original title/description on failure
    } finally {
      setAnalyzing(false)
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (!file?.type.startsWith('video/')) return
    if (dropUrlRef.current) URL.revokeObjectURL(dropUrlRef.current)
    const url = URL.createObjectURL(file)
    dropUrlRef.current = url
    const video = videoRef.current!
    video.src = url
    video.loop = true
    video.muted = true
    video.play()
      .then(() => {
        setRenderActive(true)
        analyzeFrame(video)  // fire-and-forget
      })
      .catch(console.error)
  }

  return (
    /**
     * Outer wrapper: handles sizing + corner brackets.
     * NO overflow-hidden here so brackets are fully visible at corners.
     */
    <div
      className="relative flex-shrink-0"
      style={{ width: 'clamp(300px, 41vw, 548px)', height: 'clamp(480px, 84vh, 920px)' }}
    >
      <CornerBrackets />

      {/* Inner card: white/dark bg + overflow-hidden for settings slide */}
      <div className="absolute inset-0 bg-white dark:bg-[#1c1c1c] flex flex-col overflow-hidden">

        {/* ── Video / ASCII area (upper 60%) ── */}
        <div
          ref={containerRef}
          className="relative overflow-hidden transition-colors duration-300"
          style={{ height: '60%', background: params.bgColor }}
          onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragging(false) }}
          onDrop={handleDrop}
        >
          {renderActive
            ? <canvas ref={canvasRef} style={{ display: 'block', position: 'absolute', inset: 0 }} />
            : <DropZone isDragging={isDragging} />
          }
        </div>

        {/* ── Info area (lower 40%) ── */}
        <div
          className="flex flex-col justify-between px-6 pt-12 pb-6"
          style={{ height: '40%' }}
        >
          <div className="overflow-hidden">
            {analyzing ? (
              <>
                <div className="h-8 w-3/4 bg-neutral-100 dark:bg-neutral-800 animate-pulse mb-3 rounded-sm" />
                <div className="h-3 w-full  bg-neutral-100 dark:bg-neutral-800 animate-pulse mb-1.5 rounded-sm" />
                <div className="h-3 w-2/3  bg-neutral-100 dark:bg-neutral-800 animate-pulse rounded-sm" />
              </>
            ) : (
              <>
                <h2 className="font-playfair text-[26px] leading-[1.22] text-neutral-900 dark:text-white mb-2.5 line-clamp-2">
                  {title}
                </h2>
                <p className="text-[14px] text-neutral-500 dark:text-neutral-400 leading-relaxed line-clamp-3">
                  {description}
                </p>
              </>
            )}
          </div>

          {/* Bottom bar */}
          <div className="flex items-center justify-between gap-2">
            {/* Left: decorative labels */}
            <div className="flex gap-1.5 shrink-0">
              <span className="px-2.5 py-1 text-[9px] tracking-widest uppercase border border-neutral-200 dark:border-neutral-700 text-neutral-400 dark:text-neutral-500 select-none">
                ASCII
              </span>
              <span className="px-2.5 py-1 text-[9px] tracking-widest uppercase border border-neutral-200 dark:border-neutral-700 text-neutral-400 dark:text-neutral-500 select-none">
                VIDEO
              </span>
            </div>

            {/* Right: action buttons */}
            <div className="flex items-center gap-1.5">
              {/* Instagram share — gray, download current frame */}
              <button
                onClick={() => downloadCanvas(canvasRef.current)}
                disabled={!renderActive}
                title="Download as image to share on Instagram"
                className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] tracking-[0.1em] uppercase transition-all
                  border border-neutral-200 dark:border-neutral-700 text-neutral-500 dark:text-neutral-400
                  hover:border-neutral-500 dark:hover:border-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-200
                  disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <i className="ri-instagram-line text-[12px]" />
                Share
              </button>

              {/* Settings */}
              <button
                onClick={() => setShowSettings(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] tracking-[0.1em] uppercase transition-opacity hover:opacity-75
                  bg-neutral-900 dark:bg-white text-white dark:text-neutral-900"
              >
                <i className="ri-settings-3-line text-[11px]" />
                Settings
                <i className="ri-arrow-right-up-line text-[11px]" />
              </button>
            </div>
          </div>
        </div>

        {/* ── Settings overlay (slides in from right) ── */}
        <SettingsPanel
          open={showSettings}
          params={params}
          onChange={updateParams}
          darkMode={darkMode}
          onToggleDark={onToggleDark}
          onClose={() => setShowSettings(false)}
        />

      </div>{/* /inner card */}

      <video ref={videoRef} className="hidden" playsInline muted loop />
    </div>
  )
}
