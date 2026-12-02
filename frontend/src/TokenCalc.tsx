import { useState } from 'react'
import Icon from './Icon'
import { rp } from './money'
import { daysInPeriod, tokensFor, type CalcUnit } from './calcToken'
import type { FreqBody } from './api'
import { freqLabel, freqOfItem, noFreq } from './FreqInfo'
import { Segmented, Stepper, Switch } from './ui'

export default function TokenCalc({ period, tokenValue, freq, onUse }: { period: string; tokenValue: number; freq?: FreqBody; onUse: (tokens: number, freq: FreqBody) => void }) {
  const cur = freq ? freqOfItem(freq) : null
  const [open, setOpen] = useState(false)
  const [kali, setKali] = useState(String(cur?.times ?? 2))
  const [setiap, setSetiap] = useState(String(cur?.every ?? 1))
  const [unit, setUnit] = useState<CalcUnit>(cur?.unit ?? 'hari')
  const [remind, setRemind] = useState(!!cur)
  const days = daysInPeriod(period)
  const tokens = tokensFor(Number(kali), Number(setiap), unit, days)

  return (
    <div className="calc">
      {cur && <p className="hint">Pengingat: {freqLabel(cur.times, cur.every, cur.unit)}</p>}
      <button type="button" className="btn small soft" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="calc" /> Hitung token
      </button>
      {open && (
        <div className="calc-body">
          <div className="calc-row">
            <Stepper label="Kali" min={1} max={99} value={kali} onChange={setKali} />
            <Stepper label="Setiap" min={1} max={99} value={setiap} onChange={setSetiap} />
            <Segmented<CalcUnit> label="Satuan" value={unit} onChange={setUnit} options={[{ id: 'hari', label: 'Hari' }, { id: 'minggu', label: 'Minggu' }, { id: 'bulan', label: 'Bulan' }]} />
          </div>
          <Switch label="Jadikan pengingat" checked={remind} onChange={setRemind} />
          <p className="calc-result" role="status">
            {tokens} token{tokenValue > 0 ? ` × ${rp(tokenValue)} = ${rp(tokens * tokenValue)}` : ''}
            <small>Periode {days} hari</small>
          </p>
          <button type="button" className="btn wide" disabled={tokens < 1} onClick={() => { onUse(tokens, remind ? { freq_times: Number(kali), freq_every: Number(setiap) || 1, freq_unit: unit } : noFreq); setOpen(false) }}>
            Pakai {tokens} token
          </button>
        </div>
      )}
    </div>
  )
}