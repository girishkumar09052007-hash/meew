import { describe, it, expect, beforeEach, vi } from 'vitest'
import { getRegisteredGmail, saveRegisteredGmail } from './storage'
import browser from 'webextension-polyfill'

// Mock webextension-polyfill
vi.mock('webextension-polyfill', () => ({
  default: {
    storage: {
      sync: {
        get: vi.fn(),
        set: vi.fn()
      },
      local: {
        get: vi.fn(),
        set: vi.fn()
      }
    }
  }
}))

describe('Gmail Registration Storage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getRegisteredGmail', () => {
    it('should return null when no Gmail is registered', async () => {
      vi.mocked(browser.storage.sync.get).mockResolvedValue({})
      
      const result = await getRegisteredGmail()
      
      expect(result).toBeNull()
    })

    it('should return the registered Gmail address', async () => {
      const testEmail = 'test@gmail.com'
      vi.mocked(browser.storage.sync.get).mockResolvedValue({
        registeredGmail: testEmail
      })
      
      const result = await getRegisteredGmail()
      
      expect(result).toBe(testEmail)
    })

    it('should return null on storage error', async () => {
      vi.mocked(browser.storage.sync.get).mockRejectedValue(new Error('Storage error'))
      
      const result = await getRegisteredGmail()
      
      expect(result).toBeNull()
    })
  })

  describe('saveRegisteredGmail', () => {
    it('should save a valid Gmail address', async () => {
      const testEmail = 'user@gmail.com'
      vi.mocked(browser.storage.sync.get).mockResolvedValue({})
      vi.mocked(browser.storage.sync.set).mockResolvedValue()
      
      await saveRegisteredGmail(testEmail)
      
      expect(browser.storage.sync.set).toHaveBeenCalledWith({
        registeredGmail: testEmail
      })
    })

    it('should reject non-Gmail addresses', async () => {
      const invalidEmails = [
        'user@yahoo.com',
        'user@outlook.com',
        'user@hotmail.com',
        'user@example.com'
      ]
      
      for (const email of invalidEmails) {
        await expect(saveRegisteredGmail(email)).rejects.toThrow(
          'Only Gmail addresses are supported'
        )
      }
    })

    it('should accept Gmail addresses with different local parts', async () => {
      const validEmails = [
        'simple@gmail.com',
        'with.dots@gmail.com',
        'with+plus@gmail.com',
        'with_underscore@gmail.com',
        'with123numbers@gmail.com'
      ]
      
      vi.mocked(browser.storage.sync.get).mockResolvedValue({})
      vi.mocked(browser.storage.sync.set).mockResolvedValue()
      
      for (const email of validEmails) {
        await expect(saveRegisteredGmail(email)).resolves.not.toThrow()
      }
    })

    it('should reject email addresses that do not end with @gmail.com', async () => {
      const invalidEmails = [
        'user@gmail.co',
        'user@gmail.com.fake',
        'user@notgmail.com',
        'user@gmailcom'
      ]
      
      for (const email of invalidEmails) {
        await expect(saveRegisteredGmail(email)).rejects.toThrow(
          'Only Gmail addresses are supported'
        )
      }
    })
  })
})
