import { useState } from 'react'
import Icon from './Icon'
import { rp } from './money'
import { daysInPeriod, tokensFor, type CalcUnit } from './calcToken'
import { SelectField, TextField } from './ui'

const digits = (v: string) => v.replace(/\D/g, '')

export default function TokenCalc({ period, tokenValue, onUse }: { period: string; tokenValue: number; onUse: (tokens: number) => void }) {
  const [open, setOpen] = useState(false)
  const [kali, setKali] = useState('2')
  const [setiap, setSetiap] = useState('1')
  const [unit, setUnit] = useState<CalcUnit>('hari')
  const days = daysInPeriod(period)
  const tokens = tokensFor(Number(kali), Number(setiap), unit, days)

  return (
    <div className="calc">
      <button type="button" className="btn small soft" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="calc" /> Hitung token
      </button>
      {open && (
        <div className="calc-body">
          <div className="calc-row">
            <TextField label="Berapa kali" inputMode="numeric" value={kali} onChange={(e) => setKali(digits(e.target.value))} />
            <TextField label="Setiap" inputMode="numeric" value={setiap} onChange={(e) => setSetiap(digits(e.target.value))} />
            <SelectField label="Satuan" value={unit} onChange={(e) => setUnit(e.target.value as CalcUnit)}>
              <option value="hari">hari</option>
              <option value="minggu">minggu</option>
              <option value="bulan">bulan</option>
            </SelectField>
          </div>
          <p className="calc-result" role="status">
            {tokens} token{tokenValue > 0 ? ` × ${rp(tokenValue)} = ${rp(tokens * tokenValue)}` : ''}
            <small> · periode {days} hari</small>
          </p>
          <button type="button" className="btn wide" disabled={tokens < 1} onClick={() => { onUse(tokens); setOpen(false) }}>
            Pakai {tokens} token
          </button>
        </div>
      )}
    </div>
  )
}