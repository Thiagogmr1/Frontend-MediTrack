"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Eye, EyeOff, Mail, Lock, AlertCircle } from "lucide-react"
import { BrandLogo } from "@/components/brand-logo"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth-context"

export function DoctorAuthForm({ onBack }: { onBack: () => void }) {
  const [mode, setMode] = useState<"login" | "register">("login")
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const { loginAsDoctor } = useAuth()
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const success = await loginAsDoctor(email, password)
      if (success) {
        router.push("/")
      } else {
        setError("E-mail ou senha incorretos")
      }
    } catch (err) {
      console.error(err)
      setError("Ocorreu um erro ao tentar fazer login")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-[440px]">
        <Button
          variant="ghost"
          size="sm"
          className="mb-5 text-muted-foreground hover:text-foreground gap-2 -ml-2"
          onClick={onBack}
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Button>

        <Card className="border border-border/80 shadow-md rounded-2xl">
          <CardHeader className="text-center space-y-2 pt-8 pb-4 px-7 sm:px-9">
            <div className="flex justify-center mb-3">
              <BrandLogo size="lg" textClassName="text-foreground" />
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
              {mode === "login" ? "Entrar como Médico" : "Cadastro de Médico"}
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              {mode === "login"
                ? "Acesse para monitorar seus pacientes"
                : "Crie sua conta profissional"}
            </CardDescription>
          </CardHeader>

          <CardContent className="px-7 sm:px-9 pb-8 pt-2">
            <form onSubmit={handleSubmit} autoComplete="on" className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <Label htmlFor="doc-email" className="text-sm text-foreground">
                  E-mail profissional
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="doc-email"
                    name="username"
                    type="email"
                    autoComplete="username"
                    placeholder="seu@clinica.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (error) setError(null)
                    }}
                    className="pl-10 h-11"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="doc-password" className="text-sm text-foreground">
                  Senha
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="doc-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Sua senha"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (error) setError(null)
                    }}
                    className="pl-10 pr-10 h-11"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-11 mt-1 bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium gap-2"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Entrando...
                  </>
                ) : (
                  "Entrar"
                )}
              </Button>

              <p className="text-sm text-center text-muted-foreground pt-1">
                Não tem conta?{" "}
                <button
                  type="button"
                  className="text-primary hover:underline font-medium"
                  onClick={() => setMode("register")}
                >
                  Cadastre-se
                </button>
              </p>
            </form>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          <Link
            href="/politica-de-privacidade"
            className="hover:text-foreground transition-colors underline-offset-4 hover:underline"
          >
            Política de Privacidade
          </Link>
        </p>
      </div>
    </div>
  )
}
