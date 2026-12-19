"use client"

import { useState, useMemo, useEffect } from "react"
import { Plus, Trash2, Clock, Pill, FileText, ChevronDown, ChevronUp, Repeat, CalendarDays, User, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MedicationAutocomplete } from "@/components/doctor/medication-autocomplete"
import { PatientAutocomplete } from "@/components/doctor/patient-autocomplete"
import { WeekdaySelector, dateStrToPythonWeekday, formatWeekdaysLabel } from "@/components/doctor/weekday-selector"
import { toast } from "sonner"
import { useAuth } from "@/lib/auth-context"

interface PatientSimple {
    id: number
    name: string
    cpf: string
    birth_date: string
    phone: string
}

interface MedicationSchedule {
    scheduled_time: string
}

interface MedicationForm {
    id: string
    name: string
    dosage: string
    indication: string
    notes: string
    start_date: string
    end_date: string
    continuous_use: boolean
    weekly: boolean
    weekdays: number[]
    frequency: string
    schedules: MedicationSchedule[]
}

interface DoctorNewPrescriptionProps {
    patients: PatientSimple[]
    initialPatientId?: string
    onBack: () => void
    onPrescriptionCreated: () => void
}

function getTodayDateStr(): string {
    const now = new Date()
    const y = now.getFullYear()
    const m = String(now.getMonth() + 1).padStart(2, "0")
    const d = String(now.getDate()).padStart(2, "0")
    return `${y}-${m}-${d}`
}

function formatCpf(cpf: string): string {
    const digits = cpf.replace(/\D/g, "")
    if (digits.length !== 11) return cpf
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
}

function formatPhone(phone: string): string {
    const digits = phone.replace(/\D/g, "")
    if (digits.length === 11) return digits.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")
    if (digits.length === 10) return digits.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3")
    return phone
}

function createEmptyMedication(): MedicationForm {
    return {
        id: crypto.randomUUID(),
        name: "",
        dosage: "",
        indication: "",
        notes: "",
        start_date: getTodayDateStr(),
        end_date: "",
        continuous_use: false,
        weekly: false,
        weekdays: [],
        frequency: "",
        schedules: [{ scheduled_time: "" }],
    }
}

export function DoctorNewPrescription({
    patients,
    initialPatientId = "",
    onBack,
    onPrescriptionCreated,
}: DoctorNewPrescriptionProps) {
    const { user, token } = useAuth()
    const [patientId, setPatientId] = useState<string>(initialPatientId)

    useEffect(() => {
        if (initialPatientId) {
            setPatientId(initialPatientId)
        }
    }, [initialPatientId])
    const [medications, setMedications] = useState<MedicationForm[]>([createEmptyMedication()])
    const [collapsedMeds, setCollapsedMeds] = useState<Set<string>>(new Set())
    const [loading, setLoading] = useState(false)

    const selectedPatient = useMemo(
        () => patients.find((p) => String(p.id) === patientId) ?? null,
        [patients, patientId]
    )

    // ── Medicamento ──────────────────────────────────────────────
    function updateMedication(id: string, field: keyof MedicationForm, value: string | boolean | number[]) {
        setMedications((prev) =>
            prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
        )
    }

    function toggleWeekly(med: MedicationForm) {
        const nextWeekly = !med.weekly
        let nextWeekdays: number[] = []
        if (nextWeekly) {
            const initialDay = dateStrToPythonWeekday(med.start_date)
            nextWeekdays = med.weekdays.length > 0 ? med.weekdays : initialDay !== null ? [initialDay] : []
        }
        setMedications((prev) =>
            prev.map((m) =>
                m.id === med.id ? { ...m, weekly: nextWeekly, weekdays: nextWeekdays } : m
            )
        )
    }

    function addMedication() {
        setMedications((prev) => [...prev, createEmptyMedication()])
    }

    function removeMedication(id: string) {
        if (medications.length === 1) {
            toast.error("A prescrição deve ter ao menos um medicamento")
            return
        }
        setMedications((prev) => prev.filter((m) => m.id !== id))
        setCollapsedMeds((prev) => { prev.delete(id); return new Set(prev) })
    }

    function toggleCollapse(id: string) {
        setCollapsedMeds((prev) => {
            const next = new Set(prev)
            next.has(id) ? next.delete(id) : next.add(id)
            return next
        })
    }

    // ── Horários ─────────────────────────────────────────────────
    function addSchedule(medId: string) {
        setMedications((prev) =>
            prev.map((m) =>
                m.id === medId
                    ? { ...m, schedules: [...m.schedules, { scheduled_time: "" }] }
                    : m
            )
        )
    }

    function updateSchedule(medId: string, index: number, value: string) {
        setMedications((prev) =>
            prev.map((m) => {
                if (m.id !== medId) return m
                const schedules = [...m.schedules]
                schedules[index] = { scheduled_time: value }
                return { ...m, schedules }
            })
        )
    }

    function removeSchedule(medId: string, index: number) {
        setMedications((prev) =>
            prev.map((m) => {
                if (m.id !== medId) return m
                if (m.schedules.length === 1) {
                    toast.error("O medicamento deve ter ao menos um horário")
                    return m
                }
                const schedules = m.schedules.filter((_, i) => i !== index)
                return { ...m, schedules }
            })
        )
    }

    // ── Submit ────────────────────────────────────────────────────
    async function handleSubmit() {
        if (!patientId) {
            toast.error("Selecione um paciente")
            return
        }

        for (const med of medications) {
            if (!med.name || !med.dosage || !med.start_date) {
                toast.error(`Preencha todos os campos obrigatórios do medicamento "${med.name || "sem nome"}"`)
                return
            }
            if (!med.continuous_use && !med.end_date) {
                toast.error(`Informe a data de fim de "${med.name}" ou marque uso contínuo`)
                return
            }
            if (!med.continuous_use && med.end_date < med.start_date) {
                toast.error(`A data de fim não pode ser anterior à de início em "${med.name}"`)
                return
            }
            if (med.weekly && med.weekdays.length === 0) {
                toast.error(`Selecione ao menos um dia da semana para "${med.name}"`)
                return
            }
            for (const s of med.schedules) {
                if (!s.scheduled_time) {
                    toast.error(`Preencha todos os horários do medicamento "${med.name}"`)
                    return
                }
            }
        }

        setLoading(true)
        try {
            const body = {
                doctor_id: user?.user_id,
                patient_id: parseInt(patientId),
                notes: null,
                medications: medications.map(({ id, ...med }) => ({
                    ...med,
                    end_date: med.continuous_use ? null : med.end_date,
                    weekdays: med.weekly && med.weekdays.length > 0 ? med.weekdays : null,
                    indication: med.indication || null,
                    notes: med.notes || null,
                    frequency: med.frequency || null,
                })),
            }

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/prescriptions/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(body),
            })

            const data = await res.json()

            if (!res.ok) {
                toast.error(data.detail || "Erro ao criar prescrição")
                return
            }

            toast.success("Prescrição criada com sucesso!")
            onPrescriptionCreated()
        } catch (err) {
            console.error(err)
            toast.error("Erro ao criar prescrição")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-6 pb-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-foreground tracking-tight">Nova Prescrição</h1>
                <p className="text-muted-foreground mt-1 text-sm">
                    Defina o paciente, os medicamentos e os horários do tratamento
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
                {/* Coluna Principal — Formulário */}
                <div className="space-y-5 min-w-0">
                    {/* Paciente */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                                <User className="w-4 h-4 text-primary" />
                                Paciente
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="space-y-2">
                                <Label>Nome do paciente <span className="text-destructive">*</span></Label>
                                <PatientAutocomplete
                                    patients={patients}
                                    value={patientId}
                                    onSelect={setPatientId}
                                />
                            </div>

                            {selectedPatient && (
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground bg-muted/50 border border-border/60 rounded-lg px-3 py-2">
                                    {selectedPatient.cpf && (
                                        <span>CPF: <strong className="font-medium text-foreground">{formatCpf(selectedPatient.cpf)}</strong></span>
                                    )}
                                    {selectedPatient.phone && (
                                        <span className="inline-flex items-center gap-1">
                                            <Phone className="w-3 h-3" />
                                            {formatPhone(selectedPatient.phone)}
                                        </span>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Medicamentos */}
                    <div className="space-y-4">
                        {medications.map((med, medIndex) => {
                            const isCollapsed = collapsedMeds.has(med.id)
                            return (
                                <Card key={med.id} className="border-border">
                                    <CardHeader className="pb-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <CardTitle className="text-base flex items-center gap-2 min-w-0">
                                                <Pill className="w-4 h-4 text-primary shrink-0" />
                                                <span className="truncate">
                                                    {med.name
                                                        ? `${med.name}${med.dosage ? ` — ${med.dosage}` : ""}`
                                                        : `Medicamento ${medIndex + 1}`}
                                                </span>
                                            </CardTitle>
                                            <div className="flex items-center gap-1 shrink-0">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-muted-foreground"
                                                    onClick={() => toggleCollapse(med.id)}
                                                    aria-label={isCollapsed ? "Expandir medicamento" : "Recolher medicamento"}
                                                >
                                                    {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                    onClick={() => removeMedication(med.id)}
                                                    aria-label="Remover medicamento"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardHeader>

                                    {!isCollapsed && (
                                        <CardContent className="space-y-5">
                                            {/* 1. O quê: Nome (2/3) + Dosagem (1/3) */}
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div className="space-y-2 md:col-span-2">
                                                    <Label>Nome do medicamento <span className="text-destructive">*</span></Label>
                                                    <MedicationAutocomplete
                                                        value={med.name}
                                                        onChange={(value) => updateMedication(med.id, "name", value)}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Dosagem <span className="text-destructive">*</span></Label>
                                                    <Input
                                                        placeholder="Ex: 850mg"
                                                        value={med.dosage}
                                                        onChange={(e) => updateMedication(med.id, "dosage", e.target.value)}
                                                    />
                                                </div>
                                            </div>

                                            {/* 2. Regime e período */}
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-2.5 flex-wrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => updateMedication(med.id, "continuous_use", !med.continuous_use)}
                                                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${med.continuous_use
                                                            ? "bg-primary/10 text-primary border-primary/30"
                                                            : "bg-muted text-muted-foreground border-border hover:border-primary/30"
                                                            }`}
                                                    >
                                                        <Repeat className="w-3.5 h-3.5" />
                                                        Uso contínuo
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => toggleWeekly(med)}
                                                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${med.weekly
                                                            ? "bg-primary/10 text-primary border-primary/30"
                                                            : "bg-muted text-muted-foreground border-border hover:border-primary/30"
                                                            }`}
                                                    >
                                                        <CalendarDays className="w-3.5 h-3.5" />
                                                        Semanal
                                                    </button>

                                                    {med.continuous_use && (
                                                        <span className="text-xs text-muted-foreground">Sem data de fim</span>
                                                    )}
                                                    {med.weekly && (
                                                        <span className="text-xs text-muted-foreground">
                                                            {med.continuous_use ? "· " : ""}{formatWeekdaysLabel(med.weekdays, med.start_date)}
                                                        </span>
                                                    )}
                                                </div>

                                                {med.weekly && (
                                                    <WeekdaySelector
                                                        value={med.weekdays}
                                                        onChange={(days) => updateMedication(med.id, "weekdays", days)}
                                                    />
                                                )}

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label>Data de início <span className="text-destructive">*</span></Label>
                                                        <Input
                                                            type="date"
                                                            value={med.start_date}
                                                            onChange={(e) => updateMedication(med.id, "start_date", e.target.value)}
                                                        />
                                                    </div>
                                                    {!med.continuous_use && (
                                                        <div className="space-y-2">
                                                            <Label>Data de fim <span className="text-destructive">*</span></Label>
                                                            <Input
                                                                type="date"
                                                                value={med.end_date}
                                                                min={med.start_date}
                                                                onChange={(e) => updateMedication(med.id, "end_date", e.target.value)}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* 3. Horários */}
                                            <div className="space-y-2">
                                                <Label className="flex items-center gap-2">
                                                    <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                                                    Horários <span className="text-destructive">*</span>
                                                </Label>
                                                <div className="flex flex-wrap gap-2">
                                                    {med.schedules.map((schedule, schedIndex) => (
                                                        <div key={schedIndex} className="flex items-center gap-1">
                                                            <Input
                                                                type="time"
                                                                value={schedule.scheduled_time}
                                                                onChange={(e) => updateSchedule(med.id, schedIndex, e.target.value)}
                                                                className="w-32"
                                                            />
                                                            {med.schedules.length > 1 && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0"
                                                                    onClick={() => removeSchedule(med.id, schedIndex)}
                                                                    aria-label="Remover horário"
                                                                >
                                                                    <Trash2 className="w-3.5 h-3.5" />
                                                                </Button>
                                                            )}
                                                        </div>
                                                    ))}
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="gap-1 h-9 text-primary border-primary/30 hover:bg-primary/5"
                                                        onClick={() => addSchedule(med.id)}
                                                    >
                                                        <Plus className="w-3.5 h-3.5" />
                                                        Horário
                                                    </Button>
                                                </div>
                                            </div>

                                            {/* 4. Detalhes opcionais */}
                                            <div className="pt-4 border-t border-border/70 space-y-3">
                                                <p className="text-xs font-medium text-muted-foreground">
                                                    Detalhes opcionais
                                                </p>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label>Indicação de uso</Label>
                                                        <Input
                                                            placeholder="Ex: Em jejum, com água"
                                                            value={med.indication}
                                                            onChange={(e) => updateMedication(med.id, "indication", e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label>Observações</Label>
                                                        <Input
                                                            placeholder="Ex: Evitar com álcool"
                                                            value={med.notes}
                                                            onChange={(e) => updateMedication(med.id, "notes", e.target.value)}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    )}
                                </Card>
                            )
                        })}

                        <Button
                            variant="outline"
                            className="w-full gap-2 border-dashed text-muted-foreground hover:text-foreground"
                            onClick={addMedication}
                        >
                            <Plus className="w-4 h-4" />
                            Adicionar Medicamento
                        </Button>
                    </div>
                </div>

                {/* Coluna Lateral — Resumo fixo da Prescrição */}
                <aside className="lg:sticky lg:top-6">
                    <Card>
                        <CardHeader className="pb-3 border-b border-border/70">
                            <CardTitle className="text-base flex items-center gap-2">
                                <FileText className="w-4 h-4 text-primary" />
                                Resumo da Prescrição
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-4">
                            {/* Paciente selecionado */}
                            <div className="space-y-1">
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Paciente
                                </p>
                                {selectedPatient ? (
                                    <p className="text-sm font-medium text-foreground">
                                        {selectedPatient.name}
                                    </p>
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">
                                        Nenhum paciente selecionado
                                    </p>
                                )}
                            </div>

                            {/* Medicamentos */}
                            <div className="space-y-2 pt-3 border-t border-border/70">
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Medicamentos ({medications.length})
                                </p>
                                <div className="space-y-2.5">
                                    {medications.map((med, idx) => {
                                        const filledTimes = med.schedules
                                            .map((s) => s.scheduled_time)
                                            .filter(Boolean)
                                        const tags: string[] = []
                                        if (med.continuous_use) tags.push("Uso contínuo")
                                        if (med.weekly) {
                                            tags.push(`Semanal (${formatWeekdaysLabel(med.weekdays, med.start_date)})`)
                                        }

                                        return (
                                            <button
                                                key={med.id}
                                                type="button"
                                                onClick={() => {
                                                    if (collapsedMeds.has(med.id)) toggleCollapse(med.id)
                                                }}
                                                className="w-full text-left p-2.5 rounded-lg bg-muted/50 border border-border/60 hover:border-primary/30 transition-colors space-y-1"
                                            >
                                                <p className="text-sm font-medium text-foreground truncate">
                                                    {med.name
                                                        ? `${med.name}${med.dosage ? ` · ${med.dosage}` : ""}`
                                                        : `Medicamento ${idx + 1}`}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {filledTimes.length > 0
                                                        ? filledTimes.join(", ")
                                                        : "Sem horário definido"}
                                                </p>
                                                {tags.length > 0 && (
                                                    <p className="text-[11px] text-primary font-medium">
                                                        {tags.join(" · ")}
                                                    </p>
                                                )}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            {/* Ações */}
                            <div className="pt-3 border-t border-border/70 flex flex-col gap-2">
                                <Button className="w-full" onClick={handleSubmit} disabled={loading}>
                                    {loading ? "Salvando..." : "Salvar Prescrição"}
                                </Button>
                                <Button variant="outline" className="w-full" onClick={onBack} disabled={loading}>
                                    Cancelar
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </aside>
            </div>
        </div>
    )
}