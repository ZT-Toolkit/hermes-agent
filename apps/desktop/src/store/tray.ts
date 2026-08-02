/**
 * Close-to-tray residency (renderer side).
 *
 * The device-local preference is authoritative in the MAIN process — it owns
 * the window lifecycle and the tray icon and must restore both on a cold
 * launch without the renderer ever visiting Settings. This module treats what
 * the bridge returns as the truth and caches it for the settings UI, same
 * authority split as quick-entry.
 */

import { atom } from 'nanostores'

export interface TraySettings {
  /** Close button hides to tray instead of quitting. */
  closeToTray: boolean
}

export const $tray = atom<TraySettings>({ closeToTray: true })

function applySettings(settings: TraySettings | undefined): void {
  if (!settings || typeof settings.closeToTray !== 'boolean') {
    return
  }

  $tray.set({ closeToTray: settings.closeToTray })
}

/** True when the shell exposes the tray capability (desktop only). */
export function canUseTray(): boolean {
  return typeof window !== 'undefined' && typeof window.hermesDesktop?.tray?.getSettings === 'function'
}

/** Read the persisted preference into the store (Settings mount). */
export async function loadTraySettings(): Promise<void> {
  if (!canUseTray()) {
    return
  }

  try {
    applySettings(await window.hermesDesktop.tray.getSettings())
  } catch {
    // A failed read leaves the store as-is; the row keeps its last known copy.
  }
}

/** Write a preference and adopt whatever the main process reports back. */
export async function saveTraySettings(patch: Partial<TraySettings>): Promise<void> {
  if (!canUseTray()) {
    return
  }

  try {
    applySettings(await window.hermesDesktop.tray.setSettings(patch))
  } catch {
    // A failed write leaves the store as-is; the toggle stays on its old value.
  }
}
