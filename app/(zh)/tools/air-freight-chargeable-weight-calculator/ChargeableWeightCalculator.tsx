'use client'

import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Calculator, Copy, Mail, Plane, Ruler, Scale } from 'lucide-react'
import { calculateChargeableWeight, type DivisorMode } from './calculation'

type Language = 'zh' | 'en'

const numberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
})

function formatNumber(value: number) {
  return numberFormatter.format(value)
}

export default function ChargeableWeightCalculator({ language }: { language: Language }) {
  const isEnglish = language === 'en'
  const [isReady, setIsReady] = useState(false)
  const [pieces, setPieces] = useState('1')
  const [lengthCm, setLengthCm] = useState('120')
  const [widthCm, setWidthCm] = useState('80')
  const [heightCm, setHeightCm] = useState('90')
  const [grossWeightKg, setGrossWeightKg] = useState('180')
  const [divisorMode, setDivisorMode] = useState<DivisorMode>('6000')
  const [customDivisor, setCustomDivisor] = useState('6000')
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  useEffect(() => {
    setIsReady(true)
  }, [])

  const calculation = useMemo(
    () => calculateChargeableWeight({ pieces, lengthCm, widthCm, heightCm, grossWeightKg, divisorMode, customDivisor }),
    [customDivisor, divisorMode, grossWeightKg, heightCm, lengthCm, pieces, widthCm],
  )

  const result = calculation.valid ? calculation.result : null
  const rfqText = result
    ? isEnglish
      ? [
          'Please review this air freight shipment and confirm the chargeable weight.',
          `Pieces: ${formatNumber(result.pieceCount)}`,
          `Single-piece dimensions: ${formatNumber(result.length)} x ${formatNumber(result.width)} x ${formatNumber(result.height)} cm`,
          `Total gross weight: ${formatNumber(result.grossWeight)} kg`,
          `Total volume: ${formatNumber(result.totalCbm)} CBM`,
          `Volumetric-weight divisor used: ${formatNumber(result.divisor)}`,
          `Calculated volumetric weight: ${formatNumber(result.volumetricWeight)} kg`,
          `Calculated chargeable weight before carrier rounding: ${formatNumber(result.chargeableWeight)} kg`,
          'Destination airport / final delivery city:',
          'Cargo description / HS code:',
          'Required arrival date:',
        ].join('\n')
      : [
          '请核对空运路线和计费重。',
          `件数: ${formatNumber(result.pieceCount)}`,
          `单件尺寸: ${formatNumber(result.length)} x ${formatNumber(result.width)} x ${formatNumber(result.height)} cm`,
          `总毛重: ${formatNumber(result.grossWeight)} kg`,
          `总体积: ${formatNumber(result.totalCbm)} CBM`,
          `体积重除数: ${formatNumber(result.divisor)}`,
          `计算体积重: ${formatNumber(result.volumetricWeight)} kg`,
          `进位前计算计费重: ${formatNumber(result.chargeableWeight)} kg`,
          '目的机场 / 最终交付城市：',
          '货名 / HS code：',
          '最晚到货日期：',
        ].join('\n')
    : ''

  const mailtoHref = result
    ? `mailto:globegsa@gmail.com?subject=${encodeURIComponent('Air freight chargeable weight RFQ')}&body=${encodeURIComponent(rfqText)}`
    : undefined

  const inputClass =
    'mt-2 h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-base font-semibold text-slate-950 outline-none transition focus:border-amberGold focus:ring-2 focus:ring-amberGold/20'
  const fieldLabel = (en: string, zh: string) => isEnglish ? en : zh
  const invalid = (field: string) => !calculation.valid && calculation.invalidFields.includes(field)

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(rfqText)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('failed')
    }
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-amberGold">
            <Calculator className="h-5 w-5" />
            Air freight chargeable weight calculator
          </div>
          <h2 className="mt-2 text-2xl font-black text-slate-950">
            {fieldLabel('Calculate your chargeable weight', '空运计费重计算器')}
          </h2>
        </div>
        <div className="rounded-md bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
          L x W x H x pieces / {result ? formatNumber(result.divisor) : divisorMode === 'custom' ? '—' : divisorMode}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Plane className="h-4 w-4 text-amberGold" />
            {fieldLabel('Pieces', '件数 Pieces')}
          </span>
          <input disabled={!isReady} aria-label={fieldLabel('Pieces', '件数')} aria-invalid={invalid('pieces')} className={inputClass} type="number" min="1" step="1" inputMode="numeric" value={pieces} onChange={(event) => setPieces(event.target.value)} />
        </label>
        <label className="block">
          <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Scale className="h-4 w-4 text-amberGold" />
            {fieldLabel('Total gross weight (kg)', '总毛重 kg')}
          </span>
          <input disabled={!isReady} aria-label={fieldLabel('Total gross weight (kg)', '总毛重 kg')} aria-invalid={invalid('grossWeight')} className={inputClass} type="number" min="0.001" step="any" inputMode="decimal" value={grossWeightKg} onChange={(event) => setGrossWeightKg(event.target.value)} />
        </label>
        {([
          { field: 'length', value: lengthCm, setValue: setLengthCm, en: 'Single-piece length (cm)', zh: '单件长 cm' },
          { field: 'width', value: widthCm, setValue: setWidthCm, en: 'Single-piece width (cm)', zh: '单件宽 cm' },
          { field: 'height', value: heightCm, setValue: setHeightCm, en: 'Single-piece height (cm)', zh: '单件高 cm' },
        ] as const).map((dimension) => (
          <label key={dimension.field} className="block">
            <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Ruler className="h-4 w-4 text-amberGold" />
              {fieldLabel(dimension.en, dimension.zh)}
            </span>
            <input disabled={!isReady} aria-label={fieldLabel(dimension.en, dimension.zh)} aria-invalid={invalid(dimension.field)} className={inputClass} type="number" min="0.001" step="any" inputMode="decimal" value={dimension.value} onChange={(event) => dimension.setValue(event.target.value)} />
          </label>
        ))}
        <div>
          <span className="text-sm font-semibold text-slate-700">{fieldLabel('Volumetric-weight divisor', '体积重除数 Divisor')}</span>
          <div className="mt-2 grid grid-cols-3 rounded-md border border-slate-300 bg-slate-100 p-1">
            {(['6000', '5000', 'custom'] as DivisorMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                disabled={!isReady}
                onClick={() => setDivisorMode(mode)}
                aria-pressed={divisorMode === mode}
                className={`h-9 rounded px-2 text-sm font-semibold transition ${
                  divisorMode === mode ? 'bg-slate-950 text-white shadow-sm' : 'text-slate-600 hover:bg-white'
                }`}
              >
                {mode === 'custom' ? fieldLabel('Custom', '自定义') : mode}
              </button>
            ))}
          </div>
          {divisorMode === 'custom' ? (
            <input
              disabled={!isReady}
              aria-label={fieldLabel('Custom divisor', '自定义除数')}
              aria-invalid={invalid('divisor')}
              className={inputClass}
              type="number"
              min="0.001"
              step="any"
              inputMode="decimal"
              value={customDivisor}
              onChange={(event) => setCustomDivisor(event.target.value)}
            />
          ) : null}
        </div>
      </div>

      {!calculation.valid ? (
        <p role="alert" className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-800">
          {fieldLabel('Enter a positive value in every field. Pieces must be a whole number.', '请为每个字段输入大于零的数值；件数须为整数。')}
        </p>
      ) : null}

      <div className="mt-6 grid gap-3 md:grid-cols-4" aria-live="polite">
        {[
          { label: 'Total CBM', value: result ? `${formatNumber(result.totalCbm)} CBM` : '—' },
          { label: 'Volume weight', value: result ? `${formatNumber(result.volumetricWeight)} kg` : '—' },
          { label: 'Chargeable weight', value: result ? `${formatNumber(result.chargeableWeight)} kg` : '—' },
          { label: 'Density', value: result ? `${formatNumber(result.density)} kg/CBM` : '—' },
        ].map((item) => (
          <div key={item.label} className="rounded-md bg-slate-950 p-4 text-white">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{item.label}</div>
            <div className="mt-2 min-h-8 text-2xl font-black text-amberGold">{item.value}</div>
          </div>
        ))}
      </div>

      {result ? (
        <>
          <div className="mt-5 rounded-md border border-amberGold/40 bg-amberGold/10 p-4">
            <div className="text-sm font-bold text-slate-950">
              {fieldLabel('Chargeable-weight basis: ', '计费判断：')}
              {result.basis === 'volume'
                ? fieldLabel('Volumetric weight', '按体积重计费 Volume weight')
                : fieldLabel('Total gross weight', '按实际毛重计费 Actual gross weight')}
            </div>
            <div className="mt-3 grid gap-2 text-sm leading-6 text-slate-700 md:grid-cols-2">
              {result.isBulky ? <span>{fieldLabel('Bulky cargo: compare volume weight and available cargo space.', '泡货：报价重点看体积重和舱位体积。')}</span> : null}
              {result.isDense ? <span>{fieldLabel('Dense cargo: confirm piece weight, forklift and floor handling.', '重货：注意单件重量、叉车和地面操作。')}</span> : null}
              {result.isLongCargo ? <span>{fieldLabel('Long cargo over 300 cm: check main-deck, freighter or transfer options.', '长货：超过 300cm，优先检查主甲板、全货机或 LGG/BRU 中转。')}</span> : null}
              {result.isOversized ? <span>{fieldLabel('Oversized: confirm aircraft door limits, position, handling equipment and onward delivery.', '超尺寸：需要确认机型门高、板位、装卸设备和目的地二程。')}</span> : null}
              {!result.isBulky && !result.isDense && !result.isOversized ? <span>{fieldLabel('Next, confirm destination, commodity, HS code and customs responsibility.', '常规尺寸：下一步确认目的港、货名、HS code 和清关责任。')}</span> : null}
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_200px]">
            <pre className="min-h-52 overflow-x-auto whitespace-pre-wrap rounded-md bg-slate-100 p-4 text-sm leading-6 text-slate-800">
              {rfqText}
            </pre>
            <div className="grid content-start gap-3">
              {isEnglish ? (
                <a
                  href="/?source=calculator&topic=chargeable-weight#quote"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-amberGold px-4 text-center text-sm font-bold text-slate-950 transition hover:bg-amberGold/90"
                >
                  <Mail className="h-4 w-4" />
                  Request a shipment review
                </a>
              ) : (
                <a
                  href={mailtoHref}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-amberGold px-4 text-center text-sm font-bold text-slate-950 transition hover:bg-amberGold/90"
                >
                  <Mail className="h-4 w-4" />
                  发送询价
                </a>
              )}
              <button
                type="button"
                disabled={!isReady}
                onClick={copyResult}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-slate-300 px-4 text-sm font-bold text-slate-700 transition hover:border-amberGold hover:text-slate-950"
              >
                <Copy className="h-4 w-4" />
                {copyStatus === 'copied'
                  ? fieldLabel('Copied', '已复制')
                  : copyStatus === 'failed'
                    ? fieldLabel('Copy failed', '复制失败')
                    : fieldLabel('Copy result', '复制资料')}
              </button>
              <div className="rounded-md bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                <AlertTriangle className="mb-2 h-4 w-4 text-amberGold" />
                {fieldLabel(
                  'This is an estimate before any carrier or agent rounding, minimums or route-specific rules. Confirm the divisor and final chargeable weight for the shipment; no rate or transit time is guaranteed.',
                  '计费重只是报价入口。进位规则、最低计费和适用除数须由承运人或代理逐票确认；不代表运价或时效承诺。',
                )}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </section>
  )
}
