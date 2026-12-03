import '@testing-library/jest-dom/vitest'
import { beforeEach } from 'vitest'
import i18n from '@/i18n'

// Uji berjalan dalam bahasa Indonesia kecuali sebuah uji memilih lain; jsdom melaporkan en-US, jadi deteksi tidak dipakai.
beforeEach(async () => {
  localStorage.removeItem('kantong-locale')
  await i18n.changeLanguage('id')
})
