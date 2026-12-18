"use client"

import { Users, TrendingUp, AlertTriangle, Award, Eye, UserPlus, FilePlus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useAuth } from "@/lib/auth-context"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import type { Patient } from "./doctor-dashboard"

interface DashboardOverview {
  total_patients: number
  general_adherence: number
  high_adherence_percentage: number
  low_adherence_percentage: number
  patients: Patient[]
}

interface DoctorOverviewProps {
  overview: DashboardOverview
  onSelectPatient: (patient: Patient) => void
  onAddPatient?: () => void
  onNewPrescription?: () => void
  onFilterPatients?: (filter: "all" | "high" | "medium" | "low") => void
}

export function DoctorOverview({
  overview,
  onSelectPatient,
  onAddPatient,
  onNewPrescription,
  onFilterPatients,
}: DoctorOverviewProps) {
  const { user } = useAuth()
  if (!overview || !overview.patients) return null

  const sortedByPriority = [...overview.patients].sort((a, b) => a.adherence - b.adherence)

  const chartData = sortedByPriority.slice(0, 10).map((p) => ({
    name: p.name.split(" ")[0],
    fullName: p.name,
    adesao: p.adherence,
  }))

  const lowAdherenceCount = overview.patients.filter((p) => p.adherence < 50).length
  const highAdherenceCount = overview.patients.filter((p) => p.adherence >= 80).length

  function getAdherenceColor(adherence: number) {
    if (adherence >= 80) return "text-success"
    if (adherence >= 50) return "text-warning"
    return "text-destructive"
  }

  function getAdherenceBg(adherence: number) {
    if (adherence >= 80) return "bg-success"
    if (adherence >= 50) return "bg-warning"
    return "bg-destructive"
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Olá, {user?.name}!
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Acompanhe a adesão dos seus pacientes
          </p>
        </div>
        {(onAddPatient || onNewPrescription) && (
          <div className="flex items-center gap-2">
            {onAddPatient && (
              <Button variant="outline" size="sm" className="gap-1.5" onClick={onAddPatient}>
                <UserPlus className="w-4 h-4" />
                Novo Paciente
              </Button>
            )}
            {onNewPrescription && (
              <Button size="sm" className="gap-1.5" onClick={onNewPrescription}>
                <FilePlus className="w-4 h-4" />
                Nova Prescrição
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          className={onFilterPatients ? "cursor-pointer transition-colors hover:border-primary/40" : undefined}
          onClick={() => onFilterPatients?.("all")}
        >
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 shrink-0">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{overview.total_patients}</p>
                <p className="text-xs text-muted-foreground">Pacientes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 shrink-0">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{overview.general_adherence}%</p>
                <p className="text-xs text-muted-foreground">Adesão média</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className={onFilterPatients ? "cursor-pointer transition-colors hover:border-destructive/40" : undefined}
          onClick={() => onFilterPatients?.("low")}
        >
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-destructive/10 shrink-0">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{lowAdherenceCount}</p>
                <p className="text-xs text-muted-foreground">Baixa adesão</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className={onFilterPatients ? "cursor-pointer transition-colors hover:border-success/40" : undefined}
          onClick={() => onFilterPatients?.("high")}
        >
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-success/10 shrink-0">
                <Award className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{highAdherenceCount}</p>
                <p className="text-xs text-muted-foreground">Alta adesão</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {overview.patients.length === 0 ? (
        <Card>
          <CardContent className="py-12 flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <div className="space-y-1 max-w-sm">
              <p className="text-base font-semibold text-foreground">Nenhum paciente cadastrado ainda</p>
              <p className="text-sm text-muted-foreground">
                Cadastre seu primeiro paciente para começar a acompanhar a adesão aos medicamentos.
              </p>
            </div>
            {onAddPatient && (
              <Button size="sm" className="mt-2 gap-1.5" onClick={onAddPatient}>
                <UserPlus className="w-4 h-4" />
                Cadastrar Paciente
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Chart */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base text-foreground">Adesão por Paciente</CardTitle>
                {overview.patients.length > 10 && (
                  <span className="text-xs text-muted-foreground">
                    10 pacientes com menor adesão
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip
                      labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName ?? ""}
                      formatter={(value: number) => [`${value}%`, "Adesão"]}
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="adesao" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Patient List */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <CardTitle className="text-base text-foreground">Lista de Pacientes</CardTitle>
                <span className="text-xs text-muted-foreground">
                  Ordenado da menor para a maior adesão
                </span>
              </div>
            </CardHeader>
            <CardContent>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium">Paciente</th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium">Idade</th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium">Medicamentos</th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium">Adesão</th>
                      <th className="text-right py-3 px-2 text-muted-foreground font-medium">Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedByPriority.map((patient) => (
                      <tr
                        key={patient.patient_id}
                        onClick={() => onSelectPatient(patient)}
                        className="border-b border-border/50 last:border-0 cursor-pointer hover:bg-muted/50 transition-colors"
                      >
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-xs font-medium">
                              {patient.name.charAt(0)}
                            </div>
                            <span className="font-medium text-foreground">{patient.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-2 text-muted-foreground">
                          {patient.age ? `${patient.age} anos` : "—"}
                        </td>
                        <td className="py-3 px-2 text-muted-foreground">{patient.active_medications}</td>
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-2">
                            <Progress
                              value={patient.adherence}
                              className="h-2 w-20 bg-muted"
                              indicatorClassName={getAdherenceBg(patient.adherence)}
                            />
                            <span className={`text-sm font-medium ${getAdherenceColor(patient.adherence)}`}>
                              {patient.adherence}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-2 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="gap-1 text-primary"
                            onClick={(e) => {
                              e.stopPropagation()
                              onSelectPatient(patient)
                            }}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Ver
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden flex flex-col gap-3">
                {sortedByPriority.map((patient) => (
                  <div
                    key={patient.patient_id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => onSelectPatient(patient)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary text-sm font-medium">
                        {patient.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">{patient.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {patient.age ? `${patient.age} anos · ` : ""}{patient.active_medications} meds
                        </p>
                      </div>
                    </div>
                    <Badge
                      className={`${patient.adherence >= 80
                          ? "bg-success/10 text-success border-success/20"
                          : patient.adherence >= 50
                            ? "bg-warning/10 text-warning border-warning/20"
                            : "bg-destructive/10 text-destructive border-destructive/20"
                        }`}
                      variant="outline"
                    >
                      {patient.adherence}%
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}