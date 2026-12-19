import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

function stripDoctorPrefix(name: string): string {
  return name.trim().replace(/^dra?\.?\s+/i, "")
}

function normalizeGender(gender?: string | null): "M" | "F" | null {
  if (!gender) return null
  const value = gender.trim().toUpperCase()
  if (value === "F" || value === "FEMALE" || value === "FEMININO") return "F"
  if (value === "M" || value === "MALE" || value === "MASCULINO") return "M"
  return null
}

export function formatDoctorDisplayName(name?: string | null, gender?: string | null): string {
  if (!name?.trim()) return ""
  const normalized = normalizeGender(gender)
  if (!normalized) return name.trim()
  const cleanName = stripDoctorPrefix(name)
  return `${normalized === "F" ? "Dra." : "Dr."} ${cleanName}`
}

export function formatDoctorRoleLabel(gender?: string | null): string {
  return normalizeGender(gender) === "F" ? "Médica" : "Médico"
}

export function getDoctorInitials(name?: string | null): string {
  if (!name?.trim()) return ""
  const cleanName = stripDoctorPrefix(name)
  const parts = cleanName.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ""
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}
