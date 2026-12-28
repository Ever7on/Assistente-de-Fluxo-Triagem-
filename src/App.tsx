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
  mapTimestampToDate,
  saveCloudPopDocument,
  updateCloudCaseStatus,
} from './services/popService';
import type {
  CaseStatus,
  NewRegulationCaseInput,
  PopContentFields,
  RegulationCase,
} from './types/pop';

type ActiveTab = 'wizard' | 'painel' | 'pop' | 'contatos';

const STORAGE_CASES_KEY = 'pop_psiq_cases_v2';
const STORAGE_POP_KEY = 'pop_psiq_doc_v2';

function loadLocalCases(): RegulationCase[] {
  try {
    const raw = localStorage.getItem(STORAGE_CASES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadLocalPopFields(): PopContentFields {
  try {
    const raw = localStorage.getItem(STORAGE_POP_KEY);
    if (!raw) return DEFAULT_POP_FIELDS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_POP_FIELDS, ...parsed };
  } catch {
    return DEFAULT_POP_FIELDS;
  }
}

function PopRegulationSystem() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('wizard');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [localCases, setLocalCases] = useState<RegulationCase[]>(() => loadLocalCases());
  const [cloudCases, setCloudCases] = useState<RegulationCase[]>([]);
  const [loadingCloudCases, setLoadingCloudCases] = useState(false);

  const [popFields, setPopFields] = useState<PopContentFields>(() => loadLocalPopFields());
  const [cloudPopId, setCloudPopId] = useState<string | null>(null);

  const [isBusy, setIsBusy] = useState(false);
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null);

  const showToast = (text: string, tone: 'ok' | 'error' = 'ok') => {
    setToast({ text, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 2800);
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

  // Live Firestore sync for user's POP document when signed in
  useEffect(() => {
    if (!authReady || !uid) {
      setCloudPopId(null);
      return;
    }

    const popsQuery = query(
      collection(db, 'pops'),
      where('ownerId', '==', uid),
      limit(10)
    );

    const unsubscribe = onSnapshot(
      popsQuery,
      (snapshot) => {
        if (snapshot.docs.length > 0) {
          const docSnap = snapshot.docs[0];
          const data = docSnap.data();
          setCloudPopId(docSnap.id);
          setPopFields({
            codigo: String(data.codigo ?? DEFAULT_POP_FIELDS.codigo),
            versao: String(data.versao ?? DEFAULT_POP_FIELDS.versao),
            status: (data.status as PopContentFields['status']) || 'vigente',
            setor: String(data.setor ?? DEFAULT_POP_FIELDS.setor),
            dataVigencia: String(data.dataVigencia ?? DEFAULT_POP_FIELDS.dataVigencia),
            nomeAtividade: String(data.nomeAtividade ?? DEFAULT_POP_FIELDS.nomeAtividade),
            finalidade: String(data.finalidade ?? DEFAULT_POP_FIELDS.finalidade),
            executante: String(data.executante ?? DEFAULT_POP_FIELDS.executante),
            indicacao: String(data.indicacao ?? DEFAULT_POP_FIELDS.indicacao),
            quando: String(data.quando ?? DEFAULT_POP_FIELDS.quando),
            onde: String(data.onde ?? DEFAULT_POP_FIELDS.onde),
            riscos: String(data.riscos ?? DEFAULT_POP_FIELDS.riscos),
            material: String(data.material ?? DEFAULT_POP_FIELDS.material),
            procedimento: String(data.procedimento ?? DEFAULT_POP_FIELDS.procedimento),
            observacoes: String(data.observacoes ?? DEFAULT_POP_FIELDS.observacoes),
            resultadosEsperados: String(
              data.resultadosEsperados ?? DEFAULT_POP_FIELDS.resultadosEsperados
            ),
            referenciasBibliograficas: String(
              data.referenciasBibliograficas ?? DEFAULT_POP_FIELDS.referenciasBibliograficas
            ),
            incluirFluxogramaAnexo: Boolean(data.incluirFluxogramaAnexo ?? true),
          });
        } else {
          setCloudPopId(null);
        }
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

  const persistLocalCases = (next: RegulationCase[]) => {
    setLocalCases(next);
    try {
      localStorage.setItem(STORAGE_CASES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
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
    const updated = { ...popFields, [key]: value };
    setPopFields(updated);
    try {
      localStorage.setItem(STORAGE_POP_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage error
    }
  };

  const handleFinishPopEdit = async () => {
    if (user) {
      setIsBusy(true);
      try {
        const savedId = await saveCloudPopDocument(user.uid, cloudPopId, popFields);
        setCloudPopId(savedId);
        showToast('Alterações do POP salvas na nuvem.');
      } finally {
        setIsBusy(false);
      }
    } else {
      showToast('Alterações do POP salvas localmente.');
    }
  };

  const handleResetPopDefault = async () => {
    setPopFields(DEFAULT_POP_FIELDS);
    try {
      localStorage.removeItem(STORAGE_POP_KEY);
    } catch {
      // Ignore storage error
    }
    if (user && cloudPopId) {
      setIsBusy(true);
      try {
        await saveCloudPopDocument(user.uid, cloudPopId, DEFAULT_POP_FIELDS);
      } finally {
        setIsBusy(false);
      }
    }
    showToast('POP restaurado para o padrão original.');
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
              { id: 'wizard', label: '1. Assistente de Fluxo (Triagem)' },
              {
                id: 'painel',
                label: `2. Painel de Regulação (${activeCases.length})`,
              },
              { id: 'pop', label: '3. Documento POP Oficial (12 Itens)' },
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

        <div className={activeTab === 'wizard' ? 'block no-print' : 'hidden'}>
          <FlowWizardView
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

        <div className={activeTab === 'pop' ? 'block' : 'hidden print-only'}>
          <OfficialPopView
            popFields={popFields}
            onChangeField={handlePopFieldChange}
            onFinishEdit={handleFinishPopEdit}
            onResetDefault={handleResetPopDefault}
            isSaving={isBusy}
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
