"use client"

import { useState, useMemo, useEffect } from "react"
import { Search, TrendingUp, TrendingDown, Minus, ChevronRight, UserPlus, Users, X } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Patient } from "./doctor-dashboard"

interface DoctorPatientsListProps {
  patients: Patient[]
  initialFilter?: "all" | "high" | "medium" | "low"
  onSelectPatient: (patient: Patient) => void
  onAddPatient?: () => void
}

type SortOption = "name" | "adherence-asc" | "adherence-desc" | "age"
type FilterOption = "all" | "low" | "medium" | "high"

function normalize(str: string) {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
}

export function DoctorPatientsList({
  patients,
  initialFilter = "all",
  onSelectPatient,
  onAddPatient,
}: DoctorPatientsListProps) {
  const [search, setSearch] = useState("")
  const [sortBy, setSortBy] = useState<SortOption>("name")
  const [filterAdherence, setFilterAdherence] = useState<FilterOption>(initialFilter)

  useEffect(() => {
    setFilterAdherence(initialFilter)
  }, [initialFilter])

  const counts = useMemo(() => {
    let high = 0
    let medium = 0
    let low = 0
    for (const p of patients) {
      if (p.adherence >= 80) high++
      else if (p.adherence >= 50) medium++
      else low++
    }
    return { all: patients.length, low, medium, high }
  }, [patients])

  const filteredPatients = useMemo(() => {
    let result = [...patients]

    if (search.trim()) {
      const searchNorm = normalize(search.trim())
      result = result.filter((p) => normalize(p.name).includes(searchNorm))
    }

    if (filterAdherence !== "all") {
      result = result.filter((p) => {
        if (filterAdherence === "high") return p.adherence >= 80
        if (filterAdherence === "medium") return p.adherence >= 50 && p.adherence < 80
        return p.adherence < 50
      })
    }

    result.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name)
      if (sortBy === "adherence-asc") return a.adherence - b.adherence
      if (sortBy === "adherence-desc") return b.adherence - a.adherence
      if (sortBy === "age") return (b.age ?? 0) - (a.age ?? 0)
      return 0
    })

    return result
  }, [patients, search, sortBy, filterAdherence])

  const filterChips: { key: FilterOption; label: string; count: number; dotClass?: string }[] = [
    { key: "all", label: "Todos", count: counts.all },
    { key: "low", label: "Baixa (< 50%)", count: counts.low, dotClass: "bg-destructive" },
    { key: "medium", label: "Média (50–79%)", count: counts.medium, dotClass: "bg-warning" },
    { key: "high", label: "Alta (≥ 80%)", count: counts.high, dotClass: "bg-success" },
  ]

  function getAdherenceBadge(adherence: number) {
    if (adherence >= 80) {
      return (
        <Badge className="bg-success/10 text-success border-success/20 hover:bg-success/20">
          <TrendingUp className="w-3 h-3 mr-1" />
          {adherence}%
        </Badge>
      )
    }
    if (adherence >= 50) {
      return (
        <Badge className="bg-warning/10 text-warning border-warning/20 hover:bg-warning/20">
          <Minus className="w-3 h-3 mr-1" />
          {adherence}%
        </Badge>
      )
    }
    return (
      <Badge className="bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20">
        <TrendingDown className="w-3 h-3 mr-1" />
        {adherence}%
      </Badge>
    )
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Pacientes</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {patients.length === 1
              ? "1 paciente cadastrado"
              : `${patients.length} pacientes cadastrados`}
          </p>
        </div>
        {onAddPatient && (
          <Button size="sm" className="gap-1.5 self-start sm:self-auto" onClick={onAddPatient}>
            <UserPlus className="w-4 h-4" />
            Novo Paciente
          </Button>
        )}
      </div>

      {/* Diretório unificado: Busca + Filtros rápidos + Lista */}
      <Card>
        <div className="p-4 border-b border-border space-y-3">
          {/* Busca e Ordenação */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar paciente por nome..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={search ? "pl-10 pr-9" : "pl-10"}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Limpar busca"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Nome (A–Z)</SelectItem>
                <SelectItem value="adherence-asc">Menor adesão</SelectItem>
                <SelectItem value="adherence-desc">Maior adesão</SelectItem>
                <SelectItem value="age">Idade</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Chips de filtro rápido */}
          <div className="flex items-center gap-2 flex-wrap">
            {filterChips.map((chip) => {
              const active = filterAdherence === chip.key
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => setFilterAdherence(chip.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? "bg-primary/10 text-primary border-primary/30"
                      : "bg-background text-muted-foreground border-border hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  {chip.dotClass && <span className={`w-1.5 h-1.5 rounded-full ${chip.dotClass}`} />}
                  <span>{chip.label}</span>
                  <span
                    className={`ml-0.5 text-[11px] ${
                      active ? "text-primary/80" : "text-muted-foreground/80"
                    }`}
                  >
                    ({chip.count})
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Lista */}
        <CardContent className="p-0">
          {patients.length === 0 ? (
            <div className="py-12 px-6 flex flex-col items-center text-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-1 max-w-sm">
                <p className="text-base font-semibold text-foreground">Nenhum paciente cadastrado</p>
                <p className="text-sm text-muted-foreground">
                  Adicione seu primeiro paciente para acompanhar a adesão ao tratamento.
                </p>
              </div>
              {onAddPatient && (
                <Button size="sm" className="mt-1 gap-1.5" onClick={onAddPatient}>
                  <UserPlus className="w-4 h-4" />
                  Cadastrar Paciente
                </Button>
              )}
            </div>
          ) : filteredPatients.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground space-y-3">
              <p className="text-sm">Nenhum paciente encontrado com os filtros selecionados.</p>
              {(search || filterAdherence !== "all") && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearch("")
                    setFilterAdherence("all")
                  }}
                >
                  Limpar filtros
                </Button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredPatients.map((patient) => (
                <button
                  key={patient.patient_id}
                  onClick={() => onSelectPatient(patient)}
                  className="w-full flex items-center gap-4 px-4 py-3.5 hover:bg-muted/50 transition-colors text-left"
                >
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary text-sm font-medium shrink-0">
                    {patient.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground text-sm truncate">{patient.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {patient.age ? `${patient.age} anos · ` : ""}
                      {patient.active_medications} medicamento{patient.active_medications !== 1 ? "s" : ""} ativo{patient.active_medications !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {getAdherenceBadge(patient.adherence)}
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
