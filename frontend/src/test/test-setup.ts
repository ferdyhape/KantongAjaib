import '@testing-library/jest-dom/vitest'
import { beforeEach } from 'vitest'
import i18n from '@/i18n'

// Tests run in Indonesian unless a test picks another; jsdom reports en-US, so detection is not used.
beforeEach(async () => {
  localStorage.removeItem('kantong-locale')
  await i18n.changeLanguage('id')
})
