import { useState } from 'react'
import { downloadBlob } from '@/lib/download'

const SELECT = 'mt-1 block w-full rounded border border-neutral-300 px-2 py-1 text-sm'

type Level = 'L' | 'M' | 'Q' | 'H'

export default function QrGenerator() {
  const [text, setText] = useState('')
  const [size, setSize] = useState('512')
  const [margin, setMargin] = useState('2')
  const [level, setLevel] = useState<Level>('M')
  const [png, setPng] = useState('')
  const [svg, setSvg] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const generate = async () => {
    if (!text.trim()) {
      setError('Введите текст или ссылку')
      return
    }
    setBusy(true)
    setError('')
    try {
      const QRCode = await import('qrcode')
      const options = {
        width: Number(size),
        margin: Number(margin),
        errorCorrectionLevel: level,
      }
      setPng(await QRCode.toDataURL(text, options))
      setSvg(await QRCode.toString(text, { ...options, type: 'svg' }))
    } catch {
      setError('Не удалось построить QR-код')
    } finally {
      setBusy(false)
    }
  }

  const downloadSvg = () => {
    if (!svg) return
    downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), 'qr.svg')
  }

  return (
    <div className="max-w-3xl space-y-4">
      <label className="block text-sm">
        <span className="text-neutral-600">Текст или ссылка</span>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={4}
          placeholder="https://example.com или любой текст"
          className="mt-1 block w-full resize-y rounded border border-neutral-300 px-2 py-2"
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-sm">
          <span className="text-neutral-600">Размер, px</span>
          <select value={size} onChange={(event) => setSize(event.target.value)} className={SELECT}>
            <option value="256">256</option>
            <option value="512">512</option>
            <option value="1024">1024</option>
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-neutral-600">Поля, модулей</span>
          <select value={margin} onChange={(event) => setMargin(event.target.value)} className={SELECT}>
            <option value="0">0</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="4">4</option>
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-neutral-600">Коррекция ошибок</span>
          <select
            value={level}
            onChange={(event) => setLevel(event.target.value as Level)}
            className={SELECT}
          >
            <option value="L">L — 7%</option>
            <option value="M">M — 15%</option>
            <option value="Q">Q — 25%</option>
            <option value="H">H — 30%</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void generate()}
          disabled={busy}
          className="rounded bg-neutral-900 px-4 py-1.5 text-sm text-white hover:bg-neutral-700 disabled:opacity-40"
        >
          {busy ? 'Строим…' : 'Построить QR'}
        </button>
        {png ? (
          <a
            href={png}
            download="qr.png"
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100"
          >
            Скачать PNG
          </a>
        ) : null}
        {svg ? (
          <button
            type="button"
            onClick={downloadSvg}
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100"
          >
            Скачать SVG
          </button>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {png ? (
        <div className="rounded border border-neutral-300 p-3">
          <img src={png} alt="QR-код" className="mx-auto h-64 w-64 max-w-full" />
        </div>
      ) : (
        <p className="text-sm text-neutral-500">QR-код появится здесь.</p>
      )}

      <p className="text-xs text-neutral-500">
        Код строится в браузере, данные никуда не отправляются. Чем выше коррекция, тем плотнее
        рисунок, но тем больше повреждений он выдержит.
      </p>
    </div>
  )
}
