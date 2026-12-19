'use client'

import Link from 'next/link'
import { Mail, Phone, MapPin, Instagram } from 'lucide-react'
import { BrandLogo } from '@/components/brand-logo'

const footerLinks = {
  navegacao: [
    { name: 'Início', href: '#inicio' },
    { name: 'Funcionalidades', href: '#funcionalidades' },
    { name: 'Para Médicos', href: '#medicos' },
    { name: 'Segurança', href: '#seguranca' },
  ],
  plataforma: [
    { name: 'Entrar na Plataforma', href: '/entrar' },
    { name: 'Política de Privacidade', href: '/politica-de-privacidade' },
  ],
}

export default function Footer() {
  return (
    <footer id="contato" className="bg-[#003B46] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Logo and Contact */}
          <div className="lg:col-span-2">
            <a href="#inicio" className="inline-flex items-center mb-6">
              <BrandLogo size="md" textClassName="text-xl font-bold text-white" />
            </a>
            <p className="text-white/60 mb-6 max-w-sm">
              Transformando a adesão medicamentosa com tecnologia inteligente e lembretes via WhatsApp.
            </p>
            <div className="space-y-3">
              <a
                href="mailto:elomedicsaude@gmail.com"
                className="flex items-center gap-3 text-white/60 hover:text-[#4DB6AC] transition-colors"
              >
                <Mail className="w-5 h-5" />
                elomedicsaude@gmail.com
              </a>
              <a
                href="tel:+5562999356087"
                className="flex items-center gap-3 text-white/60 hover:text-[#4DB6AC] transition-colors"
              >
                <Phone className="w-5 h-5" />
                +55 (62) 99935-6087
              </a>
              <div className="flex items-start gap-3 text-white/60">
                <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>Anápolis, GO - Brasil</span>
              </div>
            </div>
          </div>

          {/* Navegação */}
          <div>
            <h3 className="font-semibold text-white mb-4">Navegação</h3>
            <ul className="space-y-3">
              {footerLinks.navegacao.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-white/60 hover:text-[#4DB6AC] transition-colors"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Plataforma & Legal */}
          <div>
            <h3 className="font-semibold text-white mb-4">Plataforma</h3>
            <ul className="space-y-3">
              {footerLinks.plataforma.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-white/60 hover:text-[#4DB6AC] transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/40 text-sm">
            © {new Date().getFullYear()} Elomedic. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-4">
            <a
              href="https://www.instagram.com/meditrackapp"
              aria-label="Instagram"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#00897B] transition-colors"
            >
              <Instagram className="w-5 h-5 text-white" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
