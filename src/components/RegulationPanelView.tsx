import React, { useMemo, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import {
  CASE_STATUS_OPTIONS,
  type CaseStatus,
  type RegulationCase,
} from '../types/pop';

interface RegulationPanelViewProps {
  cases: RegulationCase[];
  loading: boolean;
  onUpdateStatus: (caseId: string, newStatus: CaseStatus) => Promise<void>;
  onDeleteCase: (caseId: string) => Promise<void>;
  onClearAll: () => Promise<void>;
  onGoToWizard: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'error') => void;
}

export function RegulationPanelView({
  cases,
  loading,
  onUpdateStatus,
  onDeleteCase,
  onClearAll,
  onGoToWizard,
  onNotify,
}: RegulationPanelViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredCases = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cases.filter((c) => {
      const matchesSearch =
        !q ||
        c.patient.toLowerCase().includes(q) ||
        c.doctor.toLowerCase().includes(q) ||
        c.protocol.toLowerCase().includes(q) ||
        c.flowType.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [cases, search, statusFilter]);

  const getStatusTextColor = (status: CaseStatus) => {
    if (status.includes('Risco')) return 'text-red-700';
    if (status.includes('Finalizado') || status.includes('PS Comunicado')) {
      return 'text-emerald-700';
    }
    if (status.includes('Aguardando')) return 'text-amber-700';
    return 'text-[#0F4C81]';
  };

  const handleExportCSV = () => {
    if (!cases.length) {
      onNotify('Não há registros para exportar.', 'error');
      return;
    }
    const headers = [
      'Data/Hora',
      'Paciente',
      'Medico',
      'Origem',
      'Fluxo/Convenio',
      'Protocolo',
      'Status',
    ];
    const rows = cases.map((c) =>
      [c.createdAtLabel, c.patient, c.doctor, c.sector, c.flowType, c.protocol, c.status]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(';')
    );
    const csv = '\uFEFF' + [headers.join(';'), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `regulacao-psiquiatrica-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Arquivo CSV exportado com sucesso.');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 md:p-6 space-y-5">
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-[#0F4C81]">
            Painel de Acompanhamento de Solicitações
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {cases.length} {cases.length === 1 ? 'registro salvo' : 'registros salvos'} · Atualize
            o status diretamente na tabela ou exporte para CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#0F4C81] hover:text-[#0F4C81] rounded-md transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar CSV
          </button>

          {cases.length > 0 &&
            (!confirmClearAll ? (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-white border border-red-300 hover:bg-red-50 rounded-md transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Limpar Registros
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-red-50 border border-red-200 rounded-md text-xs">
                <span className="font-medium text-red-900 whitespace-nowrap">
                  Apagar todos?
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    setConfirmClearAll(false);
                    await onClearAll();
                  }}
                  className="px-2 py-0.5 font-semibold text-white bg-red-700 hover:bg-red-800 rounded"
                >
                  Sim
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="px-2 py-0.5 font-medium text-slate-700 hover:text-slate-900"
                >
                  Cancelar
                </button>
              </div>
            ))}
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="filter-search" className="block text-xs font-semibold text-slate-600">
            Buscar por paciente, médico ou protocolo
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="filter-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Digite para filtrar..."
              className="w-full pl-8 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 focus:border-[#0F4C81]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="filter-status" className="block text-xs font-semibold text-slate-600">
            Filtrar por status
          </label>
          <select
            id="filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 focus:border-[#0F4C81]"
          >
            <option value="">Todos os status</option>
            {CASE_STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="border border-slate-200 rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600">
                <th className="px-4 py-3 whitespace-nowrap">Data/Hora</th>
                <th className="px-4 py-3 whitespace-nowrap">Paciente / Atendimento</th>
                <th className="px-4 py-3 whitespace-nowrap">Fluxo / Convênio</th>
                <th className="px-4 py-3 whitespace-nowrap">Protocolo</th>
                <th className="px-4 py-3 whitespace-nowrap">Status</th>
                <th className="px-4 py-3 whitespace-nowrap text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                [1, 2, 3].map((row) => (
                  <tr key={row}>
                    <td colSpan={6} className="px-4 py-4">
                      <div className="h-5 bg-slate-100 rounded w-full" />
                    </td>
                  </tr>
                ))
              ) : filteredCases.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center space-y-3">
                    <p className="text-sm text-slate-500">
                      Nenhum registro encontrado. Utilize a aba &ldquo;1. Assistente de Fluxo&rdquo;
                      para registrar uma solicitação.
                    </p>
                    <button
                      type="button"
                      onClick={onGoToWizard}
                      className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3B64] rounded-md transition-colors"
                    >
                      Ir para o Assistente de Fluxo
                    </button>
                  </td>
                </tr>
              ) : (
                filteredCases.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 align-top">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                      {c.createdAtLabel}
                    </td>
                    <td className="px-4 py-3 min-w-[200px]">
                      <div className="font-semibold text-slate-900">{c.patient}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Médico: {c.doctor} · Origem: {c.sector}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-800 text-xs font-medium min-w-[170px]">
                      {c.flowType}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-800 whitespace-nowrap tabular-nums">
                      {c.protocol}
                    </td>
                    <td className="px-4 py-3 min-w-[210px] space-y-1.5">
                      <div className={`text-xs font-bold ${getStatusTextColor(c.status)}`}>
                        {c.status}
                      </div>
                      <select
                        value={c.status}
                        disabled={busyId === c.id}
                        aria-label={`Alterar status de ${c.patient}`}
                        onChange={async (e) => {
                          setBusyId(c.id);
                          try {
                            await onUpdateStatus(c.id, e.target.value as CaseStatus);
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="w-full px-2 py-1 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-[#0F4C81]"
                      >
                        {CASE_STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {confirmDeleteId !== c.id ? (
                        <button
                          type="button"
                          disabled={busyId === c.id}
                          onClick={() => setConfirmDeleteId(c.id)}
                          className="px-2.5 py-1 text-xs font-semibold text-red-700 bg-white border border-slate-300 hover:border-red-300 hover:bg-red-50 rounded transition-colors"
                        >
                          Excluir
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === c.id}
                            onClick={async () => {
                              setBusyId(c.id);
                              try {
                                await onDeleteCase(c.id);
                              } finally {
                                setBusyId(null);
                                setConfirmDeleteId(null);
                              }
                            }}
                            className="px-2 py-1 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 text-xs text-slate-600 hover:text-slate-900"
                          >
                            Não
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
