import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  CASE_FIELD_LIMITS,
  POP_FIELD_LIMITS,
  type CaseStatus,
  type NewRegulationCaseInput,
  type PopContentFields,
} from '../types/pop';

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function generateSafeDocId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 12);
  const ts = Date.now().toString(36);
  return `${prefix}-${ts}-${randomPart}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

export function mapTimestampToDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

function sanitizePopFields(fields: PopContentFields): PopContentFields {
  const safeOrFallback = (val: string, fallback: string, min: number, max: number) => {
    const trimmed = val.trim().slice(0, max);
    return trimmed.length >= min ? trimmed : fallback.slice(0, max);
  };

  return {
    codigo: safeOrFallback(fields.codigo, 'POP-REG-001', POP_FIELD_LIMITS.codigo.min, POP_FIELD_LIMITS.codigo.max),
    versao: safeOrFallback(fields.versao, '1.0', POP_FIELD_LIMITS.versao.min, POP_FIELD_LIMITS.versao.max),
    status: fields.status || 'vigente',
    setor: safeOrFallback(fields.setor, 'Pronto-Socorro (PS) / NIR', POP_FIELD_LIMITS.setor.min, POP_FIELD_LIMITS.setor.max),
    dataVigencia: safeOrFallback(fields.dataVigencia, '28/12/2026', POP_FIELD_LIMITS.dataVigencia.min, POP_FIELD_LIMITS.dataVigencia.max),
    nomeAtividade: safeOrFallback(fields.nomeAtividade, 'Regulação Psiquiátrica', POP_FIELD_LIMITS.nomeAtividade.min, POP_FIELD_LIMITS.nomeAtividade.max),
    finalidade: safeOrFallback(fields.finalidade, 'Padronização do fluxo.', POP_FIELD_LIMITS.finalidade.min, POP_FIELD_LIMITS.finalidade.max),
    executante: safeOrFallback(fields.executante, 'Equipe PS / NIR', POP_FIELD_LIMITS.executante.min, POP_FIELD_LIMITS.executante.max),
    indicacao: safeOrFallback(fields.indicacao, 'Solicitação de internação.', POP_FIELD_LIMITS.indicacao.min, POP_FIELD_LIMITS.indicacao.max),
    quando: safeOrFallback(fields.quando, '24 horas por dia.', POP_FIELD_LIMITS.quando.min, POP_FIELD_LIMITS.quando.max),
    onde: safeOrFallback(fields.onde, 'Pronto-Socorro / NIR.', POP_FIELD_LIMITS.onde.min, POP_FIELD_LIMITS.onde.max),
    riscos: safeOrFallback(fields.riscos, 'Riscos assistenciais e operacionais.', POP_FIELD_LIMITS.riscos.min, POP_FIELD_LIMITS.riscos.max),
    material: safeOrFallback(fields.material, 'Guia, documentos e laudo.', POP_FIELD_LIMITS.material.min, POP_FIELD_LIMITS.material.max),
    procedimento: safeOrFallback(fields.procedimento, 'Seguir fluxo institucional de regulação.', POP_FIELD_LIMITS.procedimento.min, POP_FIELD_LIMITS.procedimento.max),
    observacoes: safeOrFallback(fields.observacoes, '-', POP_FIELD_LIMITS.observacoes.min, POP_FIELD_LIMITS.observacoes.max),
    resultadosEsperados: safeOrFallback(fields.resultadosEsperados, 'Regulação ágil e segura.', POP_FIELD_LIMITS.resultadosEsperados.min, POP_FIELD_LIMITS.resultadosEsperados.max),
    referenciasBibliograficas: safeOrFallback(fields.referenciasBibliograficas, 'Protocolos internos e Lei 10.216/2001.', POP_FIELD_LIMITS.referenciasBibliograficas.min, POP_FIELD_LIMITS.referenciasBibliograficas.max),
    incluirFluxogramaAnexo: Boolean(fields.incluirFluxogramaAnexo),
  };
}

export async function saveCloudPopDocument(
  ownerId: string,
  existingPopId: string | null,
  fields: PopContentFields
): Promise<string> {
  const sanitized = sanitizePopFields(fields);
  if (existingPopId) {
    const path = `pops/${existingPopId}`;
    try {
      await updateDoc(doc(db, 'pops', existingPopId), {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
      return existingPopId;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const popId = generateSafeDocId('pop');
    const path = `pops/${popId}`;
    try {
      await setDoc(doc(db, 'pops', popId), {
        ownerId,
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return popId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteCloudPopDocument(popId: string): Promise<void> {
  const path = `pops/${popId}`;
  try {
    await deleteDoc(doc(db, 'pops', popId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createCloudCase(
  ownerId: string,
  input: NewRegulationCaseInput
): Promise<string> {
  const caseId = generateSafeDocId('case');
  const path = `cases/${caseId}`;
  try {
    await setDoc(doc(db, 'cases', caseId), {
      ownerId,
      patient: clampString(input.patient || 'Não informado', CASE_FIELD_LIMITS.patient.max),
      doctor: clampString(input.doctor || '-', CASE_FIELD_LIMITS.doctor.max),
      sector: clampString(input.sector || 'PS', CASE_FIELD_LIMITS.sector.max),
      flowType: clampString(input.flowType || 'Regulação', CASE_FIELD_LIMITS.flowType.max),
      protocol: clampString(input.protocol || '-', CASE_FIELD_LIMITS.protocol.max),
      status: input.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return caseId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudCaseStatus(
  caseId: string,
  status: CaseStatus
): Promise<void> {
  const path = `cases/${caseId}`;
  try {
    await updateDoc(doc(db, 'cases', caseId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudCase(caseId: string): Promise<void> {
  const path = `cases/${caseId}`;
  try {
    await deleteDoc(doc(db, 'cases', caseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearCloudCases(caseIds: string[]): Promise<void> {
  if (caseIds.length === 0) return;
  try {
    const batch = writeBatch(db);
    caseIds.forEach((id) => {
      batch.delete(doc(db, 'cases', id));
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'cases');
  }
}
