// WELCOME's indgang til Checklist mode (fra teambattle-workspace/checklist-kit).
// Kun en admin-session (rolle 'admin' fra ef-verify-session) får laget. Ret
// ALDRIG i de kopierede cm*-filer her — ret i kittet og kopiér videre, så
// alle apps følger med.
import React from 'react'
import ChecklistMode from './ChecklistMode'
import { WELCOME_SCREENS, welcomeRouteKey } from './cmScreens'
import { supabase } from '../../lib/supabase'
import { version } from '../../../package.json'

export default function WelcomeChecklist({ user }) {
  return (
    <ChecklistMode
      app="welcome"
      appName="WELCOME"
      version={version}
      isAdmin={!!user?.isAdmin}
      // MAIN-klienten (null i statisk demo-tilstand, hvor ingen er admin)
      supabase={supabase}
      screens={WELCOME_SCREENS}
      routeKey={welcomeRouteKey}
      getContext={() => ({ user: user?.name || undefined, role: user?.role })}
    />
  )
}
