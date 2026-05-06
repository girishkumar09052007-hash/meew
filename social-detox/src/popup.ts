import {
  getBlockList,
  getSettings,
  addToBlockList,
  removeFromBlockList,
  saveSettings
} from './storage'
import { validateUrl } from './utils'
import type { BlockEntry, Settings } from './types'

/**
 * Controls the popup UI: loads blocklist and settings on open,
 * handles add/remove entries, and toggles the master switch.
 */
export class PopupController {
  private urlInput: HTMLInputElement | null = null
  private errorEl: HTMLElement | null = null
  private blockListEl: HTMLElement | null = null
  private toggleEl: HTMLInputElement | null = null

  /**
   * Loads and renders the blocklist and current settings on popup open.
   * Wires up all interactive event listeners.
   */
  async initialize(): Promise<void> {
    this.urlInput = document.getElementById('sd-url-input') as HTMLInputElement | null
    this.errorEl = document.getElementById('sd-error')
    this.blockListEl = document.getElementById('sd-block-list')
    this.toggleEl = document.getElementById('sd-toggle') as HTMLInputElement | null

    const [blockList, settings] = await Promise.all([getBlockList(), getSettings()])

    this.renderBlockList(blockList)
    this.applySettings(settings)

    // Wire up "Block" button
    const addBtn = document.getElementById('sd-add-btn')
    addBtn?.addEventListener('click', () => {
      const input = this.urlInput?.value ?? ''
      this.addEntry(input).catch(console.error)
    })

    // Allow pressing Enter in the input field to add
    this.urlInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const input = this.urlInput?.value ?? ''
        this.addEntry(input).catch(console.error)
      }
    })

    // Wire up master toggle
    this.toggleEl?.addEventListener('change', () => {
      const enabled = this.toggleEl?.checked ?? false
      this.toggleExtension(enabled).catch(console.error)
    })
  }

  /**
   * Renders the blocklist entries into the #sd-block-list element.
   */
  renderBlockList(entries: BlockEntry[]): void {
    const list = this.blockListEl
    if (!list) return

    if (entries.length === 0) {
      list.innerHTML =
        '<li style="color:#999;font-size:12px;padding:4px 0;">No sites blocked yet.</li>'
      return
    }

    list.innerHTML = entries
      .map(
        (e) => `
        <li data-id="${e.id}" style="display:flex;align-items:center;gap:8px;padding:4px 0;border-bottom:1px solid #f0f0f0;">
          <span style="flex:1;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(e.hostname)}</span>
          <button
            class="sd-remove-btn"
            data-id="${e.id}"
            style="padding:2px 8px;background:#fee2e2;color:#b91c1c;border:none;border-radius:4px;cursor:pointer;font-size:12px;"
            aria-label="Remove ${escapeHtml(e.hostname)}"
          >Remove</button>
        </li>
      `
      )
      .join('')

    // Wire up remove buttons
    list.querySelectorAll('.sd-remove-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = (btn as HTMLElement).dataset['id']
        if (!id) return
        this.removeEntry(id).catch(console.error)
      })
    })
  }

  /**
   * Validates the URL input, checks for duplicates, creates a BlockEntry
   * with crypto.randomUUID(), calls storageService.addToBlockList, and re-renders.
   */
  async addEntry(url: string): Promise<void> {
    const errorEl = this.errorEl
    if (!errorEl) return

    const input = url.trim()
    const result = validateUrl(input)

    if (!result.valid) {
      errorEl.textContent = result.error ?? 'Invalid URL'
      return
    }

    errorEl.textContent = ''

    // Check for duplicate before calling storage (storage also guards, but we want
    // the user-friendly message here rather than a thrown error)
    const current = await getBlockList()
    const duplicate = current.find(
      (e) => e.hostname.toLowerCase() === result.hostname!.toLowerCase()
    )
    if (duplicate) {
      errorEl.textContent = 'This site is already blocked.'
      return
    }

    const entry: BlockEntry = {
      id: crypto.randomUUID(),
      hostname: result.hostname!,
      label: result.hostname!,
      createdAt: Date.now(),
      enabled: true
    }

    await addToBlockList(entry)

    if (this.urlInput) {
      this.urlInput.value = ''
    }

    this.renderBlockList(await getBlockList())
  }

  /**
   * Removes the entry with the given id from the blocklist and re-renders.
   */
  async removeEntry(id: string): Promise<void> {
    await removeFromBlockList(id)
    this.renderBlockList(await getBlockList())
  }

  /**
   * Saves settings with the toggled enabled flag.
   */
  async toggleExtension(enabled: boolean): Promise<void> {
    const current = await getSettings()
    await saveSettings({ ...current, enabled })
  }

  /** Applies loaded settings to the UI controls. */
  private applySettings(settings: Settings): void {
    if (this.toggleEl) {
      this.toggleEl.checked = settings.enabled
    }
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// Bootstrap
const controller = new PopupController()
controller.initialize().catch(console.error)
