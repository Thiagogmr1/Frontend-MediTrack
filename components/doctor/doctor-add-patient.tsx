"use client"

import { useState, useMemo } from "react"
import { UserPlus, User, Phone, Calendar, FileText, FilePlus, MessageSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { useAuth } from "@/lib/auth-context"
import { PatternFormat } from "react-number-format"

interface DoctorAddPatientProps {
  onBack: () => void
  onPatientAdded: (options?: { goToPrescription?: boolean; patientId?: number; cpf?: string }) => void
}

function calculateAge(birthDateStr: string): number | null {
  if (!birthDateStr || birthDateStr.length !== 10) return null
  const [y, m, d] = birthDateStr.split("-").map(Number)
  if (!y || !m || !d || y < 1900) return null
  const today = new Date()
  let age = today.getFullYear() - y
  const monthDiff = today.getMonth() + 1 - m
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < d)) {
    age--
  }
  if (age < 0 || age > 130) return null
  return age
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ""
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

function formatCpfPreview(cpf: string): string {
  const digits = cpf.replace(/\D/g, "")
  if (digits.length !== 11) return ""
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
}

function formatPhonePreview(phone: string): string {
  const digits = phone.replace(/\D/g, "")
  if (digits.length === 11) return digits.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")
  if (digits.length === 10) return digits.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3")
  return ""
}

export function DoctorAddPatient({ onBack, onPatientAdded }: DoctorAddPatientProps) {
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [birthDate, setBirthDate] = useState("")
  const [cpf, setCpf] = useState("")
  const { user, token } = useAuth()
  const [loadingAction, setLoadingAction] = useState<"save" | "prescribe" | null>(null)

  const age = useMemo(() => calculateAge(birthDate), [birthDate])
  const initials = useMemo(() => getInitials(name), [name])
  const formattedCpf = useMemo(() => formatCpfPreview(cpf), [cpf])
  const formattedPhone = useMemo(() => formatPhonePreview(phone), [phone])

  async function submitPatient(goToPrescription: boolean) {
    const trimmedName = name.trim()
    const cleanCpf = cpf.replace(/\D/g, "")
    const cleanPhone = phone.replace(/\D/g, "")

    if (!trimmedName) {
      toast.error("Informe o nome completo do paciente")
      return
    }

    if (!birthDate) {
      toast.error("Informe a data de nascimento do paciente")
      return
    }

    if (cleanCpf.length !== 11) {
      toast.error("Informe um CPF válido com 11 dígitos")
      return
    }

    if (cleanPhone.length < 10 || cleanPhone.length > 11) {
      toast.error("Informe um telefone (WhatsApp) válido com DDD")
      return
    }

    setLoadingAction(goToPrescription ? "prescribe" : "save")

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register/patient`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: trimmedName,
          cpf: cleanCpf,
          birth_date: birthDate,
          phone: cleanPhone,
          doctor_id: user?.user_id,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.detail || "Erro ao cadastrar paciente")
        return
      }

      const createdId = data?.id ?? data?.patient_id ?? data?.user_id
      toast.success("Paciente cadastrado com sucesso!")
      onPatientAdded({
        goToPrescription,
        patientId: typeof createdId === "number" ? createdId : undefined,
        cpf: cleanCpf,
      })
    } catch (err) {
      console.error(err)
      toast.error("Erro ao cadastrar paciente")
    } finally {
      setLoadingAction(null)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    submitPatient(false)
  }

  const isLoading = loadingAction !== null

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Cadastrar Paciente</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Preencha os dados do paciente para iniciar o acompanhamento
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
        {/* Coluna Principal — Formulário */}
        <Card className="min-w-0">
          <CardHeader className="pb-4 border-b border-border/70">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 shrink-0">
                <UserPlus className="w-4 h-4 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base">Dados do Paciente</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Informações pessoais e contato para lembretes
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-5">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Seção: Informações pessoais */}
              <div className="space-y-4">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Informações pessoais
                </p>

                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm">
                    Nome completo <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="name"
                      placeholder="Nome completo do paciente"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-9"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cpf" className="text-sm">
                      CPF <span className="text-destructive">*</span>
                    </Label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none z-10" />
                      <PatternFormat
                        id="cpf"
                        format="###.###.###-##"
                        value={cpf}
                        onValueChange={(values) => setCpf(values.value)}
                        placeholder="000.000.000-00"
                        required
                        className="w-full border border-input rounded-md px-3 py-2 pl-9 text-sm bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-0"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="birthDate" className="text-sm">
                      Data de nascimento <span className="text-destructive">*</span>
                    </Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="birthDate"
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        className="pl-9"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Divisor */}
              <div className="h-px bg-border/70" />

              {/* Seção: Contato */}
              <div className="space-y-4">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Contato
                </p>

                <div className="space-y-2 sm:max-w-xs">
                  <Label htmlFor="phone" className="text-sm">
                    Telefone (WhatsApp) <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none z-10" />
                    <PatternFormat
                      id="phone"
                      format="(##) #####-####"
                      value={phone}
                      onValueChange={(values) => setPhone(values.value)}
                      placeholder="(00) 00000-0000"
                      required
                      className="w-full border border-input rounded-md px-3 py-2 pl-9 text-sm bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-0"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Este número receberá os lembretes de medicamentos via WhatsApp
                  </p>
                </div>
              </div>

              {/* Ações */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-border/70">
                <Button type="submit" className="flex-1 gap-2" disabled={isLoading}>
                  {loadingAction === "save" ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Cadastrando...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      Cadastrar Paciente
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="flex-1 gap-2"
                  disabled={isLoading}
                  onClick={() => submitPatient(true)}
                >
                  {loadingAction === "prescribe" ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-secondary-foreground/30 border-t-secondary-foreground rounded-full animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <FilePlus className="w-4 h-4" />
                      Cadastrar e Prescrever
                    </>
                  )}
                </Button>
                <Button type="button" variant="outline" onClick={onBack} disabled={isLoading}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Coluna Lateral — Prévia do Cadastro */}
        <aside className="lg:sticky lg:top-6">
          <Card>
            <CardHeader className="pb-3 border-b border-border/70">
              <CardTitle className="text-base">Prévia do Cadastro</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-11 h-11 rounded-full bg-primary/10 text-primary font-semibold text-sm shrink-0">
                  {initials || <User className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-medium truncate ${name.trim() ? "text-foreground" : "text-muted-foreground italic"}`}>
                    {name.trim() || "Nome do paciente"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {age !== null ? `${age} anos` : "Idade calculada automaticamente"}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-border/70 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">CPF</span>
                  <span className={`text-xs font-medium ${formattedCpf ? "text-foreground" : "text-muted-foreground"}`}>
                    {formattedCpf || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">WhatsApp</span>
                  <span className={`text-xs font-medium ${formattedPhone ? "text-foreground" : "text-muted-foreground"}`}>
                    {formattedPhone || "—"}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-border/70">
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-muted/50 border border-border/60">
                  <MessageSquare className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Os lembretes no WhatsApp começam a ser enviados automaticamente após a primeira prescrição ativa.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
