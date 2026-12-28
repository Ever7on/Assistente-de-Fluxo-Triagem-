import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { EMAIL_TEMPLATE_TEXT, GROUP_TEMPLATE_TEXT } from '../data/defaultPop';

interface ContactsTemplatesViewProps {
  onCopyText: (text: string, label?: string) => void;
}

export function ContactsTemplatesView({ onCopyText }: ContactsTemplatesViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [emailTpl, setEmailTpl] = useState(EMAIL_TEMPLATE_TEXT);
  const [groupTpl, setGroupTpl] = useState(GROUP_TEMPLATE_TEXT);

  const handleCopy = (id: string, value: string, msg?: string) => {
    onCopyText(value, msg);
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
      {/* Left Card: Contatos Diretos */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 md:p-6 space-y-4">
        <div className="pb-3 border-b border-slate-200">
          <h2 className="text-lg font-bold text-[#0F4C81]">Contatos Diretos (Fluxograma)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            E-mails e telefones oficiais extraídos diretamente do fluxograma de regulação.
          </p>
        </div>

        <div className="space-y-3">
          {/* GS / PROASA */}
          <div className="border border-slate-200 rounded-md p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-[#0F4C81]">
              GS / PROASA — Remoção e Regulação
            </h3>
            <div className="text-xs text-slate-700 space-y-1">
              <div className="font-semibold text-slate-900">E-mails:</div>
              <div className="font-mono break-all">remocao.pa@proasasaude.com.br</div>
              <div className="font-mono break-all">remocao@proasasaude.com.br</div>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  'proasa-all',
                  'remocao.pa@proasasaude.com.br, remocao@proasasaude.com.br'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors"
            >
              {copiedId === 'proasa-all' ? (
                <Check className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              Copiar Ambos E-mails
            </button>
          </div>

          {/* CLEAN LIFE */}
          <div className="border border-slate-200 rounded-md p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-[#0F4C81]">
              Clínica CLEAN LIFE (Fluxo GS/PROASA)
            </h3>
            <div className="text-xs text-slate-700 space-y-1">
              <div>
                <strong className="text-slate-900">E-mail:</strong>{' '}
                <span className="font-mono break-all">cleanlifeprimeadm@gmail.com</span>
              </div>
              <div>
                <strong className="text-slate-900">Contato:</strong>{' '}
                <span className="font-mono tabular-nums">(91) 985223968</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleCopy('clean-email', 'cleanlifeprimeadm@gmail.com')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors"
              >
                {copiedId === 'clean-email' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                Copiar E-mail
              </button>
              <button
                type="button"
                onClick={() => handleCopy('clean-tel', '(91) 985223968')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors"
              >
                {copiedId === 'clean-tel' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                Copiar Telefone
              </button>
            </div>
          </div>

          {/* NEW LIFE */}
          <div className="border border-slate-200 rounded-md p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-[#0F4C81]">
              Clínica NEW LIFE (Fluxo GS/PROASA)
            </h3>
            <div className="text-xs text-slate-700 space-y-1">
              <div>
                <strong className="text-slate-900">E-mail:</strong>{' '}
                <span className="font-mono break-all">clinica@cpddr.com.br</span>
              </div>
              <div>
                <strong className="text-slate-900">Contato:</strong>{' '}
                <span className="font-mono tabular-nums">91 8280-5412</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleCopy('new-email', 'clinica@cpddr.com.br')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors"
              >
                {copiedId === 'new-email' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                Copiar E-mail
              </button>
              <button
                type="button"
                onClick={() => handleCopy('new-tel', '91 8280-5412')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors"
              >
                {copiedId === 'new-tel' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                Copiar Telefone
              </button>
            </div>
          </div>

          {/* VOO DA LIBERDADE */}
          <div className="border border-slate-200 rounded-md p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-[#0F4C81]">
              Clínica Voo da Liberdade (Convênio Externo — Não Saúde Caixa)
            </h3>
            <div className="text-xs text-slate-700 space-y-1">
              <div>
                <strong className="text-slate-900">E-mail:</strong>{' '}
                <span className="font-mono break-all">centraldeleitos@voodeliberdade.com.br</span>
              </div>
              <div>
                <strong className="text-slate-900">Contatos:</strong>{' '}
                <span className="font-mono tabular-nums">(91) 99214-7687 / (91) 99265-3059</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy('voo-email', 'centraldeleitos@voodeliberdade.com.br')
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors"
              >
                {copiedId === 'voo-email' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                Copiar E-mail
              </button>
              <button
                type="button"
                onClick={() =>
                  handleCopy('voo-tels', '(91) 99214-7687 / (91) 99265-3059')
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors"
              >
                {copiedId === 'voo-tels' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                Copiar Telefones
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Card: Modelos Prontos de Comunicação */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 md:p-6 space-y-4">
        <div className="pb-3 border-b border-slate-200">
          <h2 className="text-lg font-bold text-[#0F4C81]">Modelos Prontos de Comunicação</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ajuste se necessário e copie com um clique para e-mail ou Grupo de Regulação.
          </p>
        </div>

        <div className="space-y-4">
          <div className="border border-slate-200 rounded-md p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-[#0F4C81]">
              1. Modelo de E-mail (Guia + Documentos + Laudo)
            </h3>
            <textarea
              rows={8}
              value={emailTpl}
              onChange={(e) => setEmailTpl(e.target.value)}
              className="w-full px-3 py-2 text-xs leading-relaxed text-slate-800 bg-slate-50 border border-slate-300 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 focus:border-[#0F4C81]"
            />
            <button
              type="button"
              onClick={() =>
                handleCopy('tpl-email', emailTpl, 'Modelo de e-mail copiado!')
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3B64] rounded-md transition-colors"
            >
              {copiedId === 'tpl-email' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              Copiar Modelo de E-mail
            </button>
          </div>

          <div className="border border-slate-200 rounded-md p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-[#0F4C81]">
              2. Modelo para Grupo de Regulação (Protocolo PROASA)
            </h3>
            <textarea
              rows={6}
              value={groupTpl}
              onChange={(e) => setGroupTpl(e.target.value)}
              className="w-full px-3 py-2 text-xs leading-relaxed text-slate-800 bg-slate-50 border border-slate-300 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 focus:border-[#0F4C81]"
            />
            <button
              type="button"
              onClick={() =>
                handleCopy('tpl-grupo', groupTpl, 'Mensagem do grupo copiada!')
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3B64] rounded-md transition-colors"
            >
              {copiedId === 'tpl-grupo' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              Copiar Mensagem do Grupo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
