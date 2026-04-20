'use client'
import React from 'react'
import { AsciiParams, CHARSETS, ColorMode } from '@/lib/asciiEngine'

interface Props {
  open: boolean
  params: AsciiParams
  onChange: (p: Partial<AsciiParams>) => void
  darkMode: boolean
  onToggleDark: () => void
  onClose: () => void
}

function Label({ children }: { children: string }) {
  return <p className="text-[10px] tracking-widest text-neutral-400 dark:text-neutral-500 uppercase mb-2">{children}</p>
}

function Divider() {
  return <div className="border-t border-neutral-100 dark:border-neutral-800 my-4" />
}

function Slider({ label, value, min, max, step = 1, onChange }: {
  label: string; value: number; min: number; max: number; step?: number
  onChange: (v: number) => void
}) {
  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState('')

  function startEdit() { setDraft(String(value)); setEditing(true) }
  function commit() {
    const n = Number(draft)
    if (!isNaN(n)) onChange(Math.max(min, Math.min(max, n)))
    setEditing(false)
  }

  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-[10px] tracking-widest text-neutral-400 dark:text-neutral-500 uppercase">{label}</span>
        {editing ? (
          <input
            autoFocus type="number" value={draft} min={min} max={max}
            onChange={e => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false) }}
            className="w-12 bg-transparent border-b border-neutral-300 dark:border-neutral-600 text-[10px] font-mono
              text-neutral-900 dark:text-neutral-100 text-right focus:outline-none
              [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
        ) : (
          <button
            onClick={startEdit}
            className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white tabular-nums"
          >
            {value}
          </button>
        )}
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full cursor-pointer"
      />
    </div>
  )
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex justify-between items-center mb-3">
      <span className="text-[10px] tracking-widest text-neutral-400 dark:text-neutral-500 uppercase">{label}</span>
      <button
        onClick={() => onChange(!value)}
        className={`w-8 h-4 rounded-full transition-colors relative ${value ? 'bg-neutral-900 dark:bg-white' : 'bg-neutral-200 dark:bg-neutral-700'}`}
      >
        <span className={`absolute top-[2px] w-3 h-3 rounded-full transition-all ${
          value
            ? 'left-[18px] bg-white dark:bg-neutral-900'
            : 'left-[2px] bg-white dark:bg-neutral-400'
        }`} />
      </button>
    </div>
  )
}

function ChipBtn({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`py-1.5 px-2 text-[10px] tracking-wider uppercase border transition-all ${
        selected
          ? 'border-neutral-900 dark:border-neutral-300 text-neutral-900 dark:text-neutral-100 bg-black/5 dark:bg-white/10'
          : 'border-neutral-200 dark:border-neutral-700 text-neutral-400 dark:text-neutral-500 hover:border-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300'
      }`}
    >
      {children}
    </button>
  )
}

function ColorSwatch({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center justify-between mb-2">
      <span className="text-[10px] tracking-widest text-neutral-400 dark:text-neutral-500 uppercase">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-mono text-neutral-400 dark:text-neutral-500">{value}</span>
        <label className="relative cursor-pointer">
          <div className="w-5 h-5 border border-neutral-200 dark:border-neutral-700 hover:border-neutral-500 transition-colors" style={{ background: value }} />
          <input type="color" value={value} onChange={e => onChange(e.target.value)}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
        </label>
      </div>
    </div>
  )
}

function CustomCharInput({ onApply }: { onApply: (v: string) => void }) {
  const [value, setValue] = React.useState('')
  function apply() { if (value.trim()) { onApply(value.trim()); setValue('') } }
  return (
    <div className="flex gap-1 mb-1">
      <input
        type="text" value={value} placeholder="Custom chars..."
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') apply() }}
        className="flex-1 min-w-0 bg-transparent border border-neutral-200 dark:border-neutral-700 px-2 py-1.5
          text-[10px] font-mono text-neutral-700 dark:text-neutral-300
          placeholder-neutral-300 dark:placeholder-neutral-600 focus:outline-none focus:border-neutral-500"
      />
      <button onClick={apply}
        className="px-2 py-1.5 text-[10px] border border-neutral-200 dark:border-neutral-700 text-neutral-400
          hover:border-neutral-900 dark:hover:border-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors shrink-0"
      >
        <i className="ri-check-line" />
      </button>
    </div>
  )
}

const BG_GRAY  = ['#000000', '#2d2d2d', '#5a5a5a', '#888', '#b5b5b5', '#e0e0e0', '#ffffff']
const BG_COLOR = ['#fdf6e3', '#fff0f0', '#fce8ff', '#e8f0ff', '#e8fff2', '#0d1117', '#1a1a2e']
const FG_PRESETS = ['#ffffff', '#cccccc', '#00ff88', '#ff6b35', '#4fc3f7', '#ffd700', '#ff4ede']

export function SettingsPanel({ open, params, onChange, darkMode, onToggleDark, onClose }: Props) {
  const charsetKeys = Object.keys(CHARSETS)

  return (
    /* Slide in from the RIGHT — narrower so the left portion of the card stays visible */
    <div
      className={`absolute top-0 right-0 bottom-0 z-20 flex flex-col bg-white dark:bg-[#1a1a1a]
        transition-all duration-300 ease-in-out
        ${open ? 'translate-x-0 shadow-[-4px_0_16px_rgba(0,0,0,0.06)]' : 'translate-x-full shadow-none'}`}
      style={{ width: '62%' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-neutral-100 dark:border-neutral-800 shrink-0">
        <span className="text-[11px] tracking-[0.25em] uppercase text-neutral-900 dark:text-white font-medium">
          Parameters
        </span>
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleDark}
            className="flex items-center gap-1.5 text-[10px] tracking-widest uppercase text-neutral-400 dark:text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors"
          >
            <i className={`text-sm ${darkMode ? 'ri-sun-line' : 'ri-moon-line'}`} />
            {darkMode ? 'Light' : 'Dark'}
          </button>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center text-neutral-400 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            <i className="ri-close-line text-base" />
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto scrollbar-none px-5 py-4">

        <Label>Character Set</Label>
        <div className="grid grid-cols-2 gap-1 mb-2 p-px">
          {charsetKeys.map(key => (
            <ChipBtn key={key} selected={params.charset === CHARSETS[key]} onClick={() => onChange({ charset: CHARSETS[key] })}>
              {key}
            </ChipBtn>
          ))}
        </div>
        <CustomCharInput onApply={v => onChange({ charset: v })} />

        <Divider />

        <Slider label="Resolution" value={params.cols}       min={20}   max={220} onChange={v => onChange({ cols: v })} />
        <Slider label="FPS"        value={params.fps}        min={1}    max={60}  onChange={v => onChange({ fps: v })} />
        <Slider label="Brightness" value={params.brightness} min={-100} max={100} onChange={v => onChange({ brightness: v })} />
        <Slider label="Contrast"   value={params.contrast}   min={-128} max={128} onChange={v => onChange({ contrast: v })} />

        <Divider />

        <Toggle label="Invert" value={params.invert} onChange={v => onChange({ invert: v })} />

        <Divider />

        <Label>Color Mode</Label>
        <div className="grid grid-cols-3 mb-4">
          {(['bw', 'color', 'single'] as ColorMode[]).map((mode, i) => (
            <button
              key={mode}
              onClick={() => onChange({ colorMode: mode })}
              className={`relative py-1.5 text-[10px] uppercase text-center border transition-all
                ${i > 0 ? '-ml-px' : ''}
                ${params.colorMode === mode
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 border-neutral-900 dark:border-white z-10'
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-400 dark:text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 hover:z-10'
                }`}
            >
              {mode === 'bw' ? 'B&W' : mode === 'color' ? 'Color' : 'Custom'}
            </button>
          ))}
        </div>

        {params.colorMode === 'single' && (
          <div className="mb-4">
            <ColorSwatch label="Foreground" value={params.fgColor} onChange={v => onChange({ fgColor: v })} />
            <div className="flex flex-wrap gap-1 mt-1 p-px">
              {FG_PRESETS.map(c => (
                <button key={c} onClick={() => onChange({ fgColor: c })} title={c}
                  className="w-5 h-5 border border-neutral-200 dark:border-neutral-700 hover:border-neutral-500 transition-colors"
                  style={{ background: c, ...(params.fgColor === c ? { outline: '1px solid #999', outlineOffset: '1.5px' } : {}) }}
                />
              ))}
            </div>
          </div>
        )}

        <Divider />

        <ColorSwatch label="Background" value={params.bgColor} onChange={v => onChange({ bgColor: v })} />
        <div className="flex flex-wrap gap-1 mb-1.5 p-[2px]">
          {BG_GRAY.map(c => (
            <button key={c} onClick={() => onChange({ bgColor: c })} title={c}
              className="w-5 h-5 border border-neutral-200 dark:border-neutral-700 hover:border-neutral-500 transition-colors"
              style={{ background: c, ...(params.bgColor === c ? { outline: '1px solid #999', outlineOffset: '1.5px' } : {}) }}
            />
          ))}
        </div>
        <div className="flex flex-wrap gap-1 mb-6 p-[2px]">
          {BG_COLOR.map(c => (
            <button key={c} onClick={() => onChange({ bgColor: c })} title={c}
              className="w-5 h-5 border border-neutral-200 dark:border-neutral-700 hover:border-neutral-500 transition-colors"
              style={{ background: c, ...(params.bgColor === c ? { outline: '1px solid #999', outlineOffset: '1.5px' } : {}) }}
            />
          ))}
        </div>

      </div>
    </div>
  )
}
