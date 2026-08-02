/**
 * System-tray residency — close the window, keep Hermes running in the
 * background.
 *
 * When enabled, the window's close button (and Alt+F4 / taskbar Close) hides
 * the main window instead of destroying it, the process keeps running with the
 * backend, and a tray icon in the notification area offers Show / Quit. The
 * tray menu's Quit is the ONLY exit: it goes through the normal before-quit
 * teardown (active-work guard, SSH teardown, updater hand-off) like any other
 * app.quit().
 *
 * Everything Electron-free lives here so the persisted-setting sanitize and
 * the hide-vs-close decision are unit-testable without booting Electron.
 * main.ts owns the Tray, the BrowserWindow, and the file I/O.
 */

export interface TraySettings {
  /** Close button hides to tray instead of quitting. */
  closeToTray: boolean
}

export const DEFAULT_TRAY_SETTINGS: TraySettings = { closeToTray: true }

/**
 * Raw persisted JSON → usable settings. A malformed/absent file, or a garbage
 * value (hand-edited, or from a future build), falls back to the default
 * rather than leaving the user stuck with an accidental behavior change.
 */
export function sanitizeTraySettings(raw: unknown): TraySettings {
  const record = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}

  return {
    // Default ON: closing a chat window must never silently kill a running
    // agent. The tray icon is the discoverable way back in.
    closeToTray: record.closeToTray === undefined ? DEFAULT_TRAY_SETTINGS.closeToTray : record.closeToTray === true
  }
}

export interface HideWindowDecision {
  closeToTray: boolean
  /** A real quit is in progress (before-quit passed its guards). */
  quitting: boolean
  /** Update/swap/uninstall relaunch — the app is replacing itself. */
  quittingForHandoff: boolean
  /** process.platform. */
  platform: string
}

/**
 * Should the main window's close event hide to tray instead of closing?
 *
 * The two quit shapes must always pass through: a committed quit closes the
 * window so the process can exit, and a hand-off relaunch MUST exit or the
 * detached updater/uninstall script's PID-wait spins to its full timeout.
 * macOS keeps its own convention (close the window, stay in the Dock/menu
 * bar) — hiding instead would change muscle memory for no benefit there.
 */
export function shouldHideWindowOnClose({
  closeToTray,
  quitting,
  quittingForHandoff,
  platform
}: HideWindowDecision): boolean {
  return closeToTray && !quitting && !quittingForHandoff && platform !== 'darwin'
}
