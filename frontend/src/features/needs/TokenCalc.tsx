import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from '@/components/Icon'
import { rp } from '@/lib/money'
import { daysInPeriod, tokensFor, type CalcUnit } from '@/lib/calcToken'
import type { FreqBody } from '@/api/api'
import { freqLabel, freqOfItem, noFreq } from './FreqInfo'
import { Segmented, Stepper, Switch } from '@/components/ui'

export default function TokenCalc({ period, tokenValue, freq, onUse }: { period: string; tokenValue: number; freq?: FreqBody; onUse: (tokens: number, freq: FreqBody) => void }) {
  const { t } = useTranslation()
  const cur = freq ? freqOfItem(freq) : null
  const [open, setOpen] = useState(false)
  const [times, setTimes] = useState(String(cur?.times ?? 2))
  const [every, setEvery] = useState(String(cur?.every ?? 1))
  const [unit, setUnit] = useState<CalcUnit>(cur?.unit ?? 'day')
  const [remind, setRemind] = useState(!!cur)
  const days = daysInPeriod(period)
  const tokens = tokensFor(Number(times), Number(every), unit, days)

  return (
    <div className="calc">
      {cur && <p className="hint">{t('calc.reminder', { freq: freqLabel(t, cur.times, cur.every, cur.unit) })}</p>}
      <button type="button" className="btn small soft" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="calc" /> {t('calc.calculate')}
      </button>
      {open && (
        <div className="calc-body">
          <div className="calc-row">
            <Stepper label={t('calc.times')} min={1} max={99} value={times} onChange={setTimes} />
            <Stepper label={t('calc.every')} min={1} max={99} value={every} onChange={setEvery} />
            <Segmented<CalcUnit> label={t('calc.unit')} value={unit} onChange={setUnit} options={[{ id: 'day', label: t('calc.day') }, { id: 'week', label: t('calc.week') }, { id: 'month', label: t('calc.month') }]} />
          </div>
          <Switch label={t('calc.makeReminder')} checked={remind} onChange={setRemind} />
          <p className="calc-result" role="status">
            {tokenValue > 0 ? t('calc.resultValued', { count: tokens, value: rp(tokenValue), total: rp(tokens * tokenValue) }) : t('calc.result', { count: tokens })}
            <small>{t('calc.periodDays', { count: days })}</small>
          </p>
          <button type="button" className="btn wide" disabled={tokens < 1} onClick={() => { onUse(tokens, remind ? { freq_times: Number(times), freq_every: Number(every) || 1, freq_unit: unit } : noFreq); setOpen(false) }}>
            {t('calc.use', { count: tokens })}
          </button>
        </div>
      )}
    </div>
  )
}