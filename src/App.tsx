import React, { useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { Cloud, LogOut } from 'lucide-react';
import { ContactsTemplatesView } from './components/ContactsTemplatesView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FlowWizardView } from './components/FlowWizardView';
import { OfficialPopView } from './components/OfficialPopView';
import { RegulationPanelView } from './components/RegulationPanelView';
import { DEFAULT_POP_FIELDS } from './data/defaultPop';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import {
  clearCloudCases,
  createCloudCase,
  deleteCloudCase,
  deleteCloudPopDocument,
  mapTimestampToDate,
  saveCloudPopDocument,
  updateCloudCaseStatus,
} from './services/popService';
import type {
  CaseStatus,
  NewRegulationCaseInput,
  PopContentFields,
  PopDocument,
  RegulationCase,
} from './types/pop';

type ActiveTab = 'pop' | 'wizard' | 'painel' | 'contatos';

const STORAGE_CASES_KEY = 'pop_psiq_cases_v2';
const STORAGE_POP_DRAFT_KEY = 'pop_psiq_form_draft_v3';
const STORAGE_SAVED_POPS_KEY = 'pop_psiq_saved_pops_v1';

function createBlankPopFields(): PopContentFields {
  const today = new Date();
  const dateLabel = `${String(today.getDate()).padStart(2, '0')}/${String(
    today.getMonth() + 1
  ).padStart(2, '0')}/${today.getFullYear()}`;
  return {
    codigo: 'POP-001',
    versao: '1.0',
    status: 'vigente',
    setor: 'Pronto-Socorro (PS) / Núcleo Interno de Regulação (NIR)',
    dataVigencia: dateLabel,
    incluirFluxogramaAnexo: false,
    nomeAtividade: '',
    finalidade: '',
    executante: '',
    indicacao: '',
    quando: '',
    onde: '',
    riscos: '',
    material: '',
    procedimento: '',
    observacoes: '',
    resultadosEsperados: '',
    referenciasBibliograficas: '',
  };
}

function loadLocalCases(): RegulationCase[] {
  try {
    const raw = localStorage.getItem(STORAGE_CASES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadLocalPopDraft(): PopContentFields {
  try {
    const raw = localStorage.getItem(STORAGE_POP_DRAFT_KEY);
    if (!raw) return createBlankPopFields();
    const parsed = JSON.parse(raw);
    return { ...createBlankPopFields(), ...parsed };
  } catch {
    return createBlankPopFields();
  }
}

function loadLocalSavedPops(): PopDocument[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_POPS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function PopRegulationSystem() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('pop');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [localCases, setLocalCases] = useState<RegulationCase[]>(() => loadLocalCases());
  const [cloudCases, setCloudCases] = useState<RegulationCase[]>([]);
  const [loadingCloudCases, setLoadingCloudCases] = useState(false);

  const [popFields, setPopFields] = useState<PopContentFields>(() => loadLocalPopDraft());
  const [localSavedPops, setLocalSavedPops] = useState<PopDocument[]>(() => loadLocalSavedPops());
  const [cloudSavedPops, setCloudSavedPops] = useState<PopDocument[]>([]);
  const [activeSavedPopId, setActiveSavedPopId] = useState<string | null>(null);

  const [isBusy, setIsBusy] = useState(false);
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null);

  const showToast = (text: string, tone: 'ok' | 'error' = 'ok') => {
    setToast({ text, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 3000);
  };

  const copyText = (text: string, label = 'Copiado para a área de transferência!') => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(label))
        .catch(() => showToast('Não foi possível copiar automaticamente.', 'error'));
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(label);
    }
  };

  // Auth subscription
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const uid = user?.uid ?? null;

  // Live Firestore sync for regulation cases when signed in
  useEffect(() => {
    if (!authReady || !uid) {
      setCloudCases([]);
      setLoadingCloudCases(false);
      return;
    }

    setLoadingCloudCases(true);
    const casesQuery = query(
      collection(db, 'cases'),
      where('ownerId', '==', uid),
      limit(100)
    );

    const unsubscribe = onSnapshot(
      casesQuery,
      (snapshot) => {
        const list: RegulationCase[] = snapshot.docs.map((snap) => {
          const d = snap.data();
          const dt = mapTimestampToDate(d.createdAt) || new Date();
          return {
            id: snap.id,
            ownerId: String(d.ownerId ?? uid),
            createdAtLabel: dt.toLocaleString('pt-BR'),
            createdAtMs: dt.getTime(),
            patient: String(d.patient ?? ''),
            doctor: String(d.doctor ?? '-'),
            sector: String(d.sector ?? 'PS'),
            flowType: String(d.flowType ?? ''),
            protocol: String(d.protocol ?? '-'),
            status: (d.status as CaseStatus) || 'Aguardando Protocolo',
          };
        });
        list.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setCloudCases(list);
        setLoadingCloudCases(false);
      },
      (error) => {
        setLoadingCloudCases(false);
        handleFirestoreError(error, OperationType.LIST, 'cases');
      }
    );

    return unsubscribe;
  }, [authReady, uid]);

  // Live Firestore sync for saved POPs when signed in
  useEffect(() => {
    if (!authReady || !uid) {
      setCloudSavedPops([]);
      return;
    }

    const popsQuery = query(
      collection(db, 'pops'),
      where('ownerId', '==', uid),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      popsQuery,
      (snapshot) => {
        const docs: PopDocument[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            ownerId: String(data.ownerId ?? uid),
            codigo: String(data.codigo ?? 'POP-001'),
            versao: String(data.versao ?? '1.0'),
            status: (data.status as PopContentFields['status']) || 'vigente',
            setor: String(data.setor ?? ''),
            dataVigencia: String(data.dataVigencia ?? ''),
            nomeAtividade: String(data.nomeAtividade ?? ''),
            finalidade: String(data.finalidade ?? ''),
            executante: String(data.executante ?? ''),
            indicacao: String(data.indicacao ?? ''),
            quando: String(data.quando ?? ''),
            onde: String(data.onde ?? ''),
            riscos: String(data.riscos ?? ''),
            material: String(data.material ?? ''),
            procedimento: String(data.procedimento ?? ''),
            observacoes: String(data.observacoes ?? ''),
            resultadosEsperados: String(data.resultadosEsperados ?? ''),
            referenciasBibliograficas: String(data.referenciasBibliograficas ?? ''),
            incluirFluxogramaAnexo: Boolean(data.incluirFluxogramaAnexo ?? true),
            createdAt: mapTimestampToDate(data.createdAt),
            updatedAt: mapTimestampToDate(data.updatedAt),
          };
        });
        docs.sort((a, b) => {
          const tA = a.updatedAt ? a.updatedAt.getTime() : 0;
          const tB = b.updatedAt ? b.updatedAt.getTime() : 0;
          return tB - tA;
        });
        setCloudSavedPops(docs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'pops');
      }
    );

    return unsubscribe;
  }, [authReady, uid]);

  const activeCases = useMemo(
    () => (user ? cloudCases : localCases),
    [user, cloudCases, localCases]
  );

  const savedPops = useMemo(
    () => (user ? cloudSavedPops : localSavedPops),
    [user, cloudSavedPops, localSavedPops]
  );

  const persistLocalCases = (next: RegulationCase[]) => {
    setLocalCases(next);
    try {
      localStorage.setItem(STORAGE_CASES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const persistLocalSavedPops = (next: PopDocument[]) => {
    setLocalSavedPops(next);
    try {
      localStorage.setItem(STORAGE_SAVED_POPS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const persistPopDraft = (next: PopContentFields) => {
    setPopFields(next);
    try {
      localStorage.setItem(STORAGE_POP_DRAFT_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setActiveSavedPopId(null);
      showToast('Sincronização em nuvem ativada.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (msg.includes('unauthorized-domain')) {
        showToast(
          'Domínio não autorizado no Firebase Auth. O sistema continua funcionando normalmente em modo local.',
          'error'
        );
      } else if (!msg.includes('popup-closed-by-user')) {
        showToast('Não foi possível entrar com o Google.', 'error');
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveSavedPopId(null);
    showToast('Modo local reativado.');
  };

  const handleSaveCase = async (input: NewRegulationCaseInput) => {
    setIsBusy(true);
    try {
      if (user) {
        await createCloudCase(user.uid, input);
      } else {
        const now = new Date();
        const newCase: RegulationCase = {
          id: Date.now().toString(),
          createdAtLabel: now.toLocaleString('pt-BR'),
          createdAtMs: now.getTime(),
          ...input,
        };
        persistLocalCases([newCase, ...localCases]);
      }
      showToast('Solicitação registrada no Painel de Regulação!');
    } finally {
      setIsBusy(false);
    }
  };

  const handleUpdateCaseStatus = async (caseId: string, newStatus: CaseStatus) => {
    if (user) {
      await updateCloudCaseStatus(caseId, newStatus);
    } else {
      persistLocalCases(
        localCases.map((c) => (c.id === caseId ? { ...c, status: newStatus } : c))
      );
    }
    showToast('Status atualizado.');
  };

  const handleDeleteCase = async (caseId: string) => {
    if (user) {
      await deleteCloudCase(caseId);
    } else {
      persistLocalCases(localCases.filter((c) => c.id !== caseId));
    }
    showToast('Registro removido.');
  };

  const handleClearAllCases = async () => {
    if (user) {
      await clearCloudCases(cloudCases.map((c) => c.id));
    } else {
      persistLocalCases([]);
    }
    showToast('Painel limpo.');
  };

  const handlePopFieldChange = (key: keyof PopContentFields, value: string) => {
    persistPopDraft({ ...popFields, [key]: value });
  };

  const handleSavePop = async () => {
    if (!popFields.nomeAtividade.trim()) {
      showToast('Preencha pelo menos o item "1. Nome da atividade" antes de salvar.', 'error');
      return;
    }

    setIsBusy(true);
    try {
      if (user) {
        const savedId = await saveCloudPopDocument(user.uid, activeSavedPopId, popFields);
        setActiveSavedPopId(savedId);
        showToast(`POP "${popFields.codigo}" salvo na nuvem com sucesso!`);
      } else {
        const now = new Date();
        if (activeSavedPopId) {
          const next = localSavedPops.map((item) =>
            item.id === activeSavedPopId
              ? { ...item, ...popFields, updatedAt: now }
              : item
          );
          persistLocalSavedPops(next);
          showToast(`POP "${popFields.codigo}" atualizado com sucesso!`);
        } else {
          const newId = `pop-${Date.now()}`;
          const newDoc: PopDocument = {
            id: newId,
            ownerId: 'local',
            ...popFields,
            createdAt: now,
            updatedAt: now,
          };
          persistLocalSavedPops([newDoc, ...localSavedPops]);
          setActiveSavedPopId(newId);
          showToast(`POP "${popFields.codigo}" salvo na biblioteca!`);
        }
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleNewBlankPop = () => {
    setActiveSavedPopId(null);
    persistPopDraft(createBlankPopFields());
    showToast('Formulário limpo pronto para preencher um novo POP.');
  };

  const handleLoadFlowchartTemplate = () => {
    setActiveSavedPopId(null);
    persistPopDraft(DEFAULT_POP_FIELDS);
    showToast('Modelo padrão de Internação Psiquiátrica preenchido nos 12 itens.');
  };

  const handleSelectSavedPop = (pop: PopDocument) => {
    setActiveSavedPopId(pop.id);
    persistPopDraft({
      codigo: pop.codigo,
      versao: pop.versao,
      status: pop.status,
      setor: pop.setor,
      dataVigencia: pop.dataVigencia,
      nomeAtividade: pop.nomeAtividade,
      finalidade: pop.finalidade,
      executante: pop.executante,
      indicacao: pop.indicacao,
      quando: pop.quando,
      onde: pop.onde,
      riscos: pop.riscos,
      material: pop.material,
      procedimento: pop.procedimento,
      observacoes: pop.observacoes,
      resultadosEsperados: pop.resultadosEsperados,
      referenciasBibliograficas: pop.referenciasBibliograficas,
      incluirFluxogramaAnexo: pop.incluirFluxogramaAnexo,
    });
    showToast(`POP "${pop.codigo}" carregado no formulário.`);
  };

  const handleDeleteSavedPop = async (popId: string) => {
    if (user) {
      await deleteCloudPopDocument(popId);
    } else {
      persistLocalSavedPops(localSavedPops.filter((p) => p.id !== popId));
    }
    if (activeSavedPopId === popId) {
      setActiveSavedPopId(null);
    }
    showToast('POP removido da biblioteca.');
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A] flex flex-col">
      {/* Top Bar */}
      <header className="no-print bg-[#0F4C81] text-white border-b border-[#0C3B64]">
        <div className="max-w-[1180px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-6">
          <span className="text-base md:text-lg font-bold tracking-tight whitespace-nowrap truncate">
            Sistema POP — Regulação e Internação Psiquiátrica
          </span>

          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <div className="flex items-center gap-2.5 text-xs">
                <span className="hidden sm:inline text-sky-100 max-w-[190px] truncate">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0C3B64] hover:bg-slate-900/40 border border-white/20 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sair
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!authReady}
                onClick={handleSignIn}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#0F4C81] bg-white hover:bg-sky-50 rounded-md transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <Cloud className="w-3.5 h-3.5" />
                Sincronizar na Nuvem
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Sub-header Navigation Tabs */}
      <nav
        aria-label="Módulos do sistema POP"
        className="no-print bg-white border-b border-slate-200 sticky top-0 z-20"
      >
        <div className="max-w-[1180px] mx-auto px-4 md:px-6 py-2.5 flex items-center gap-2 overflow-x-auto">
          {(
            [
              { id: 'pop', label: '1. Formulário POP (12 Itens)' },
              { id: 'wizard', label: '2. Assistente de Fluxo (Triagem)' },
              {
                id: 'painel',
                label: `3. Painel de Regulação (${activeCases.length})`,
              },
              { id: 'contatos', label: '4. Contatos e Modelos' },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs md:text-sm font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  isActive
                    ? 'bg-[#0F4C81] text-white border-[#0F4C81]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-[#E0F2FE] hover:border-[#0F4C81] hover:text-[#0F4C81]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-[1180px] mx-auto px-4 md:px-6 py-6">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Pronto-Socorro (PS) · Núcleo Interno de Regulação (NIR) · GS/PROASA &amp; Convênios
            Externos
          </span>
          <span>
            {user
              ? 'Sincronizado com Firebase Firestore'
              : 'Uso local imediato (Offline Ready) · Opcional: sincronize na nuvem acima'}
          </span>
        </div>

        <div className={activeTab === 'pop' ? 'block' : 'hidden print-only'}>
          <OfficialPopView
            popFields={popFields}
            activeSavedPopId={activeSavedPopId}
            savedPops={savedPops}
            onChangeField={handlePopFieldChange}
            onSavePop={handleSavePop}
            onNewBlankPop={handleNewBlankPop}
            onLoadFlowchartTemplate={handleLoadFlowchartTemplate}
            onSelectSavedPop={handleSelectSavedPop}
            onDeleteSavedPop={handleDeleteSavedPop}
            onOpenWizard={() => setActiveTab('wizard')}
            isSaving={isBusy}
          />
        </div>

        <div className={activeTab === 'wizard' ? 'block no-print' : 'hidden'}>
          <FlowWizardView
            popFields={popFields}
            onOpenPop={() => setActiveTab('pop')}
            onSaveCase={handleSaveCase}
            onCopyText={copyText}
            onNotify={showToast}
            isBusy={isBusy}
          />
        </div>

        <div className={activeTab === 'painel' ? 'block no-print' : 'hidden'}>
          <RegulationPanelView
            cases={activeCases}
            loading={Boolean(user) && loadingCloudCases}
            onUpdateStatus={handleUpdateCaseStatus}
            onDeleteCase={handleDeleteCase}
            onClearAll={handleClearAllCases}
            onGoToWizard={() => setActiveTab('wizard')}
            onNotify={showToast}
          />
        </div>

        <div className={activeTab === 'contatos' ? 'block no-print' : 'hidden'}>
          <ContactsTemplatesView onCopyText={copyText} />
        </div>
      </main>

      {/* Floating Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`no-print fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-md text-xs font-semibold text-white shadow-lg ${
            toast.tone === 'error' ? 'bg-red-700' : 'bg-slate-900'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PopRegulationSystem />
    </ErrorBoundary>
  );
}
