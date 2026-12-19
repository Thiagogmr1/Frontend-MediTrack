'use client'

import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import {
  Bell,
  MessageCircle,
  Smartphone,
  CheckCircle2,
} from 'lucide-react'

const patientFeatures = [
  {
    icon: MessageCircle,
    title: 'Direto no WhatsApp',
    description: 'Lembretes práticos enviados direto no WhatsApp, facilitando a rotina do paciente.',
  },
  {
    icon: Bell,
    title: 'Lembretes no horário exato',
    description: 'Alertas automáticos conforme os horários e dias definidos na prescrição médica.',
  },
  {
    icon: CheckCircle2,
    title: 'Confirmação em um toque',
    description: 'Basta tocar em "Tomei" na mensagem para atualizar o painel do médico em tempo real.',
  },
  {
    icon: Smartphone,
    title: 'Acessível para qualquer idade',
    description: 'Experiência intuitiva e direta que reduz barreiras tecnológicas no tratamento.',
  },
]

export default function UsersSection() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section className="py-20 lg:py-32 bg-[#F5F7FA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={ref} className="text-center mb-16">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            className="inline-block px-4 py-2 rounded-full bg-[#E0F2F1] text-[#00897B] font-medium text-sm mb-4"
          >
            Para Pacientes
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1 }}
            className="text-3xl lg:text-4xl font-bold text-[#003B46] mb-4 text-balance"
          >
            Simples e acessível no dia a dia do paciente
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.2 }}
            className="text-[#6B7280] max-w-2xl mx-auto text-pretty"
          >
            Todo o acompanhamento acontece pelo WhatsApp: o paciente recebe o lembrete no horário
            certo e confirma a dose com apenas um toque.
          </motion.p>
        </div>

        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Benefícios */}
          <div className="space-y-6">
            {patientFeatures.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.3 + index * 0.1 }}
                className="flex items-start gap-4 group bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 rounded-xl bg-[#E0F2F1] group-hover:bg-[#00897B] flex items-center justify-center flex-shrink-0 transition-colors">
                  <feature.icon className="w-6 h-6 text-[#00897B] group-hover:text-white transition-colors" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#003B46] mb-1">{feature.title}</h3>
                  <p className="text-[#6B7280] text-sm leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* WhatsApp Message Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-br from-[#003B46] to-[#00695C] rounded-3xl p-8 lg:p-10 shadow-2xl flex flex-col items-center"
          >
            <div className="w-full max-w-sm">
              <p className="text-white/70 text-xs uppercase tracking-wider font-medium mb-4 text-center">
                Exemplo de lembrete no WhatsApp
              </p>

              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                {/* Mensagem */}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[17px] font-medium text-gray-900">
                        ⏰ Está na hora do seu remédio!
                      </p>

                      <div className="mt-5 space-y-4">
                        <p className="text-[18px] font-semibold text-gray-900">
                          Losartana 50mg
                        </p>

                        <p className="text-[16px] text-gray-700">
                          Após tomar, clique em <span className="font-medium text-gray-900">&quot;Tomei&quot;</span>.
                        </p>
                      </div>
                    </div>

                    <span className="self-end text-xs text-gray-500">
                      08:00
                    </span>
                  </div>
                </div>

                {/* Botão estilo WhatsApp */}
                <div className="w-full border-t border-gray-200 py-3.5 flex items-center justify-center gap-2 text-[#00A884] bg-gray-50/50">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 14 4 9l5-5" />
                    <path d="M20 17a8 8 0 0 0-8-8H4" />
                  </svg>

                  <span className="text-base font-medium">Tomei</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
