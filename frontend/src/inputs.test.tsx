import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { FilterSheet, MonthStepper, Stepper, TextField } from './ui'

function Count() {
  const [v, setV] = useState('998')
  return <Stepper label="Jumlah" value={v} onChange={setV} min={1} max={999} />
}

it('Stepper berhenti di batas maksimum', async () => {
  render(<Count />)
  const plus = screen.getByRole('button', { name: /tambah/i })
  await userEvent.click(plus)
  expect(screen.getByDisplayValue('999')).toBeInTheDocument()
  expect(plus).toBeDisabled()
})

it('MonthStepper tidak melewati batas', async () => {
  const seen: string[] = []
  render(<MonthStepper label="Bulan" value="2026-03" min="2026-03" max="2026-05" onChange={(v) => seen.push(v)} />)
  expect(screen.getByRole('button', { name: 'Bulan sebelumnya' })).toBeDisabled()
  await userEvent.click(screen.getByRole('button', { name: 'Bulan berikutnya' }))
  expect(seen).toEqual(['2026-04'])
})

it('TextField Rp: tombol isi cepat mengisi nilai', async () => {
  function F() {
    const [v, setV] = useState('')
    return <TextField label="Jumlah" prefix="Rp" inputMode="decimal" fill={{ label: 'Pas', value: 5000 }} value={v} onChange={(e) => setV(e.target.value)} />
  }
  render(<F />)
  await userEvent.click(screen.getByRole('button', { name: 'Pas' }))
  expect(screen.getByRole('textbox')).toHaveValue('5.000')
})

it('FilterSheet menampilkan jumlah filter aktif', () => {
  render(<FilterSheet count={2} onReset={() => {}}><p>isi</p></FilterSheet>)
  expect(screen.getByLabelText('2 filter aktif')).toBeInTheDocument()
})
