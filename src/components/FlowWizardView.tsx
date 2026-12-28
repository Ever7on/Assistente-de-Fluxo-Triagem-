import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Mail,
  RotateCcw,
  Save,
  X,
} from 'lucide-react';
import {
  POP_TWELVE_SECTIONS,
  PROASA_WIZARD_STATUS_OPTIONS,
  type CaseStatus,
  type NewRegulationCaseInput,
  type PopContentFields,
} from '../types/pop';

interface FlowWizardViewProps {
  popFields: PopContentFields;
  onOpenPop: () => void;
  onSaveCase: (input: NewRegulationCaseInput) => Promise<void>;
  onCopyText: (text: string, label?: string) => void;
  onNotify: (message: string, tone?: 'ok' | 'error') => void;
  isBusy: boolean;
}

interface EmailModalDraft {
  title: string;
  to: string;
  subject: string;
  body: string;
}

export function FlowWizardView({
  popFields,
  onOpenPop,
  onSaveCase,
  onCopyText,
  onNotify,
  isBusy,
}: FlowWizardViewProps) {
  const patientInputRef = useRef<HTMLInputElement | null>(null);

  const [patient, setPatient] = useState('');
  const [doctor, setDoctor] = useState('');
  const [sector, setSector] = useState('Pronto-Socorro (PS)');
  const [protocol, setProtocol] = useState('');
  const [emailOperadora, setEmailOperadora] = useState('');
  const [proasaStatus, setProasaStatus] = useState<CaseStatus>('Aguardando Protocolo');

  const [isPsychiatric, setIsPsychiatric] = useState<boolean | null>(null);
  const [lifeRisk, setLifeRisk] = useState<boolean | null>(null);
  const [isProasa, setIsProasa] = useState<boolean | null>(null);
  const [isSaudeCaixa, setIsSaudeCaixa] = useState<boolean | null>(null);

  const [checks, setChecks] = useState({
    guiaPsiq: false,
    laudo: false,
    noVirtual: false,
    proasaEmail: false,
    proasaGrupo: false,
    proasaClinicas: false,
    proasaPs: false,
  });

  const [copiedBtn, setCopiedBtn] = useState<string | null>(null);
  const [emailModal, setEmailModal] = useState<EmailModalDraft | null>(null);
  const [showPopReference, setShowPopReference] = useState(false);
  const [selectedRefKey, setSelectedRefKey] = useState<keyof PopContentFields>('nomeAtividade');

  const toggleCheck = (key: keyof typeof checks) => {
    setChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectPsychiatric = (val: boolean) => {
    setIsPsychiatric(val);
    setLifeRisk(null);
    setIsProasa(null);
    setIsSaudeCaixa(null);
  };

  const handleSelectLifeRisk = (val: boolean) => {
    setLifeRisk(val);
    setIsProasa(null);
    setIsSaudeCaixa(null);
  };

  const handleSelectProasa = (val: boolean) => {
    setIsProasa(val);
    setIsSaudeCaixa(null);
  };

  const handleReset = () => {
    setPatient('');
    setDoctor('');
    setSector('Pronto-Socorro (PS)');
    setProtocol('');
    setEmailOperadora('');
    setProasaStatus('Aguardando Protocolo');
    setIsPsychiatric(null);
    setLifeRisk(null);
    setIsProasa(null);
    setIsSaudeCaixa(null);
    setChecks({
      guiaPsiq: false,
      laudo: false,
      noVirtual: false,
      proasaEmail: false,
      proasaGrupo: false,
      proasaClinicas: false,
      proasaPs: false,
    });
    onNotify('Fluxo reiniciado.');
  };

  const handleCopyWithFeedback = (key: string, value: string, message?: string) => {
    onCopyText(value, message);
    setCopiedBtn(key);
    setTimeout(() => setCopiedBtn((curr) => (curr === key ? null : curr)), 1800);
  };

  const openEmailComposer = (target: 'proasa' | 'clinicas' | 'voo' | 'caixa') => {
    const p = patient.trim() || '[IDENTIFICAÇÃO DO PACIENTE]';
    const d = doctor.trim() || '[MÉDICO SOLICITANTE]';
    const prot = protocol.trim();

    let title = 'Enviar E-mail de Regulação';
    let to = '';
    let subject = `Solicitação de Internação Psiquiátrica - ${p}`;
    let body = `Prezados(as),\n\nEncaminhamos em anexo a guia com tipo de internação psiquiátrica, os documentos pessoais/convênio e o laudo médico para transferência do(a) paciente ${p}.\nMédico solicitante: ${d}\n`;

    if (target === 'proasa') {
      title = 'E-mail para PROASA Saúde (GS/PROASA)';
      to = 'remocao.pa@proasasaude.com.br, remocao@proasasaude.com.br';
    } else if (target === 'clinicas') {
      title = 'E-mail para Clínicas Clean Life e New Life';
      to = 'cleanlifeprimeadm@gmail.com, clinica@cpddr.com.br';
      if (prot) body += `Número de Protocolo PROASA: ${prot}\n`;
    } else if (target === 'voo') {
      title = 'E-mail para Clínica Voo da Liberdade';
      to = 'centraldeleitos@voodeliberdade.com.br';
    } else if (target === 'caixa') {
      title = 'E-mail para Operadora Saúde Caixa';
      to = emailOperadora.trim();
      subject = `Solicitação de Internação Psiquiátrica (Saúde Caixa) - ${p}`;
    }

    body += `\nInformamos que, conforme Protocolo de Internação de Urgência, o paciente não foi internado em leito virtual e aguarda parecer no Pronto-Socorro.\n\nAtenciosamente,\nRegulação de Leitos / PS`;

    setEmailModal({ title, to, subject, body });
  };

  const buildMailtoUrl = (draft: EmailModalDraft) => {
    const cleanTo = draft.to
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .join(',');
    return `mailto:${encodeURIComponent(cleanTo).replace(/%2C/g, ',')}?subject=${encodeURIComponent(
      draft.subject
    )}&body=${encodeURIComponent(draft.body)}`;
  };

  const buildGmailUrl = (draft: EmailModalDraft) => {
    const cleanTo = draft.to
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .join(',');
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      cleanTo
    )}&su=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`;
  };

  const buildOutlookUrl = (draft: EmailModalDraft) => {
    const cleanTo = draft.to
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .join(',');
    return `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(
      cleanTo
    )}&subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`;
  };

  const copyGroupMessage = () => {
    const p = patient.trim() || '[IDENTIFICAÇÃO]';
    const prot = protocol.trim() || '[INFORMAR PROTOCOLO]';
    const sec = sector.trim() || 'Pronto-Socorro (PS)';
    const msg = `*REGULAÇÃO PSIQUIÁTRICA - GS/PROASA*\nPaciente/Atendimento: ${p}\nOrigem: ${sec}\nProtocolo PROASA: ${prot}\nStatus: Guia, documentos e laudo enviados à PROASA. Encaminhando às clínicas (Clean Life e New Life) para parecer.`;
    handleCopyWithFeedback('grupo-msg', msg, 'Mensagem para o Grupo de Regulação copiada!');
  };

  const handleSave = async (flowType: string, status: CaseStatus) => {
    if (!patient.trim()) {
      onNotify('Informe a identificação/iniciais do paciente antes de salvar.', 'error');
      patientInputRef.current?.focus();
      return;
    }
    await onSaveCase({
      patient: patient.trim(),
      doctor: doctor.trim() || '-',
      sector: sector.trim() || 'PS',
      flowType,
      protocol: protocol.trim() || '-',
      status,
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 md:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-[#0F4C81]">
            Assistente Guiado — Solicitação de Internação
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            POP Vinculado: <strong className="text-slate-700">{popFields.codigo}</strong> ·{' '}
            {popFields.nomeAtividade}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPopReference((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F4C81] bg-[#E0F2FE]/60 border border-[#0F4C81]/30 hover:bg-[#E0F2FE] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Consulta Rápida POP (12 Itens)
            {showPopReference ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar Fluxo
          </button>
        </div>
      </div>

      {/* Integrated 12-Item POP Quick Reference Drawer */}
      {showPopReference && (
        <div className="border border-slate-200 rounded-lg bg-slate-50 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0F4C81]">
              Referência Integrada — Todos os 12 Itens do POP ({popFields.codigo})
            </span>
            <button
              type="button"
              onClick={onOpenPop}
              className="text-xs font-semibold text-[#0F4C81] hover:underline whitespace-nowrap"
            >
              Abrir documento completo / editar
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {POP_TWELVE_SECTIONS.map((sec) => {
              const active = selectedRefKey === sec.key;
              return (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => setSelectedRefKey(sec.key)}
                  className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0F4C81] text-white border-[#0F4C81]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#0F4C81] hover:text-[#0F4C81]'
                  }`}
                >
                  {sec.number}. {sec.label}
                </button>
              );
            })}
          </div>
          {(() => {
            const activeSec =
              POP_TWELVE_SECTIONS.find((s) => s.key === selectedRefKey) ||
              POP_TWELVE_SECTIONS[0];
            return (
              <div className="bg-white border border-slate-200 rounded-md p-3.5 space-y-1">
                <div className="text-xs font-bold text-[#0F4C81]">
                  {activeSec.number}. {activeSec.label}
                </div>
                <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {String(popFields[activeSec.key] ?? '').trim() ||
                    'Ainda não preenchido no Formulário POP.'}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Patient / Doctor / Sector Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="wiz-patient" className="block text-xs font-semibold text-slate-600">
            Identificação / Prontuário / Iniciais
          </label>
          <input
            ref={patientInputRef}
            id="wiz-patient"
            type="text"
            maxLength={160}
            value={patient}
            onChange={(e) => setPatient(e.target.value)}
            placeholder="Ex: Atendimento #4582 - J.S.M."
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 focus:border-[#0F4C81]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="wiz-doctor" className="block text-xs font-semibold text-slate-600">
            Médico Solicitante (opcional)
          </label>
          <input
            id="wiz-doctor"
            type="text"
            maxLength={120}
            value={doctor}
            onChange={(e) => setDoctor(e.target.value)}
            placeholder="Ex: Dr(a). Nome / CRM"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 focus:border-[#0F4C81]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="wiz-sector" className="block text-xs font-semibold text-slate-600">
            Origem da Solicitação
          </label>
          <input
            id="wiz-sector"
            type="text"
            maxLength={120}
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 focus:border-[#0F4C81]"
          />
        </div>
      </div>

      {/* ETAPA 1 */}
      <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/70 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0F4C81] text-white font-mono text-xs font-bold shrink-0 tabular-nums">
            1
          </span>
          Solicitação de Internação — Paciente psiquiátrico?
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleSelectPsychiatric(true)}
            className={`text-left px-4 py-3 rounded-md border-2 transition-colors ${
              isPsychiatric === true
                ? 'border-[#0F4C81] bg-[#E0F2FE] text-[#0F4C81]'
                : 'border-slate-300 bg-white text-slate-900 hover:border-[#0F4C81] hover:bg-sky-50/50'
            }`}
          >
            <div className="text-sm font-semibold">SIM — Paciente Psiquiátrico</div>
            <div className="text-xs text-slate-600 mt-0.5">
              Aplicar Protocolo de internação de urgência
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectPsychiatric(false)}
            className={`text-left px-4 py-3 rounded-md border-2 transition-colors ${
              isPsychiatric === false
                ? 'border-[#0F4C81] bg-[#E0F2FE] text-[#0F4C81]'
                : 'border-slate-300 bg-white text-slate-900 hover:border-[#0F4C81] hover:bg-sky-50/50'
            }`}
          >
            <div className="text-sm font-semibold">NÃO — Outro perfil clínico</div>
            <div className="text-xs text-slate-600 mt-0.5">
              Clínico, obstétrico, cirúrgico ou UTI
            </div>
          </button>
        </div>
      </div>

      {/* DESFECHO: INTERNAÇÃO PADRÃO */}
      {isPsychiatric === false && (
        <div className="space-y-3">
          <div className="p-4 rounded-md bg-sky-50 border border-sky-200 text-sm text-sky-950">
            <strong>Conduta:</strong> Seguir com <strong>internação padrão</strong> (clínico,
            obstétrico, cirúrgico ou UTI). Este fluxo psiquiátrico é encerrado aqui.
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleSave('Internação Padrão (Não Psiquiátrico)', 'Finalizado')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3B64] rounded-md transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            Registrar no Painel
          </button>
        </div>
      )}

      {/* ETAPA 2: GUIA + RISCO IMINENTE */}
      {isPsychiatric === true && (
        <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/70 space-y-4">
          <div className="p-3.5 rounded-md bg-sky-50 border border-sky-200 text-sm text-sky-950">
            <strong>Protocolo de internação de urgência:</strong> Certifique-se de que o paciente
            possui <strong>tipo de internação psiquiátrica na guia</strong>.
          </div>

          <label className="flex items-start gap-3 p-3.5 bg-white border border-slate-200 rounded-md cursor-pointer">
            <input
              type="checkbox"
              checked={checks.guiaPsiq}
              onChange={() => toggleCheck('guiaPsiq')}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81]"
            />
            <span className="text-sm text-slate-800">
              <strong>Confirmado:</strong> Paciente com tipo de internação psiquiátrica devidamente
              registrado na guia.
            </span>
          </label>

          <div className="space-y-3 pt-1">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0F4C81] text-white font-mono text-xs font-bold shrink-0 tabular-nums">
                2
              </span>
              Risco iminente de vida?
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSelectLifeRisk(true)}
                className={`text-left px-4 py-3 rounded-md border-2 transition-colors ${
                  lifeRisk === true
                    ? 'border-red-700 bg-red-50 text-red-900'
                    : 'border-slate-300 bg-white text-slate-900 hover:border-red-600 hover:bg-red-50/40'
                }`}
              >
                <div className="text-sm font-semibold">SIM — Há risco iminente de vida</div>
                <div className="text-xs text-slate-600 mt-0.5">
                  Acionar POP de risco iminente de vida
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectLifeRisk(false)}
                className={`text-left px-4 py-3 rounded-md border-2 transition-colors ${
                  lifeRisk === false
                    ? 'border-[#0F4C81] bg-[#E0F2FE] text-[#0F4C81]'
                    : 'border-slate-300 bg-white text-slate-900 hover:border-[#0F4C81] hover:bg-sky-50/50'
                }`}
              >
                <div className="text-sm font-semibold">NÃO — Sem risco iminente de vida</div>
                <div className="text-xs text-slate-600 mt-0.5">
                  Seguir com laudo para transferência
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DESFECHO: RISCO IMINENTE DE VIDA */}
      {isPsychiatric === true && lifeRisk === true && (
        <div className="space-y-3">
          <div className="p-4 rounded-md bg-red-50 border border-red-200 text-red-950 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <div className="text-sm leading-relaxed">
              <strong className="block">ALERTA MÁXIMO — POP DE RISCO IMINENTE DE VIDA:</strong>
              Interromper este fluxo administrativo e{' '}
              <strong>seguir imediatamente o fluxo de risco iminente de vida</strong> para
              estabilização emergencial do paciente.
            </div>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleSave('Risco Iminente de Vida (POP Acionado)', 'Risco Iminente')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-red-700 hover:bg-red-800 rounded-md transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            Registrar Acionamento no Painel
          </button>
        </div>
      )}

      {/* ETAPA 3 & 4: LAUDO + LEITO VIRTUAL + GS/PROASA */}
      {isPsychiatric === true && lifeRisk === false && (
        <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/70 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0F4C81] text-white font-mono text-xs font-bold shrink-0 tabular-nums">
              3
            </span>
            Documentação Médica e Regra de Leito
          </h3>

          <div className="p-3.5 rounded-md bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-sm leading-relaxed">
              <strong>ATENÇÃO (Protocolo de internação de urgência):</strong>{' '}
              <strong>NÃO INTERNAR EM LEITO VIRTUAL.</strong> O médico deve emitir o laudo para
              transferência antes do envio às operadoras/clínicas.
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="flex items-start gap-3 p-3.5 bg-white border border-slate-200 rounded-md cursor-pointer">
              <input
                type="checkbox"
                checked={checks.laudo}
                onChange={() => toggleCheck('laudo')}
                className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81]"
              />
              <span className="text-sm text-slate-800">
                <strong>Médico emitiu o laudo para transferência</strong> (anexado junto à guia e
                documentos do paciente).
              </span>
            </label>

            <label className="flex items-start gap-3 p-3.5 bg-white border border-slate-200 rounded-md cursor-pointer">
              <input
                type="checkbox"
                checked={checks.noVirtual}
                onChange={() => toggleCheck('noVirtual')}
                className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81]"
              />
              <span className="text-sm text-slate-800">
                <strong>Confirmado:</strong> Paciente <strong>NÃO</strong> internado em leito
                virtual.
              </span>
            </label>
          </div>

          <div className="pt-2 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0F4C81] text-white font-mono text-xs font-bold shrink-0 tabular-nums">
                4
              </span>
              Paciente GS/PROASA?
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSelectProasa(true)}
                className={`text-left px-4 py-3 rounded-md border-2 transition-colors ${
                  isProasa === true
                    ? 'border-[#0F4C81] bg-[#E0F2FE] text-[#0F4C81]'
                    : 'border-slate-300 bg-white text-slate-900 hover:border-[#0F4C81] hover:bg-sky-50/50'
                }`}
              >
                <div className="text-sm font-semibold">SIM — Paciente GS/PROASA</div>
                <div className="text-xs text-slate-600 mt-0.5">
                  Fluxo PROASA + Protocolo + Grupo + Clean Life / New Life
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectProasa(false)}
                className={`text-left px-4 py-3 rounded-md border-2 transition-colors ${
                  isProasa === false
                    ? 'border-[#0F4C81] bg-[#E0F2FE] text-[#0F4C81]'
                    : 'border-slate-300 bg-white text-slate-900 hover:border-[#0F4C81] hover:bg-sky-50/50'
                }`}
              >
                <div className="text-sm font-semibold">NÃO — Convênio Externo</div>
                <div className="text-xs text-slate-600 mt-0.5">
                  Saúde Caixa ou outros convênios externos
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ETAPA 5A: FLUXO GS/PROASA */}
      {isPsychiatric === true && lifeRisk === false && isProasa === true && (
        <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/70 space-y-3.5">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0F4C81] text-white font-mono text-xs font-bold shrink-0 tabular-nums">
              5
            </span>
            Execução do Fluxo GS/PROASA
          </h3>

          {/* Passo A */}
          <div className="flex items-start gap-3 p-3.5 bg-white border border-slate-200 rounded-md">
            <input
              type="checkbox"
              checked={checks.proasaEmail}
              onChange={() => toggleCheck('proasaEmail')}
              className="mt-1 w-4 h-4 rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81]"
            />
            <div className="flex-1 space-y-2">
              <div className="text-sm text-slate-800">
                <strong>Passo A: Enviar guia, documentos e laudo para PROASA:</strong>
                <div className="font-mono text-xs text-slate-700 mt-1 break-all">
                  remocao.pa@proasasaude.com.br e remocao@proasasaude.com.br
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyWithFeedback(
                      'proasa-emails',
                      'remocao.pa@proasasaude.com.br, remocao@proasasaude.com.br'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors whitespace-nowrap"
                >
                  {copiedBtn === 'proasa-emails' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  Copiar E-mails PROASA
                </button>
                <button
                  type="button"
                  onClick={() => openEmailComposer('proasa')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3B64] rounded-md transition-colors whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Abrir E-mail Pronto
                </button>
              </div>
            </div>
          </div>

          {/* Passo B */}
          <div className="p-3.5 bg-white border border-slate-200 rounded-md space-y-2">
            <label htmlFor="wiz-protocolo" className="block text-xs font-semibold text-slate-700">
              Passo B: Número de protocolo emitido automaticamente pela PROASA
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="wiz-protocolo"
                type="text"
                maxLength={80}
                value={protocol}
                onChange={(e) => setProtocol(e.target.value)}
                placeholder="Digite o nº do protocolo recebido..."
                className="flex-1 min-w-[220px] px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 focus:border-[#0F4C81]"
              />
              <button
                type="button"
                onClick={copyGroupMessage}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                {copiedBtn === 'grupo-msg' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                Copiar Mensagem p/ Grupo de Regulação
              </button>
            </div>
          </div>

          {/* Passo C */}
          <label className="flex items-start gap-3 p-3.5 bg-white border border-slate-200 rounded-md cursor-pointer">
            <input
              type="checkbox"
              checked={checks.proasaGrupo}
              onChange={() => toggleCheck('proasaGrupo')}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81]"
            />
            <span className="text-sm text-slate-800">
              <strong>Passo C:</strong> Número de protocolo enviado no{' '}
              <strong>Grupo de Regulação</strong>.
            </span>
          </label>

          {/* Passo D */}
          <div className="flex items-start gap-3 p-3.5 bg-white border border-slate-200 rounded-md">
            <input
              type="checkbox"
              checked={checks.proasaClinicas}
              onChange={() => toggleCheck('proasaClinicas')}
              className="mt-1 w-4 h-4 rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81]"
            />
            <div className="flex-1 space-y-2">
              <div className="text-sm text-slate-800">
                <strong>Passo D: Enviar e-mail para as clínicas conveniadas:</strong>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-700 list-disc pl-4">
                  <li>
                    <strong>CLEAN LIFE:</strong>{' '}
                    <span className="font-mono">cleanlifeprimeadm@gmail.com</span> · Contato:{' '}
                    <strong className="font-mono tabular-nums">(91) 985223968</strong>
                  </li>
                  <li>
                    <strong>NEW LIFE:</strong>{' '}
                    <span className="font-mono">clinica@cpddr.com.br</span> · Contato:{' '}
                    <strong className="font-mono tabular-nums">91 8280-5412</strong>
                  </li>
                </ul>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyWithFeedback(
                      'clinicas-emails',
                      'cleanlifeprimeadm@gmail.com, clinica@cpddr.com.br'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors whitespace-nowrap"
                >
                  {copiedBtn === 'clinicas-emails' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  Copiar E-mails das Clínicas
                </button>
                <button
                  type="button"
                  onClick={() => openEmailComposer('clinicas')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3B64] rounded-md transition-colors whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Abrir E-mail para Clínicas
                </button>
              </div>
            </div>
          </div>

          {/* Passo E */}
          <label className="flex items-start gap-3 p-3.5 bg-white border border-slate-200 rounded-md cursor-pointer">
            <input
              type="checkbox"
              checked={checks.proasaPs}
              onChange={() => toggleCheck('proasaPs')}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81]"
            />
            <span className="text-sm text-slate-800">
              <strong>Passo E:</strong> Aguardar parecer e{' '}
              <strong>comunicar o Pronto-Socorro (PS)</strong>.
            </span>
          </label>

          {/* Save Bar */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <select
              value={proasaStatus}
              onChange={(e) => setProasaStatus(e.target.value as CaseStatus)}
              aria-label="Status do atendimento GS/PROASA"
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 focus:border-[#0F4C81]"
            >
              {PROASA_WIZARD_STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  Status: {opt}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleSave('GS/PROASA', proasaStatus)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              Salvar Atendimento no Painel
            </button>
          </div>
        </div>
      )}

      {/* ETAPA 5B: CONVÊNIO EXTERNO */}
      {isPsychiatric === true && lifeRisk === false && isProasa === false && (
        <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/70 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0F4C81] text-white font-mono text-xs font-bold shrink-0 tabular-nums">
              5
            </span>
            Convênio Externo — Paciente Saúde Caixa?
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsSaudeCaixa(false)}
              className={`text-left px-4 py-3 rounded-md border-2 transition-colors ${
                isSaudeCaixa === false
                  ? 'border-[#0F4C81] bg-[#E0F2FE] text-[#0F4C81]'
                  : 'border-slate-300 bg-white text-slate-900 hover:border-[#0F4C81] hover:bg-sky-50/50'
              }`}
            >
              <div className="text-sm font-semibold">NÃO — Outro Convênio Externo</div>
              <div className="text-xs text-slate-600 mt-0.5">
                Encaminhar para Clínica Voo da Liberdade
              </div>
            </button>

            <button
              type="button"
              onClick={() => setIsSaudeCaixa(true)}
              className={`text-left px-4 py-3 rounded-md border-2 transition-colors ${
                isSaudeCaixa === true
                  ? 'border-[#0F4C81] bg-[#E0F2FE] text-[#0F4C81]'
                  : 'border-slate-300 bg-white text-slate-900 hover:border-[#0F4C81] hover:bg-sky-50/50'
              }`}
            >
              <div className="text-sm font-semibold">SIM — Paciente Saúde Caixa</div>
              <div className="text-xs text-slate-600 mt-0.5">
                Encaminhar para e-mail da operadora
              </div>
            </button>
          </div>

          {/* Subflow B1: Voo da Liberdade */}
          {isSaudeCaixa === false && (
            <div className="space-y-3 pt-1">
              <div className="p-4 rounded-md bg-sky-50 border border-sky-200 text-sm text-sky-950 space-y-1">
                <div>
                  <strong>Clínica Voo da Liberdade:</strong> Enviar guia, documentos e laudo para:
                </div>
                <div className="text-xs">
                  E-mail:{' '}
                  <span className="font-mono font-semibold">
                    centraldeleitos@voodeliberdade.com.br
                  </span>{' '}
                  · Contatos:{' '}
                  <strong className="font-mono tabular-nums">
                    (91) 99214-7687 / (91) 99265-3059
                  </strong>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyWithFeedback('voo-email', 'centraldeleitos@voodeliberdade.com.br')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors whitespace-nowrap"
                >
                  {copiedBtn === 'voo-email' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  Copiar E-mail
                </button>
                <button
                  type="button"
                  onClick={() => openEmailComposer('voo')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3B64] rounded-md transition-colors whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Abrir E-mail Pronto
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() =>
                    handleSave('Convênio Externo (Voo da Liberdade)', 'Enviado à Clínica')
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" />
                  Salvar no Painel
                </button>
              </div>
            </div>
          )}

          {/* Subflow B2: Saúde Caixa */}
          {isSaudeCaixa === true && (
            <div className="space-y-3 pt-1">
              <div className="p-4 rounded-md bg-sky-50 border border-sky-200 text-sm text-sky-950">
                <strong>Paciente Saúde Caixa:</strong> Enviar guia, documentos e laudo diretamente
                para o <strong>e-mail da operadora</strong>.
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-end">
                <div className="space-y-1">
                  <label
                    htmlFor="wiz-email-operadora"
                    className="block text-xs font-semibold text-slate-600"
                  >
                    E-mail da operadora Saúde Caixa (opcional para disparo rápido)
                  </label>
                  <input
                    id="wiz-email-operadora"
                    type="email"
                    value={emailOperadora}
                    onChange={(e) => setEmailOperadora(e.target.value)}
                    placeholder="Ex: regulacao@saudecaixa..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 focus:border-[#0F4C81]"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openEmailComposer('caixa')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3B64] rounded-md transition-colors whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Abrir E-mail p/ Operadora
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      handleSave('Convênio Externo (Saúde Caixa)', 'Enviado à Operadora')
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Salvar no Painel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Interactive Email Composer Modal (works reliably inside iframes & webmail) */}
      {emailModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={emailModal.title}
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          onClick={() => setEmailModal(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-lg max-w-xl w-full p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <h3 className="text-sm font-bold text-[#0F4C81]">{emailModal.title}</h3>
              <button
                type="button"
                onClick={() => setEmailModal(null)}
                className="p-1 text-slate-500 hover:text-slate-900 rounded"
                aria-label="Fechar janela de e-mail"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label htmlFor="modal-email-to" className="text-xs font-semibold text-slate-600">
                    Para (Destinatários)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyWithFeedback('modal-to', emailModal.to, 'Destinatários copiados!')
                    }
                    className="text-xs font-semibold text-[#0F4C81] hover:underline"
                  >
                    {copiedBtn === 'modal-to' ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
                <input
                  id="modal-email-to"
                  type="text"
                  value={emailModal.to}
                  onChange={(e) => setEmailModal({ ...emailModal, to: e.target.value })}
                  placeholder="Informe o e-mail de destino..."
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0F4C81]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="modal-email-subject"
                    className="text-xs font-semibold text-slate-600"
                  >
                    Assunto
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyWithFeedback(
                        'modal-subject',
                        emailModal.subject,
                        'Assunto copiado!'
                      )
                    }
                    className="text-xs font-semibold text-[#0F4C81] hover:underline"
                  >
                    {copiedBtn === 'modal-subject' ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
                <input
                  id="modal-email-subject"
                  type="text"
                  value={emailModal.subject}
                  onChange={(e) => setEmailModal({ ...emailModal, subject: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0F4C81]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="modal-email-body"
                    className="text-xs font-semibold text-slate-600"
                  >
                    Corpo da mensagem
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyWithFeedback('modal-body', emailModal.body, 'Mensagem copiada!')
                    }
                    className="text-xs font-semibold text-[#0F4C81] hover:underline"
                  >
                    {copiedBtn === 'modal-body' ? 'Copiado' : 'Copiar texto'}
                  </button>
                </div>
                <textarea
                  id="modal-email-body"
                  rows={7}
                  value={emailModal.body}
                  onChange={(e) => setEmailModal({ ...emailModal, body: e.target.value })}
                  className="w-full px-3 py-2 text-xs leading-relaxed bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0F4C81]"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <a
                  href={buildGmailUrl(emailModal)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3B64] rounded-md transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Abrir no Gmail Web
                </a>
                <a
                  href={buildOutlookUrl(emailModal)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Outlook Web
                </a>
                <a
                  href={buildMailtoUrl(emailModal)}
                  target="_top"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5" />
                  App de E-mail
                </a>
              </div>

              <button
                type="button"
                onClick={() => setEmailModal(null)}
                className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
