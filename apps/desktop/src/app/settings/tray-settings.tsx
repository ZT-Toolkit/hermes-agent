import { useStore } from '@nanostores/react'
import { useEffect } from 'react'

import { useI18n } from '@/i18n'
import { $tray, canUseTray, loadTraySettings, saveTraySettings } from '@/store/tray'

import { ToggleRow } from './primitives'

/**
 * Close-to-tray — the system-tray residency toggle.
 *
 * The MAIN process is authoritative (it owns the window lifecycle + the tray
 * icon and restores the preference on a cold launch), so this only reads the
 * persisted state on mount and writes the toggle back over IPC.
 */
export function TraySettings() {
  const { t } = useI18n()
  const tray = useStore($tray)
  const copy = t.settings.tray

  useEffect(() => {
    void loadTraySettings()
  }, [])

  if (!canUseTray()) {
    return null
  }

  return (
    <ToggleRow
      checked={tray.closeToTray}
      description={copy.closeToTrayDesc}
      label={copy.closeToTrayTitle}
      onChange={closeToTray => void saveTraySettings({ closeToTray })}
    />
  )
}
