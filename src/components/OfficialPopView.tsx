import React, { useState } from 'react';
import { Check, Edit3, Maximize2, Printer, RotateCcw, X } from 'lucide-react';
import { FLOWCHART_IMAGE_PATH } from '../data/defaultPop';
import { POP_TWELVE_SECTIONS, type PopContentFields } from '../types/pop';

interface OfficialPopViewProps {
  popFields: PopContentFields;
  onChangeField: (key: keyof PopContentFields, value: string) => void;
  onFinishEdit: () => Promise<void>;
  onResetDefault: () => Promise<void>;
  isSaving: boolean;
}

export function OfficialPopView({
  popFields,
  onChangeField,
  onFinishEdit,
  onResetDefault,
  isSaving,
}: OfficialPopViewProps) {
  const [editMode, setEditMode] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [flowchartZoomOpen, setFlowchartZoomOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleToggleEdit = async () => {
    if (editMode) {
      await onFinishEdit();
      setEditMode(false);
      setConfirmReset(false);
    } else {
      setEditMode(true);
    }
  };

  return (
    <div className="print-sheet bg-white border border-slate-200 rounded-lg p-5 md:p-7 space-y-5">
      {/* Header Toolbar (Hidden in Print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-[#0F4C81]">
            Documento POP Oficial — 12 Itens Padronizados
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Edite diretamente qualquer um dos 12 campos ou imprima o documento formatado em PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isSaving}
            onClick={handleToggleEdit}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap ${
              editMode
                ? 'bg-emerald-700 text-white border-emerald-700 hover:bg-emerald-800'
                : 'bg-white text-slate-700 border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81]'
            }`}
          >
            {editMode ? (
              <>
                <Check className="w-3.5 h-3.5" />
                {isSaving ? 'Salvando...' : 'Concluir Edição'}
              </>
            ) : (
              <>
                <Edit3 className="w-3.5 h-3.5" />
                Editar Campos do POP
              </>
            )}
          </button>

          {editMode &&
            (!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-amber-600 hover:text-amber-800 rounded-md transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restaurar Padrão Original
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-amber-50 border border-amber-200 rounded-md text-xs">
                <span className="font-medium text-amber-950 whitespace-nowrap">
                  Restaurar os 12 campos?
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    setConfirmReset(false);
                    await onResetDefault();
                  }}
                  className="px-2 py-0.5 font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded"
                >
                  Sim
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-0.5 font-medium text-slate-700 hover:text-slate-900"
                >
                  Não
                </button>
              </div>
            ))}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3B64] rounded-md transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir / Salvar PDF
          </button>
        </div>
      </div>

      {/* Institutional Header Table */}
      <div className="border-2 border-slate-900 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <tbody>
            <tr>
              <th className="border border-slate-900 bg-slate-50 px-3 py-2 text-left text-xs font-bold text-slate-700 w-[24%]">
                TIPO DE DOCUMENTO
              </th>
              <td className="border border-slate-900 px-3 py-2 font-bold text-slate-900 w-[46%]">
                PROCEDIMENTO OPERACIONAL PADRÃO (POP)
              </td>
              <th className="border border-slate-900 bg-slate-50 px-3 py-2 text-left text-xs font-bold text-slate-700 w-[15%]">
                VERSÃO
              </th>
              <td className="border border-slate-900 px-3 py-2 font-mono font-semibold text-slate-900 tabular-nums w-[15%]">
                {popFields.versao}
              </td>
            </tr>
            <tr>
              <th className="border border-slate-900 bg-slate-50 px-3 py-2 text-left text-xs font-bold text-slate-700">
                ÁREA / SETOR
              </th>
              <td className="border border-slate-900 px-3 py-2 text-slate-800">
                {popFields.setor}
              </td>
              <th className="border border-slate-900 bg-slate-50 px-3 py-2 text-left text-xs font-bold text-slate-700">
                BASE
              </th>
              <td className="border border-slate-900 px-3 py-2 text-slate-800">
                Fluxograma Institucional
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* All 12 Mandatory POP Sections */}
      <div className="space-y-3">
        {POP_TWELVE_SECTIONS.map((sec) => {
          const val = String(popFields[sec.key] ?? '');
          return (
            <section
              key={sec.key}
              className="print-break-avoid border border-slate-200 rounded-md p-4 bg-white space-y-2"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0F4C81] tracking-tight">
                  <span className="font-mono tabular-nums mr-1.5">{sec.number}.</span>
                  {sec.label}
                </h3>
                {editMode && (
                  <span className="no-print text-[11px] font-mono text-slate-400 tabular-nums">
                    {val.length}/{sec.maxLength}
                  </span>
                )}
              </div>

              {editMode ? (
                <textarea
                  rows={sec.rows}
                  maxLength={sec.maxLength}
                  value={val}
                  onChange={(e) => onChangeField(sec.key, e.target.value)}
                  className="w-full px-3 py-2 text-sm leading-relaxed text-slate-800 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 focus:border-[#0F4C81]"
                />
              ) : (
                <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                  {val}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Attached Reference Flowchart */}
      {!imageError && (
        <section className="print-break-avoid border border-slate-200 rounded-md p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0F4C81]">
                Anexo — Fluxograma Institucional de Referência (Bizagi Modeler)
              </h3>
              <p className="text-xs text-slate-500">
                Clique na imagem para ampliar o diagrama original de solicitação de internação.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFlowchartZoomOpen(true)}
              className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Ampliar Fluxograma
            </button>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded p-3 flex justify-center">
            <img
              src={FLOWCHART_IMAGE_PATH}
              alt="Fluxograma Bizagi de Solicitação de Internação Psiquiátrica"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              onClick={() => setFlowchartZoomOpen(true)}
              className="max-h-[580px] w-auto object-contain cursor-zoom-in"
            />
          </div>
        </section>
      )}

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

      {/* Lightbox Modal */}
      {flowchartZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fluxograma ampliado"
          className="no-print fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4 md:p-8"
          onClick={() => setFlowchartZoomOpen(false)}
        >
          <div
            className="bg-white rounded-lg max-w-4xl max-h-[92vh] w-full flex flex-col overflow-hidden border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">
                Fluxograma Institucional — Solicitação de Internação Psiquiátrica
              </h3>
              <button
                type="button"
                onClick={() => setFlowchartZoomOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded"
                aria-label="Fechar ampliação"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-auto p-4 bg-slate-50 flex justify-center">
              <img
                src={FLOWCHART_IMAGE_PATH}
                alt="Fluxograma ampliado"
                referrerPolicy="no-referrer"
                className="max-w-full h-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
