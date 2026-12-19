"use client"

/**
 * Convenção alinhada ao `date.weekday()` do Python no backend:
 * 0=Seg, 1=Ter, 2=Qua, 3=Qui, 4=Sex, 5=Sáb, 6=Dom
 */
export const WEEKDAY_OPTIONS = [
    { value: 0, short: "Seg", full: "segunda-feira", article: "Toda" },
    { value: 1, short: "Ter", full: "terça-feira", article: "Toda" },
    { value: 2, short: "Qua", full: "quarta-feira", article: "Toda" },
    { value: 3, short: "Qui", full: "quinta-feira", article: "Toda" },
    { value: 4, short: "Sex", full: "sexta-feira", article: "Toda" },
    { value: 5, short: "Sáb", full: "sábado", article: "Todo" },
    { value: 6, short: "Dom", full: "domingo", article: "Todo" },
] as const

export function dateStrToPythonWeekday(dateStr?: string | null): number | null {
    if (!dateStr || dateStr.length < 10) return null
    const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number)
    if (!y || !m || !d) return null
    const jsDay = new Date(y, m - 1, d).getDay() // 0=Dom .. 6=Sáb
    return (jsDay + 6) % 7 // 0=Seg .. 6=Dom
}

export function formatWeekdaysLabel(weekdays?: number[] | null, fallbackStartDate?: string | null): string {
    const valid = (weekdays ?? [])
        .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
        .sort((a, b) => a - b)

    if (valid.length === 1) {
        const opt = WEEKDAY_OPTIONS[valid[0]]
        return `${opt.article} ${opt.full}`
    }

    if (valid.length > 1) {
        return valid.map((d) => WEEKDAY_OPTIONS[d].short).join(", ")
    }

    const fallbackDay = dateStrToPythonWeekday(fallbackStartDate)
    if (fallbackDay !== null) {
        const opt = WEEKDAY_OPTIONS[fallbackDay]
        return `${opt.article} ${opt.full}`
    }

    return "Selecione os dias da semana"
}

interface WeekdaySelectorProps {
    value: number[]
    onChange: (days: number[]) => void
}

export function WeekdaySelector({ value, onChange }: WeekdaySelectorProps) {
    function toggleDay(day: number) {
        if (value.includes(day)) {
            onChange(value.filter((d) => d !== day))
        } else {
            onChange([...value, day].sort((a, b) => a - b))
        }
    }

    return (
        <div className="space-y-1.5">
            <p className="text-xs text-muted-foreground">
                Dias da semana <span className="text-destructive">*</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
                {WEEKDAY_OPTIONS.map((day) => {
                    const selected = value.includes(day.value)
                    return (
                        <button
                            key={day.value}
                            type="button"
                            onClick={() => toggleDay(day.value)}
                            aria-pressed={selected}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                                selected
                                    ? "bg-primary text-primary-foreground border-primary"
                                    : "bg-background text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                            }`}
                        >
                            {day.short}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
