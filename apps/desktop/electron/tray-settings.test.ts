import { describe, expect, it } from 'vitest'

import { DEFAULT_TRAY_SETTINGS, sanitizeTraySettings, shouldHideWindowOnClose } from './tray-settings'

describe('sanitizeTraySettings', () => {
  it('defaults to close-to-tray on for an absent/malformed file', () => {
    expect(sanitizeTraySettings(undefined)).toEqual(DEFAULT_TRAY_SETTINGS)
    expect(sanitizeTraySettings(null)).toEqual(DEFAULT_TRAY_SETTINGS)
    expect(sanitizeTraySettings('garbage')).toEqual(DEFAULT_TRAY_SETTINGS)
    expect(sanitizeTraySettings(42)).toEqual(DEFAULT_TRAY_SETTINGS)
  })

  it('round-trips an explicit boolean', () => {
    expect(sanitizeTraySettings({ closeToTray: true })).toEqual({ closeToTray: true })
    expect(sanitizeTraySettings({ closeToTray: false })).toEqual({ closeToTray: false })
  })

  it('rejects garbage values instead of trusting them', () => {
    expect(sanitizeTraySettings({ closeToTray: 'yes' }).closeToTray).toBe(false)
    expect(sanitizeTraySettings({ closeToTray: 1 }).closeToTray).toBe(false)
    expect(sanitizeTraySettings({ closeToTray: {} }).closeToTray).toBe(false)
  })
})

describe('shouldHideWindowOnClose', () => {
  const clear = { closeToTray: true, platform: 'win32', quitting: false, quittingForHandoff: false }

  it('hides when close-to-tray is on and nothing is quitting', () => {
    expect(shouldHideWindowOnClose(clear)).toBe(true)
  })

  it('never hides when close-to-tray is off', () => {
    expect(shouldHideWindowOnClose({ ...clear, closeToTray: false })).toBe(false)
  })

  it('lets a committed quit close the window so the process can exit', () => {
    expect(shouldHideWindowOnClose({ ...clear, quitting: true })).toBe(false)
  })

  it('lets update/swap/uninstall hand-offs close the window on every platform', () => {
    expect(shouldHideWindowOnClose({ ...clear, quittingForHandoff: true })).toBe(false)
    expect(shouldHideWindowOnClose({ ...clear, quitting: true, quittingForHandoff: true })).toBe(false)
  })

  it('keeps macOS convention: close the window, stay alive in the Dock', () => {
    expect(shouldHideWindowOnClose({ ...clear, platform: 'darwin' })).toBe(false)
  })
})
