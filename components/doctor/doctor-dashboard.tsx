"use client"

import { useState, useEffect, useCallback } from "react"
import { Users, LayoutDashboard, LogOut, Menu, X, UserPlus, FilePlus } from "lucide-react"
import { BrandLogo } from "@/components/brand-logo"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { formatDoctorDisplayName, formatDoctorRoleLabel, getDoctorInitials } from "@/lib/utils"
import { DoctorOverview } from "./doctor-overview"
import { DoctorPatientDetail } from "./doctor-patient-detail"
import { DoctorPatientsList } from "./doctor-patients-list"
import { DoctorAddPatient } from "./doctor-add-patient"
import { DoctorNewPrescription } from "./doctor-new-prescription"

type View = "overview" | "patients" | "patient-detail" | "add-patient" | "new-prescription"

export interface Patient {
  patient_id: number
  name: string
  age: number | null
  active_medications: number
  adherence: number
}

export interface PatientSimple {
  id: number
  name: string
  cpf: string
  birth_date: string
  phone: string
}

interface DashboardOverview {
  total_patients: number
  general_adherence: number
  high_adherence_percentage: number
  low_adherence_percentage: number
  patients: Patient[]
}

export function DoctorDashboard() {
  const { user, token, logout, loading: authLoading } = useAuth()
  const [view, setView] = useState<View>("overview")
  const [previousView, setPreviousView] = useState<"overview" | "patients">("overview")
  const [patientsFilter, setPatientsFilter] = useState<"all" | "high" | "medium" | "low">("all")
  const [preselectedPatientId, setPreselectedPatientId] = useState<string>("")
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [overview, setOverview] = useState<DashboardOverview | null>(null)
  const [loading, setLoading] = useState(false)
  const [allPatients, setAllPatients] = useState<PatientSimple[]>([])

  const fetchOverview = useCallback(async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/dashboard/overview/${user?.user_id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      const data = await res.json()
      setOverview(data)
    } catch (err) {
      console.error("Erro ao buscar overview:", err)
    } finally {
      setLoading(false)
    }
  }, [user, token])

  const fetchAllPatients = useCallback(async (): Promise<PatientSimple[]> => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/patients/doctor/${user?.user_id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      const data: PatientSimple[] = await res.json()
      setAllPatients(data)
      return data
    } catch (err) {
      console.error("Erro ao buscar pacientes:", err)
      return []
    }
  }, [user, token])

  useEffect(() => {
    if (!authLoading && user?.user_id && token) {
      setLoading(true)
      fetchOverview()
      fetchAllPatients()
    }
  }, [authLoading, user, token, fetchOverview, fetchAllPatients])

  function openPatient(patient: Patient) {
    if (view === "overview" || view === "patients") {
      setPreviousView(view)
    }
    setSelectedPatient(patient)
    setView("patient-detail")
  }

  function openPatientsWithFilter(filter: "all" | "high" | "medium" | "low" = "all") {
    setPatientsFilter(filter)
    setSelectedPatient(null)
    setView("patients")
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex">
        <aside className="hidden md:flex fixed left-0 top-0 h-screen w-64 flex-col bg-sidebar border-r border-sidebar-border">
          <div className="flex items-center px-6 py-5 border-b border-sidebar-border">
            <BrandLogo size="sm" textClassName="text-sidebar-foreground" />
          </div>
          <div className="flex-1 px-3 py-4 space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-10 rounded-lg bg-sidebar-accent/40 animate-pulse" />
            ))}
          </div>
        </aside>
        <main className="flex-1 md:ml-64 p-6 md:p-8 max-w-6xl mx-auto w-full space-y-6">
          <div className="space-y-2">
            <div className="h-7 w-48 rounded-md bg-muted animate-pulse" />
            <div className="h-4 w-72 rounded-md bg-muted animate-pulse" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-card border border-border animate-pulse" />
            ))}
          </div>
          <div className="h-64 rounded-xl bg-card border border-border animate-pulse" />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex fixed left-0 top-0 h-screen w-64 flex-col bg-sidebar border-r border-sidebar-border">
        <div className="flex items-center px-6 py-5 border-b border-sidebar-border">
          <BrandLogo size="sm" textClassName="text-sidebar-foreground" />
        </div>

        <nav className="flex-1 flex flex-col gap-1 px-3 py-4">
          <button
            onClick={() => { setView("overview"); setSelectedPatient(null) }}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${view === "overview"
                ? "bg-sidebar-accent text-sidebar-foreground font-semibold"
                : "text-sidebar-foreground/75 font-medium hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              }`}
          >
            <LayoutDashboard className={`w-4 h-4 ${view === "overview" ? "text-[#4DB6AC]" : ""}`} />
            Painel
          </button>
          <button
            onClick={() => openPatientsWithFilter("all")}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${view === "patients" || view === "patient-detail"
                ? "bg-sidebar-accent text-sidebar-foreground font-semibold"
                : "text-sidebar-foreground/75 font-medium hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              }`}
          >
            <Users className={`w-4 h-4 ${view === "patients" || view === "patient-detail" ? "text-[#4DB6AC]" : ""}`} />
            Pacientes
          </button>
          <button
            onClick={() => { setView("add-patient"); setSelectedPatient(null) }}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${view === "add-patient"
                ? "bg-sidebar-accent text-sidebar-foreground font-semibold"
                : "text-sidebar-foreground/75 font-medium hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              }`}
          >
            <UserPlus className={`w-4 h-4 ${view === "add-patient" ? "text-[#4DB6AC]" : ""}`} />
            Cadastrar Paciente
          </button>
          <button
            onClick={() => { setPreselectedPatientId(""); setView("new-prescription"); setSelectedPatient(null) }}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${view === "new-prescription"
                ? "bg-sidebar-accent text-sidebar-foreground font-semibold"
                : "text-sidebar-foreground/75 font-medium hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              }`}
          >
            <FilePlus className={`w-4 h-4 ${view === "new-prescription" ? "text-[#4DB6AC]" : ""}`} />
            Nova Prescrição
          </button>
        </nav>

        <div className="px-3 py-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-3 mb-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-sidebar-accent text-sidebar-foreground text-xs font-semibold shrink-0">
              {getDoctorInitials(user?.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {formatDoctorDisplayName(user?.name, user?.gender)}
              </p>
              <p className="text-xs text-sidebar-foreground/60">
                {formatDoctorRoleLabel(user?.gender)}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start gap-2 text-sidebar-foreground/75 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
            onClick={logout}
          >
            <LogOut className="w-4 h-4" />
            Sair
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-card border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <BrandLogo size="sm" textClassName="text-base text-foreground" />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>

        {mobileMenuOpen && (
          <nav className="px-4 pb-4 flex flex-col gap-1 bg-card border-b border-border">
            <div className="flex items-center gap-3 px-3 py-2.5 mb-1 border-b border-border">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-xs font-semibold shrink-0">
                {getDoctorInitials(user?.name)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {formatDoctorDisplayName(user?.name, user?.gender)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDoctorRoleLabel(user?.gender)}
                </p>
              </div>
            </div>
            <button
              onClick={() => { setView("overview"); setSelectedPatient(null); setMobileMenuOpen(false) }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${view === "overview"
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-muted-foreground font-medium hover:bg-muted"
                }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Painel
            </button>
            <button
              onClick={() => { openPatientsWithFilter("all"); setMobileMenuOpen(false) }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${view === "patients" || view === "patient-detail"
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-muted-foreground font-medium hover:bg-muted"
                }`}
            >
              <Users className="w-4 h-4" />
              Pacientes
            </button>
            <button
              onClick={() => { setView("add-patient"); setSelectedPatient(null); setMobileMenuOpen(false) }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${view === "add-patient"
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-muted-foreground font-medium hover:bg-muted"
                }`}
            >
              <UserPlus className="w-4 h-4" />
              Cadastrar Paciente
            </button>
            <button
              onClick={() => { setPreselectedPatientId(""); setView("new-prescription"); setSelectedPatient(null); setMobileMenuOpen(false) }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${view === "new-prescription"
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-muted-foreground font-medium hover:bg-muted"
                }`}
            >
              <FilePlus className="w-4 h-4" />
              Nova Prescrição
            </button>
            <Button
              variant="ghost"
              className="justify-start gap-2 text-muted-foreground mt-2"
              onClick={logout}
            >
              <LogOut className="w-4 h-4" />
              Sair
            </Button>
          </nav>
        )}
      </div>

      {/* Main Content */}
      <main className="flex-1 md:overflow-y-auto pt-16 md:pt-0 md:ml-64">
        <div className="p-6 md:p-8 max-w-6xl mx-auto">
          {view === "overview" && overview && (
            <DoctorOverview
              overview={overview}
              onSelectPatient={openPatient}
              onAddPatient={() => setView("add-patient")}
              onNewPrescription={() => { setPreselectedPatientId(""); setView("new-prescription") }}
              onFilterPatients={openPatientsWithFilter}
            />
          )}
          {view === "patients" && overview && (
            <DoctorPatientsList
              patients={overview.patients}
              initialFilter={patientsFilter}
              onSelectPatient={openPatient}
              onAddPatient={() => setView("add-patient")}
            />
          )}
          {view === "patient-detail" && selectedPatient && (
            <DoctorPatientDetail
              patient={selectedPatient}
              onBack={() => { setView(previousView); setSelectedPatient(null) }}
            />
          )}
          {view === "add-patient" && (
            <DoctorAddPatient
              onBack={() => setView("patients")}
              onPatientAdded={async (options) => {
                fetchOverview()
                const updatedPatients = await fetchAllPatients()
                if (options?.goToPrescription) {
                  let targetId = options.patientId ? String(options.patientId) : ""
                  if (!targetId && options.cpf) {
                    const match = updatedPatients.find(
                      (p) => p.cpf?.replace(/\D/g, "") === options.cpf
                    )
                    if (match) targetId = String(match.id)
                  }
                  setPreselectedPatientId(targetId)
                  setView("new-prescription")
                } else {
                  setView("patients")
                }
              }}
            />
          )}
          {view === "new-prescription" && (
            <DoctorNewPrescription
              patients={allPatients}
              initialPatientId={preselectedPatientId}
              onBack={() => { setPreselectedPatientId(""); setView("overview") }}
              onPrescriptionCreated={() => {
                setPreselectedPatientId("")
                fetchOverview()
                fetchAllPatients()
                setView("patients")
              }}
            />
          )}
        </div>
      </main>
    </div>
  )
}