import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileText,
  GitBranch,
  PenLine,
  Printer,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import {
  POP_FIELD_LIMITS,
  POP_TWELVE_SECTIONS,
  type PopContentFields,
  type PopDocument,
} from '../types/pop';

interface OfficialPopViewProps {
  popFields: PopContentFields;
  activeSavedPopId: string | null;
  savedPops: PopDocument[];
  onChangeField: (key: keyof PopContentFields, value: string) => void;
  onSavePop: () => Promise<void>;
  onNewBlankPop: () => void;
  onLoadFlowchartTemplate: () => void;
  onSelectSavedPop: (pop: PopDocument) => void;
  onDeleteSavedPop: (popId: string) => Promise<void>;
  onOpenWizard: () => void;
  isSaving: boolean;
}

const SECTION_DESCRIPTIONS: Record<string, { helper: string; placeholder: string }> = {
  nomeAtividade: {
    helper: 'Título oficial do procedimento ou rotina operacional que está sendo padronizada.',
    placeholder: 'Sua resposta (ex: Regulação e Fluxo de Internação Psiquiátrica)',
  },
  finalidade: {
    helper: 'Objetivo principal do POP e qual problema ou rotina assistencial/administrativa ele organiza.',
    placeholder: 'Sua resposta...',
  },
  executante: {
    helper: 'Profissionais, cargos ou setores responsáveis por executar cada etapa da atividade.',
    placeholder: 'Sua resposta (ex: Médico plantonista do PS, Equipe NIR / Regulação)...',
  },
  indicacao: {
    helper: 'Para quais pacientes, perfis clínicos ou situações este procedimento deve ser aplicado.',
    placeholder: 'Sua resposta...',
  },
  quando: {
    helper: 'Momento, gatilho ou periodicidade em que a atividade deve ser realizada.',
    placeholder: 'Sua resposta (ex: Imediatamente após solicitação de internação, 24h/7d)...',
  },
  onde: {
    helper: 'Setores, unidades ou locais onde o procedimento é executado.',
    placeholder: 'Sua resposta (ex: Pronto-Socorro, NIR, Setor de Internação)...',
  },
  riscos: {
    helper: 'Principais riscos assistenciais, de segurança do paciente ou operacionais envolvidos.',
    placeholder: 'Sua resposta...',
  },
  material: {
    helper: 'Documentos, guias, laudos, sistemas, formulários ou equipamentos necessários.',
    placeholder: 'Sua resposta...',
  },
  procedimento: {
    helper: 'Descrição passo a passo da execução da atividade em ordem sequencial, incluindo decisões e encaminhamentos.',
    placeholder: 'Descreva o passo a passo completo...',
  },
  observacoes: {
    helper: 'Alertas críticos, proibições, exceções ou orientações complementares importantes.',
    placeholder: 'Sua resposta...',
  },
  resultadosEsperados: {
    helper: 'Resultados assistenciais, de segurança, rastreabilidade ou qualidade esperados ao cumprir o POP.',
    placeholder: 'Sua resposta...',
  },
  referenciasBibliograficas: {
    helper: 'Protocolos internos, legislações, resoluções (ANVISA, CFM) e normas que embasam este POP.',
    placeholder: 'Sua resposta...',
  },
};

export function OfficialPopView({
  popFields,
  activeSavedPopId,
  savedPops,
  onChangeField,
  onSavePop,
  onNewBlankPop,
  onLoadFlowchartTemplate,
  onSelectSavedPop,
  onDeleteSavedPop,
  onOpenWizard,
  isSaving,
}: OfficialPopViewProps) {
  const [viewMode, setViewMode] = useState<'form' | 'preview'>('form');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filledCount = useMemo(() => {
    return POP_TWELVE_SECTIONS.filter(
      (sec) => String(popFields[sec.key] ?? '').trim().length > 0
    ).length;
  }, [popFields]);

  const progressPct = Math.round((filledCount / POP_TWELVE_SECTIONS.length) * 100);

  return (
    <div className={viewMode === 'form' ? 'max-w-[780px] mx-auto space-y-4' : 'max-w-[960px] mx-auto space-y-4'}>
      {/* FORMS HEADER CARD (Hidden in Print) */}
      <div className="no-print bg-white border border-slate-200 border-t-[10px] border-t-[#0F4C81] rounded-lg p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
              Formulário POP — Procedimento Operacional Padrão
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Preencha os 12 itens obrigatórios abaixo. Suas respostas ficam salvas automaticamente
              no navegador e podem ser registradas na biblioteca ou impressas em PDF.
            </p>
          </div>
        </div>

        {/* Completion Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 tabular-nums">
              Progresso do preenchimento: {filledCount} de 12 itens ({progressPct}%)
            </span>
            <span className="text-red-600 font-medium">* Obrigatório para salvar</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0F4C81] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Form Toolbar Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
          <div className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-md">
            <button
              type="button"
              onClick={() => setViewMode('form')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                viewMode === 'form'
                  ? 'bg-white text-[#0F4C81] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" />
              Formulário
            </button>
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                viewMode === 'preview'
                  ? 'bg-white text-[#0F4C81] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Visualizar Documento
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onLoadFlowchartTemplate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F4C81] bg-[#E0F2FE]/60 border border-[#0F4C81]/30 hover:bg-[#E0F2FE] rounded-md transition-colors whitespace-nowrap"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Preencher Modelo Padrão
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir / PDF
            </button>
          </div>
        </div>
      </div>

      {/* SAVED POPS LIBRARY CARD (Hidden in Print) */}
      {savedPops.length > 0 && (
        <div className="no-print bg-white border border-slate-200 rounded-lg p-5 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              POPs Salvos ({savedPops.length})
            </span>
            <span className="text-xs text-slate-500">
              Clique em um POP para abrir ou editar suas respostas
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {savedPops.map((item) => {
              const isSelected = item.id === activeSavedPopId;
              return (
                <div
                  key={item.id}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs ${
                    isSelected
                      ? 'bg-[#E0F2FE] border-[#0F4C81] text-[#0F4C81]'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSavedPop(item)}
                    className="inline-flex items-center gap-1.5 font-medium max-w-[260px] truncate"
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span className="font-mono font-semibold shrink-0">{item.codigo}</span>
                    <span className="truncate">{item.nomeAtividade || 'Sem título'}</span>
                  </button>

                  {confirmDeleteId !== item.id ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="p-0.5 text-slate-400 hover:text-red-700 rounded"
                      aria-label={`Excluir ${item.codigo}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-1 pl-1.5 border-l border-slate-300">
                      <button
                        type="button"
                        onClick={async () => {
                          setConfirmDeleteId(null);
                          await onDeleteSavedPop(item.id);
                        }}
                        className="px-1.5 py-0.5 text-[11px] font-semibold text-white bg-red-700 rounded"
                      >
                        Excluir
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-[11px] text-slate-600 hover:text-slate-900"
                      >
                        Não
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* GOOGLE FORMS-STYLE QUESTION CARDS (Hidden in Print) */}
      {viewMode === 'form' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void onSavePop();
          }}
          className="no-print space-y-4"
        >
          {/* Card 0: Identificação do Documento */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4 shadow-xs transition-colors focus-within:border-[#0F4C81] focus-within:ring-2 focus-within:ring-[#0F4C81]/10">
            <div className="space-y-0.5">
              <h3 className="text-sm font-bold text-slate-900">Identificação do Documento</h3>
              <p className="text-xs text-slate-500">
                Dados de controle que aparecem no cabeçalho oficial do POP.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="pop-codigo" className="block text-xs font-semibold text-slate-700">
                  Código do POP
                </label>
                <input
                  id="pop-codigo"
                  type="text"
                  maxLength={POP_FIELD_LIMITS.codigo.max}
                  value={popFields.codigo}
                  onChange={(e) => onChangeField('codigo', e.target.value)}
                  placeholder="Ex: POP-REG-001"
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50/60 border-0 border-b-2 border-slate-200 focus:border-[#0F4C81] focus:bg-white rounded-t focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pop-versao" className="block text-xs font-semibold text-slate-700">
                  Versão
                </label>
                <input
                  id="pop-versao"
                  type="text"
                  maxLength={POP_FIELD_LIMITS.versao.max}
                  value={popFields.versao}
                  onChange={(e) => onChangeField('versao', e.target.value)}
                  placeholder="Ex: 1.0"
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50/60 border-0 border-b-2 border-slate-200 focus:border-[#0F4C81] focus:bg-white rounded-t focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pop-setor" className="block text-xs font-semibold text-slate-700">
                  Área / Setor
                </label>
                <input
                  id="pop-setor"
                  type="text"
                  maxLength={POP_FIELD_LIMITS.setor.max}
                  value={popFields.setor}
                  onChange={(e) => onChangeField('setor', e.target.value)}
                  placeholder="Ex: Pronto-Socorro (PS) / NIR"
                  className="w-full px-3 py-2 text-sm bg-slate-50/60 border-0 border-b-2 border-slate-200 focus:border-[#0F4C81] focus:bg-white rounded-t focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pop-vigencia" className="block text-xs font-semibold text-slate-700">
                  Data / Vigência
                </label>
                <input
                  id="pop-vigencia"
                  type="text"
                  maxLength={POP_FIELD_LIMITS.dataVigencia.max}
                  value={popFields.dataVigencia}
                  onChange={(e) => onChangeField('dataVigencia', e.target.value)}
                  placeholder="Ex: 28/12/2026"
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50/60 border-0 border-b-2 border-slate-200 focus:border-[#0F4C81] focus:bg-white rounded-t focus:outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* 12 Individual Question Cards (Google Forms Style) */}
          {POP_TWELVE_SECTIONS.map((sec) => {
            const val = String(popFields[sec.key] ?? '');
            const isFilled = val.trim().length > 0;
            const isSingleLine = sec.key === 'nomeAtividade';
            const meta = SECTION_DESCRIPTIONS[sec.key];

            return (
              <div
                key={sec.key}
                id={`pop-item-${sec.number}`}
                className="scroll-mt-20 bg-white border border-slate-200 rounded-lg p-6 space-y-3 shadow-xs transition-colors focus-within:border-[#0F4C81] focus-within:ring-2 focus-within:ring-[#0F4C81]/10"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor={`input-pop-${sec.key}`}
                      className="block text-base font-semibold text-slate-900 leading-snug"
                    >
                      <span className="font-mono text-[#0F4C81] mr-1.5 tabular-nums">
                        {sec.number}.
                      </span>
                      {sec.label}
                      {sec.key === 'nomeAtividade' && (
                        <span className="text-red-600 ml-1" aria-hidden="true">
                          *
                        </span>
                      )}
                    </label>
                    {meta?.helper && (
                      <p className="text-xs text-slate-500 leading-relaxed">{meta.helper}</p>
                    )}
                  </div>

                  {isFilled && (
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-600 shrink-0 mt-1"
                      aria-label="Preenchido"
                    />
                  )}
                </div>

                {isSingleLine ? (
                  <input
                    id={`input-pop-${sec.key}`}
                    type="text"
                    required
                    maxLength={sec.maxLength}
                    value={val}
                    onChange={(e) => onChangeField(sec.key, e.target.value)}
                    placeholder={meta?.placeholder}
                    className="w-full px-3 py-2.5 text-sm text-slate-900 bg-slate-50/60 border-0 border-b-2 border-slate-200 focus:border-[#0F4C81] focus:bg-white rounded-t focus:outline-none transition-colors placeholder:text-slate-400"
                  />
                ) : (
                  <textarea
                    id={`input-pop-${sec.key}`}
                    rows={sec.rows}
                    maxLength={sec.maxLength}
                    value={val}
                    onChange={(e) => onChangeField(sec.key, e.target.value)}
                    placeholder={meta?.placeholder}
                    className="w-full px-3 py-2.5 text-sm leading-relaxed text-slate-900 bg-slate-50/60 border-0 border-b-2 border-slate-200 focus:border-[#0F4C81] focus:bg-white rounded-t focus:outline-none transition-colors placeholder:text-slate-400 resize-y"
                  />
                )}

                <div className="flex items-center justify-end">
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {val.length}/{sec.maxLength}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Classic Forms Bottom Submit & Clear Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3B64] rounded-md shadow-xs transition-colors disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {isSaving ? 'Salvando...' : activeSavedPopId ? 'Atualizar POP' : 'Salvar POP'}
              </button>

              <button
                type="button"
                onClick={() => setViewMode('preview')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                Visualizar Documento
              </button>

              <button
                type="button"
                onClick={onOpenWizard}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#0F4C81] bg-white border border-[#0F4C81]/30 hover:bg-[#E0F2FE]/60 rounded-md transition-colors"
              >
                <GitBranch className="w-3.5 h-3.5" />
                Ir para Triagem
              </button>
            </div>

            <button
              type="button"
              onClick={onNewBlankPop}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F4C81] hover:bg-slate-200/70 rounded-md transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Limpar formulário
            </button>
          </div>
        </form>
      )}

      {/* OFFICIAL READ-ONLY DOCUMENT PREVIEW & PRINT SHEET (No Flowchart Image) */}
      <div
        className={
          viewMode === 'preview'
            ? 'print-sheet bg-white border border-slate-200 rounded-lg p-6 md:p-8 space-y-5 shadow-xs'
            : 'hidden print-only print-sheet bg-white space-y-5'
        }
      >
        {/* Institutional Header Table */}
        <div className="border-2 border-slate-900 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <tbody>
              <tr>
                <th className="border border-slate-900 bg-slate-50 px-3 py-2 text-left text-xs font-bold text-slate-700 w-[22%]">
                  TIPO DE DOCUMENTO
                </th>
                <td className="border border-slate-900 px-3 py-2 font-bold text-slate-900 w-[48%]">
                  PROCEDIMENTO OPERACIONAL PADRÃO (POP) —{' '}
                  <span className="font-mono">{popFields.codigo || 'POP-001'}</span>
                </td>
                <th className="border border-slate-900 bg-slate-50 px-3 py-2 text-left text-xs font-bold text-slate-700 w-[15%]">
                  VERSÃO
                </th>
                <td className="border border-slate-900 px-3 py-2 font-mono font-semibold text-slate-900 tabular-nums w-[15%]">
                  {popFields.versao || '1.0'}
                </td>
              </tr>
              <tr>
                <th className="border border-slate-900 bg-slate-50 px-3 py-2 text-left text-xs font-bold text-slate-700">
                  ÁREA / SETOR
                </th>
                <td className="border border-slate-900 px-3 py-2 text-slate-800">
                  {popFields.setor || 'Não informado'}
                </td>
                <th className="border border-slate-900 bg-slate-50 px-3 py-2 text-left text-xs font-bold text-slate-700">
                  VIGÊNCIA
                </th>
                <td className="border border-slate-900 px-3 py-2 font-mono text-xs text-slate-800 tabular-nums">
                  {popFields.dataVigencia || '-'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* All 12 Mandatory POP Sections */}
        <div className="space-y-3">
          {POP_TWELVE_SECTIONS.map((sec) => {
            const val = String(popFields[sec.key] ?? '').trim();
            return (
              <section
                key={sec.key}
                className="print-break-avoid border border-slate-200 rounded-md p-4 bg-white space-y-1.5"
              >
                <h3 className="text-sm font-bold text-[#0F4C81] tracking-tight">
                  <span className="font-mono tabular-nums mr-1.5">{sec.number}.</span>
                  {sec.label}
                </h3>
                <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                  {val || 'Não preenchido.'}
                </div>
              </section>
            );
          })}
        </div>

        {/* Print-Only Signatures */}
        <footer className="hidden print-only pt-6 mt-6 border-t border-slate-400">
          <div className="grid grid-cols-3 gap-6 text-xs text-slate-700">
            <div className="space-y-8">
              <div className="font-semibold text-slate-900">Elaborado por</div>
              <div className="border-t border-slate-400 pt-1">Nome / Cargo / Data</div>
            </div>
            <div className="space-y-8">
              <div className="font-semibold text-slate-900">Revisado por (NIR / Qualidade)</div>
              <div className="border-t border-slate-400 pt-1">Nome / Cargo / Data</div>
            </div>
            <div className="space-y-8">
              <div className="font-semibold text-slate-900">Aprovado por (Direção Técnica)</div>
              <div className="border-t border-slate-400 pt-1">Nome / CRM / Data</div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
