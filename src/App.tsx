import React, { useState } from 'react';
import {
  Check,
  Copy,
  FileDown,
  PenLine,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DEFAULT_POP_FIELDS } from './data/defaultPop';
import {
  POP_FIELD_LIMITS,
  POP_TWELVE_SECTIONS,
  type PopContentFields,
} from './types/pop';

const STORAGE_POP_DOC_KEY = 'pop_psiq_documento_oficial_v2';

function loadDocument(): PopContentFields {
  try {
    const raw = localStorage.getItem(STORAGE_POP_DOC_KEY);
    if (!raw) return DEFAULT_POP_FIELDS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_POP_FIELDS, ...parsed };
  } catch {
    return DEFAULT_POP_FIELDS;
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildPlainTextDocument(doc: PopContentFields): string {
  const header = [
    'PROCEDIMENTO OPERACIONAL PADRÃO (POP)',
    `Código: ${doc.codigo} | Versão: ${doc.versao} | Vigência: ${doc.dataVigencia}`,
    `Área / Setor: ${doc.setor}`,
    '='.repeat(72),
    '',
  ].join('\n');

  const sections = POP_TWELVE_SECTIONS.map((sec) => {
    const content = String(doc[sec.key] ?? '').trim();
    return `${sec.number}. ${sec.label.toUpperCase()}\n${content}\n`;
  }).join('\n');

  return `${header}${sections}`;
}

function buildWordHtmlDocument(doc: PopContentFields): string {
  const sectionsHtml = POP_TWELVE_SECTIONS.map((sec) => {
    const raw = String(doc[sec.key] ?? '').trim();
    const formatted = escapeHtml(raw).replace(/\n/g, '<br/>');
    return `
      <tr>
        <td colspan="4" style="background:#EEF4FA;color:#0F4C81;font-weight:bold;padding:8px 10px;border:1px solid #334155;font-size:10.5pt;">
          ${sec.number}. ${escapeHtml(sec.label)}
        </td>
      </tr>
      <tr>
        <td colspan="4" style="padding:10px 12px;border:1px solid #334155;font-size:10pt;line-height:1.5;color:#0F172A;">
          ${formatted}
        </td>
      </tr>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(doc.codigo)} - ${escapeHtml(doc.nomeAtividade)}</title>
  <style>
    @page { size: A4 portrait; margin: 1.5cm; }
    body { font-family: Arial, Calibri, sans-serif; color: #0F172A; margin: 0; }
    table { width: 100%; border-collapse: collapse; }
  </style>
</head>
<body>
  <table>
    <tr>
      <td colspan="3" style="background:#0F4C81;color:#FFFFFF;font-weight:bold;font-size:13pt;padding:12px;border:1px solid #0F4C81;">
        PROCEDIMENTO OPERACIONAL PADRÃO (POP)
      </td>
      <td style="background:#0F4C81;color:#FFFFFF;font-weight:bold;font-size:10pt;padding:12px;border:1px solid #0F4C81;text-align:right;">
        ${escapeHtml(doc.codigo)}
      </td>
    </tr>
    <tr>
      <td style="background:#F8FAFC;font-weight:bold;font-size:9pt;padding:7px 10px;border:1px solid #334155;width:18%;">ÁREA / SETOR</td>
      <td style="font-size:9.5pt;padding:7px 10px;border:1px solid #334155;width:46%;">${escapeHtml(doc.setor)}</td>
      <td style="background:#F8FAFC;font-weight:bold;font-size:9pt;padding:7px 10px;border:1px solid #334155;width:16%;">VERSÃO / DATA</td>
      <td style="font-size:9.5pt;padding:7px 10px;border:1px solid #334155;width:20%;">v${escapeHtml(doc.versao)} — ${escapeHtml(doc.dataVigencia)}</td>
    </tr>
    ${sectionsHtml}
  </table>
  <br/><br/>
  <table>
    <tr>
      <td style="width:33%;border:1px solid #334155;padding:10px;font-size:9pt;vertical-align:top;">
        <strong>Elaborado por:</strong><br/><br/><br/>Nome / Cargo / Data
      </td>
      <td style="width:33%;border:1px solid #334155;padding:10px;font-size:9pt;vertical-align:top;">
        <strong>Revisado por (NIR / Qualidade):</strong><br/><br/><br/>Nome / Cargo / Data
      </td>
      <td style="width:34%;border:1px solid #334155;padding:10px;font-size:9pt;vertical-align:top;">
        <strong>Aprovado por (Direção Técnica):</strong><br/><br/><br/>Nome / CRM / Data
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function PopDocumentApp() {
  const [doc, setDoc] = useState<PopContentFields>(() => loadDocument());
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const updateField = (key: keyof PopContentFields, value: string) => {
    const next = { ...doc, [key]: value };
    setDoc(next);
    try {
      localStorage.setItem(STORAGE_POP_DOC_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  };

  const handleResetOriginal = () => {
    setDoc(DEFAULT_POP_FIELDS);
    try {
      localStorage.setItem(STORAGE_POP_DOC_KEY, JSON.stringify(DEFAULT_POP_FIELDS));
    } catch {
      // Ignore quota errors
    }
    showToast('Documento restaurado para o texto original.');
  };

  const handleCopyText = () => {
    const text = buildPlainTextDocument(doc);
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          setCopied(true);
          showToast('POP copiado para a área de transferência.');
          setTimeout(() => setCopied(false), 1800);
        })
        .catch(() => showToast('Não foi possível copiar automaticamente.'));
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      showToast('POP copiado para a área de transferência.');
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownloadWord = () => {
    const html = buildWordHtmlDocument(doc);
    const blob = new Blob(['\uFEFF' + html], {
      type: 'application/msword;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeCode = (doc.codigo || 'POP-REG-001').replace(/[^a-zA-Z0-9_-]/g, '_');
    link.href = url;
    link.download = `${safeCode}_Internacao_Psiquiatrica.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Arquivo Word (.doc) baixado.');
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A] flex flex-col">
      {/* Minimal Document Action Bar (Hidden on Print) */}
      <header className="no-print sticky top-0 z-20 bg-white border-b border-slate-200">
        <div className="max-w-[900px] mx-auto px-4 md:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-mono text-xs font-bold text-[#0F4C81] shrink-0">
              {doc.codigo}
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-sm font-semibold text-slate-800 truncate">
              Procedimento Operacional Padrão (POP)
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsEditing((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap ${
                isEditing
                  ? 'bg-emerald-700 text-white border-emerald-700 hover:bg-emerald-800'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81]'
              }`}
            >
              {isEditing ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Concluir Edição
                </>
              ) : (
                <>
                  <PenLine className="w-3.5 h-3.5" />
                  Editar
                </>
              )}
            </button>

            {isEditing && (
              <button
                type="button"
                onClick={handleResetOriginal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-300 hover:border-slate-500 rounded-md transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restaurar
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyText}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>

            <button
              type="button"
              onClick={handleDownloadWord}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5" />
              Word (.doc)
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3B64] rounded-md transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir / PDF
            </button>
          </div>
        </div>
      </header>

      {/* Centered Official A4 Document Sheet */}
      <main className="flex-1 w-full max-w-[900px] mx-auto px-4 md:px-6 py-6 md:py-8">
        <article className="print-sheet bg-white border border-slate-300 shadow-xs rounded-sm p-6 md:p-10 space-y-6">
          {/* Official Institutional POP Header Table */}
          <header className="border-2 border-slate-900 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <tbody>
                <tr>
                  <td
                    colSpan={3}
                    className="bg-[#0F4C81] text-white px-4 py-3 border border-slate-900"
                  >
                    <div className="text-[11px] font-semibold tracking-wider uppercase text-sky-100">
                      Documento Institucional Padrão
                    </div>
                    <h1 className="text-base md:text-lg font-bold tracking-tight">
                      PROCEDIMENTO OPERACIONAL PADRÃO (POP)
                    </h1>
                  </td>
                  <td className="bg-[#0F4C81] text-white px-4 py-3 border border-slate-900 text-right align-middle w-[24%]">
                    <div className="text-[11px] uppercase tracking-wider text-sky-100">
                      Código
                    </div>
                    {isEditing ? (
                      <input
                        type="text"
                        maxLength={POP_FIELD_LIMITS.codigo.max}
                        value={doc.codigo}
                        onChange={(e) => updateField('codigo', e.target.value)}
                        className="mt-0.5 w-full text-right font-mono text-sm font-bold text-slate-900 bg-white px-2 py-0.5 rounded"
                      />
                    ) : (
                      <div className="font-mono text-sm font-bold tabular-nums">{doc.codigo}</div>
                    )}
                  </td>
                </tr>
                <tr>
                  <th className="border border-slate-900 bg-slate-100 px-3 py-2 text-left text-xs font-bold text-slate-700 w-[18%]">
                    ÁREA / SETOR
                  </th>
                  <td className="border border-slate-900 px-3 py-2 text-xs md:text-sm text-slate-900 w-[44%]">
                    {isEditing ? (
                      <input
                        type="text"
                        maxLength={POP_FIELD_LIMITS.setor.max}
                        value={doc.setor}
                        onChange={(e) => updateField('setor', e.target.value)}
                        className="w-full px-2 py-1 text-xs md:text-sm border border-slate-300 rounded focus:outline-none focus:border-[#0F4C81]"
                      />
                    ) : (
                      doc.setor
                    )}
                  </td>
                  <th className="border border-slate-900 bg-slate-100 px-3 py-2 text-left text-xs font-bold text-slate-700 w-[14%]">
                    VERSÃO
                  </th>
                  <td className="border border-slate-900 px-3 py-2 font-mono text-xs md:text-sm text-slate-900 tabular-nums w-[24%]">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          maxLength={POP_FIELD_LIMITS.versao.max}
                          value={doc.versao}
                          onChange={(e) => updateField('versao', e.target.value)}
                          className="w-16 px-2 py-1 text-xs font-mono border border-slate-300 rounded focus:outline-none focus:border-[#0F4C81]"
                        />
                        <input
                          type="text"
                          maxLength={POP_FIELD_LIMITS.dataVigencia.max}
                          value={doc.dataVigencia}
                          onChange={(e) => updateField('dataVigencia', e.target.value)}
                          className="w-full px-2 py-1 text-xs font-mono border border-slate-300 rounded focus:outline-none focus:border-[#0F4C81]"
                        />
                      </div>
                    ) : (
                      `v${doc.versao} · ${doc.dataVigencia}`
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </header>

          {/* All 12 Mandatory POP Sections */}
          <div className="border border-slate-900 divide-y divide-slate-900">
            {POP_TWELVE_SECTIONS.map((sec) => {
              const value = String(doc[sec.key] ?? '');
              return (
                <section key={sec.key} className="print-break-avoid">
                  <div className="bg-[#EEF4FA] px-4 py-2 border-b border-slate-300">
                    <h2 className="text-xs md:text-sm font-bold text-[#0F4C81] uppercase tracking-wide">
                      <span className="font-mono tabular-nums mr-1.5">{sec.number}.</span>
                      {sec.label}
                    </h2>
                  </div>

                  <div className="px-4 py-3.5 bg-white">
                    {isEditing ? (
                      sec.key === 'nomeAtividade' ? (
                        <input
                          type="text"
                          maxLength={sec.maxLength}
                          value={value}
                          onChange={(e) => updateField(sec.key, e.target.value)}
                          className="w-full px-3 py-2 text-sm text-slate-900 border border-slate-300 rounded focus:outline-none focus:border-[#0F4C81]"
                        />
                      ) : (
                        <textarea
                          rows={sec.rows}
                          maxLength={sec.maxLength}
                          value={value}
                          onChange={(e) => updateField(sec.key, e.target.value)}
                          className="w-full px-3 py-2 text-sm leading-relaxed text-slate-900 border border-slate-300 rounded focus:outline-none focus:border-[#0F4C81]"
                        />
                      )
                    ) : (
                      <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                        {value.trim() || 'Não informado.'}
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Institutional Approval & Signatures Table */}
          <footer className="print-break-avoid pt-2">
            <table className="w-full border-collapse border border-slate-900 text-xs text-slate-700">
              <tbody>
                <tr>
                  <td className="border border-slate-900 p-3 align-top w-1/3">
                    <div className="font-bold text-slate-900">Elaborado por</div>
                    <div className="mt-8 pt-1 border-t border-slate-400 text-[11px] text-slate-500">
                      Nome / Cargo / Data
                    </div>
                  </td>
                  <td className="border border-slate-900 p-3 align-top w-1/3">
                    <div className="font-bold text-slate-900">Revisado por (NIR / Qualidade)</div>
                    <div className="mt-8 pt-1 border-t border-slate-400 text-[11px] text-slate-500">
                      Nome / Cargo / Data
                    </div>
                  </td>
                  <td className="border border-slate-900 p-3 align-top w-1/3">
                    <div className="font-bold text-slate-900">Aprovado por (Direção Técnica)</div>
                    <div className="mt-8 pt-1 border-t border-slate-400 text-[11px] text-slate-500">
                      Nome / CRM / Data
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </footer>
        </article>
      </main>

      {/* Mobile Export Bar (Hidden on Desktop & Print) */}
      <div className="no-print sm:hidden sticky bottom-0 bg-white border-t border-slate-200 px-4 py-2.5 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={handleCopyText}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md"
        >
          <Copy className="w-3.5 h-3.5" />
          Copiar Texto
        </button>
        <button
          type="button"
          onClick={handleDownloadWord}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md"
        >
          <FileDown className="w-3.5 h-3.5" />
          Baixar Word (.doc)
        </button>
      </div>

      {/* Subtle Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-md text-xs font-semibold text-white bg-slate-900 shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PopDocumentApp />
    </ErrorBoundary>
  );
}
