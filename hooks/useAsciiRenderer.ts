'use client'
import { useEffect, useRef, useCallback } from 'react'
import { processFrame, AsciiParams, AsciiCell, CHAR_ASPECT } from '@/lib/asciiEngine'

function paintCells(
  canvas: HTMLCanvasElement,
  cells: AsciiCell[],
  cols: number,
  rows: number,
  CHAR_W: number,
  CHAR_H: number,
  FONT_SIZE: number,
  bgColor: string,
  dpr: number,
  cssW: number,   // force CSS dimensions to fill container exactly
  cssH: number,
) {
  const physW = Math.round(cssW * dpr)
  const physH = Math.round(cssH * dpr)
  if (canvas.width !== physW) canvas.width = physW
  if (canvas.height !== physH) canvas.height = physH
  canvas.style.width = `${cssW}px`
  canvas.style.height = `${cssH}px`
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.fillStyle = bgColor
  ctx.fillRect(0, 0, cssW, cssH)
  ctx.font = `${FONT_SIZE}px "JetBrains Mono", monospace`
  ctx.textBaseline = 'top'
  for (let i = 0; i < cells.length; i++) {
    const { char, r, g, b } = cells[i]
    ctx.fillStyle = `rgb(${r},${g},${b})`
    ctx.fillText(char, (i % cols) * CHAR_W, Math.floor(i / cols) * CHAR_H)
  }
}

export function useAsciiRenderer(
  sourceRef: React.RefObject<HTMLVideoElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  containerRef: React.RefObject<HTMLElement | null>,
  params: AsciiParams,
  active: boolean,
) {
  const samplerRef = useRef<HTMLCanvasElement | null>(null)
  const rafRef = useRef<number>(0)
  const paramsRef = useRef(params)
  const containerSizeRef = useRef({ width: 0, height: 0 })
  const lastFrameRef = useRef(0)

  paramsRef.current = params

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(entries => {
      const r = entries[0].contentRect
      containerSizeRef.current = { width: r.width, height: r.height }
    })
    ro.observe(el)
    containerSizeRef.current = { width: el.clientWidth, height: el.clientHeight }
    return () => ro.disconnect()
  }, [containerRef])

  const renderFrame = useCallback(() => {
    const canvasEl = canvasRef.current
    if (!canvasEl) { rafRef.current = requestAnimationFrame(renderFrame); return }

    const video = sourceRef.current
    if (!video || video.readyState < 2 || !video.videoWidth) {
      rafRef.current = requestAnimationFrame(renderFrame)
      return
    }

    const now = performance.now()
    const p = paramsRef.current
    if (now - lastFrameRef.current < 1000 / (p.fps || 30)) {
      rafRef.current = requestAnimationFrame(renderFrame)
      return
    }
    lastFrameRef.current = now

    const { width: cW, height: cH } = containerSizeRef.current
    if (!cW || !cH) { rafRef.current = requestAnimationFrame(renderFrame); return }

    // Fill container: derive character grid from container dimensions
    const CHAR_W = cW / p.cols
    const CHAR_H = CHAR_W / CHAR_ASPECT
    const FONT_SIZE = Math.round(CHAR_H)
    const rows = Math.max(1, Math.round(cH / CHAR_H))

    // Cover-crop video to match container AR before sampling
    const containerAR = cW / cH
    const sourceAR = video.videoWidth / video.videoHeight
    let sx = 0, sy = 0, sw = video.videoWidth, sh = video.videoHeight
    if (sourceAR > containerAR) {
      // video wider than container — crop left/right
      sw = video.videoHeight * containerAR
      sx = (video.videoWidth - sw) / 2
    } else {
      // video taller — crop top/bottom
      sh = video.videoWidth / containerAR
      sy = (video.videoHeight - sh) / 2
    }

    if (!samplerRef.current) samplerRef.current = document.createElement('canvas')
    const sampler = samplerRef.current
    sampler.width = p.cols
    sampler.height = rows
    const sCtx = sampler.getContext('2d', { willReadFrequently: true })!
    sCtx.drawImage(video, sx, sy, sw, sh, 0, 0, p.cols, rows)
    const cells = processFrame(sCtx.getImageData(0, 0, p.cols, rows), p)

    const dpr = window.devicePixelRatio || 1
    paintCells(canvasEl, cells, p.cols, rows, CHAR_W, CHAR_H, FONT_SIZE, p.bgColor, dpr, cW, cH)

    rafRef.current = requestAnimationFrame(renderFrame)
  }, [sourceRef, canvasRef])

  useEffect(() => {
    if (active) {
      rafRef.current = requestAnimationFrame(renderFrame)
    } else {
      cancelAnimationFrame(rafRef.current)
    }
    return () => cancelAnimationFrame(rafRef.current)
  }, [active, renderFrame])
}
