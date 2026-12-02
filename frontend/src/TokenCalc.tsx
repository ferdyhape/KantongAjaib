import { useState } from 'react'
import Icon from './Icon'
import { rp } from './money'
import { daysInPeriod, tokensFor, type CalcUnit } from './calcToken'
import type { FreqBody } from './api'
import { freqLabel, freqOfItem, noFreq } from './FreqInfo'
import { SelectField, Switch, TextField } from './ui'

const digits = (v: string) => v.replace(/\D/g, '')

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
            <TextField label="Kali" inputMode="numeric" value={kali} onChange={(e) => setKali(digits(e.target.value))} />
            <TextField label="Setiap" inputMode="numeric" value={setiap} onChange={(e) => setSetiap(digits(e.target.value))} />
            <SelectField label="Satuan" value={unit} onChange={(e) => setUnit(e.target.value as CalcUnit)}>
              <option value="hari">hari</option>
              <option value="minggu">minggu</option>
              <option value="bulan">bulan</option>
            </SelectField>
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