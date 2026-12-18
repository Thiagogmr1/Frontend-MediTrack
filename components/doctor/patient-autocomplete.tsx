"use client"

import { useState, useRef, useEffect, useMemo } from "react"
import { CheckCircle2, X } from "lucide-react"
import { Input } from "@/components/ui/input"

export interface PatientOption {
    id: number
    name: string
    cpf: string
    birth_date: string
    phone: string
}

interface PatientAutocompleteProps {
    patients: PatientOption[]
    value: string
    onSelect: (patientId: string) => void
    placeholder?: string
}

function normalize(str: string) {
    return str
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
}

function formatCpf(cpf: string) {
    const digits = cpf.replace(/\D/g, "")
    if (digits.length !== 11) return cpf
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
}

export function PatientAutocomplete({
    patients,
    value,
    onSelect,
    placeholder = "Digite o nome do paciente...",
}: PatientAutocompleteProps) {
    const selectedPatient = useMemo(
        () => patients.find((p) => String(p.id) === value) ?? null,
        [patients, value]
    )

    const [query, setQuery] = useState(selectedPatient?.name ?? "")
    const [open, setOpen] = useState(false)
    const [activeIndex, setActiveIndex] = useState(-1)
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (selectedPatient) {
            setQuery(selectedPatient.name)
        } else if (!value) {
            // Mantém o texto digitado enquanto o usuário busca
        }
    }, [selectedPatient, value])

    // Fecha o dropdown ao clicar fora
    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    const suggestions = useMemo(() => {
        const trimmed = query.trim()
        if (!trimmed) return patients.slice(0, 8)
        const normalizedQuery = normalize(trimmed)
        return patients
            .filter((p) => normalize(p.name).includes(normalizedQuery))
            .slice(0, 8)
    }, [patients, query])

    function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
        const nextQuery = e.target.value
        setQuery(nextQuery)
        setOpen(true)
        setActiveIndex(-1)

        // Se o usuário alterar o texto após selecionar, limpa o patientId até selecionar novamente
        if (value) {
            onSelect("")
        }
    }

    function handleSelect(patient: PatientOption) {
        setQuery(patient.name)
        onSelect(String(patient.id))
        setOpen(false)
        setActiveIndex(-1)
    }

    function handleClear() {
        setQuery("")
        onSelect("")
        setOpen(false)
        setActiveIndex(-1)
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
        if (!open) {
            if (e.key === "ArrowDown") {
                setOpen(true)
            }
            return
        }

        if (e.key === "ArrowDown") {
            e.preventDefault()
            setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1))
        } else if (e.key === "ArrowUp") {
            e.preventDefault()
            setActiveIndex((i) => Math.max(i - 1, 0))
        } else if (e.key === "Enter" && activeIndex >= 0 && suggestions[activeIndex]) {
            e.preventDefault()
            handleSelect(suggestions[activeIndex])
        } else if (e.key === "Escape") {
            setOpen(false)
        }
    }

    return (
        <div ref={containerRef} className="relative">
            <Input
                placeholder={placeholder}
                value={query}
                onChange={handleInputChange}
                onFocus={() => setOpen(true)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                className={value ? "pr-14" : query ? "pr-9" : undefined}
            />

            {value && (
                <CheckCircle2
                    aria-label="Paciente selecionado"
                    className="absolute right-8 top-1/2 -translate-y-1/2 w-4 h-4 text-success pointer-events-none"
                />
            )}

            {query && (
                <button
                    type="button"
                    onClick={handleClear}
                    aria-label="Limpar paciente"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            )}

            {open && (
                <ul
                    role="listbox"
                    className="absolute z-50 mt-1 w-full max-h-60 overflow-y-auto rounded-md border border-border bg-background shadow-md"
                >
                    {patients.length === 0 ? (
                        <li className="px-3 py-2 text-sm text-muted-foreground">
                            Nenhum paciente cadastrado
                        </li>
                    ) : suggestions.length === 0 ? (
                        <li className="px-3 py-2 text-sm text-muted-foreground">
                            Nenhum paciente encontrado
                        </li>
                    ) : (
                        suggestions.map((patient, index) => (
                            <li
                                key={patient.id}
                                role="option"
                                aria-selected={index === activeIndex || String(patient.id) === value}
                                onMouseDown={(e) => {
                                    e.preventDefault()
                                    handleSelect(patient)
                                }}
                                onMouseEnter={() => setActiveIndex(index)}
                                className={`flex items-center justify-between gap-2 px-3 py-2 text-sm cursor-pointer transition-colors ${
                                    index === activeIndex
                                        ? "bg-primary/10 text-primary"
                                        : "hover:bg-muted text-foreground"
                                }`}
                            >
                                <span className="truncate">
                                    <HighlightMatch text={patient.name} query={query.trim()} />
                                </span>
                                {patient.cpf && (
                                    <span className="text-xs text-muted-foreground shrink-0">
                                        {formatCpf(patient.cpf)}
                                    </span>
                                )}
                            </li>
                        ))
                    )}
                </ul>
            )}
        </div>
    )
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
    if (!query) return <>{text}</>

    const normalizedText = normalize(text)
    const normalizedQuery = normalize(query)
    const index = normalizedText.indexOf(normalizedQuery)
    if (index === -1) return <>{text}</>

    return (
        <>
            {text.slice(0, index)}
            <span className="font-medium text-primary">{text.slice(index, index + query.length)}</span>
            {text.slice(index + query.length)}
        </>
    )
}
