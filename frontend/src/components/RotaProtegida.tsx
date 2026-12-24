import type { ReactNode } from 'react'
import { Navigate } from 'react-router'

type RotaProtegidaProps = {
  logado: boolean
  children: ReactNode // o que está "embrulhado" dentro da RotaProtegida
}

export function RotaProtegida({ logado, children }: RotaProtegidaProps) {
    
  if (!logado) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}