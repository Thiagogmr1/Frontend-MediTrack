import Image from "next/image"
import { cn } from "@/lib/utils"

interface BrandLogoProps {
    size?: "sm" | "md" | "lg"
    className?: string
    textClassName?: string
    showText?: boolean
}

const sizeMap = {
    sm: { px: 32, text: "text-lg" },
    md: { px: 36, text: "text-xl" },
    lg: { px: 44, text: "text-2xl" },
}

/**
 * Componente centralizado da marca Elomedic.
 * Para atualizar a logomarca em todo o sistema, basta substituir `/public/logo.png`
 * (ou ajustar o caminho/dimensões neste único arquivo).
 */
export function BrandLogo({
    size = "sm",
    className,
    textClassName,
    showText = true,
}: BrandLogoProps) {
    const { px, text } = sizeMap[size]

    return (
        <span className={cn("inline-flex items-center gap-2.5", className)}>
            <Image
                src="/logo.png"
                alt="Elomedic"
                width={px}
                height={px}
                className="rounded-lg object-contain shrink-0"
                priority
            />
            {showText && (
                <span className={cn("font-semibold tracking-tight", text, textClassName)}>
                    Elomedic
                </span>
            )}
        </span>
    )
}
