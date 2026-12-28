export type PopStatus = 'rascunho' | 'vigente' | 'revisao' | 'arquivado';

export type CaseStatus =
  | 'Aguardando Protocolo'
  | 'Enviado ao Grupo / Clínicas'
  | 'Aguardando Parecer'
  | 'Enviado à Clínica'
  | 'Enviado à Operadora'
  | 'PS Comunicado / Finalizado'
  | 'Risco Iminente'
  | 'Finalizado';

export const CASE_STATUS_OPTIONS: CaseStatus[] = [
  'Aguardando Protocolo',
  'Enviado ao Grupo / Clínicas',
  'Aguardando Parecer',
  'Enviado à Clínica',
  'Enviado à Operadora',
  'PS Comunicado / Finalizado',
  'Risco Iminente',
  'Finalizado',
];

export const PROASA_WIZARD_STATUS_OPTIONS: CaseStatus[] = [
  'Aguardando Protocolo',
  'Enviado ao Grupo / Clínicas',
  'Aguardando Parecer',
  'PS Comunicado / Finalizado',
];

export interface RegulationCase {
  id: string;
  ownerId?: string;
  createdAtLabel: string;
  createdAtMs: number;
  patient: string;
  doctor: string;
  sector: string;
  flowType: string;
  protocol: string;
  status: CaseStatus;
}

export interface NewRegulationCaseInput {
  patient: string;
  doctor: string;
  sector: string;
  flowType: string;
  protocol: string;
  status: CaseStatus;
}

export interface PopContentFields {
  codigo: string;
  versao: string;
  status: PopStatus;
  setor: string;
  dataVigencia: string;
  nomeAtividade: string;
  finalidade: string;
  executante: string;
  indicacao: string;
  quando: string;
  onde: string;
  riscos: string;
  material: string;
  procedimento: string;
  observacoes: string;
  resultadosEsperados: string;
  referenciasBibliograficas: string;
  incluirFluxogramaAnexo: boolean;
}

export interface PopDocument extends PopContentFields {
  id: string;
  ownerId: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
  isTemplate?: boolean;
}

export interface PopSectionMeta {
  number: string;
  key: keyof PopContentFields;
  label: string;
  rows: number;
  minLength: number;
  maxLength: number;
}

/**
 * Synchronized verbatim with firebase-blueprint.json & firestore.rules.
 */
export const POP_FIELD_LIMITS = {
  codigo: { min: 2, max: 40 },
  versao: { min: 1, max: 20 },
  setor: { min: 2, max: 120 },
  dataVigencia: { min: 4, max: 32 },
  nomeAtividade: { min: 3, max: 240 },
  finalidade: { min: 3, max: 2000 },
  executante: { min: 2, max: 1000 },
  indicacao: { min: 3, max: 2000 },
  quando: { min: 2, max: 1000 },
  onde: { min: 2, max: 1000 },
  riscos: { min: 3, max: 3000 },
  material: { min: 3, max: 2000 },
  procedimento: { min: 10, max: 10000 },
  observacoes: { min: 1, max: 3000 },
  resultadosEsperados: { min: 3, max: 2000 },
  referenciasBibliograficas: { min: 3, max: 3000 },
} as const;

export const CASE_FIELD_LIMITS = {
  patient: { min: 1, max: 160 },
  doctor: { min: 1, max: 120 },
  sector: { min: 1, max: 120 },
  flowType: { min: 2, max: 140 },
  protocol: { min: 1, max: 80 },
} as const;

export const POP_TWELVE_SECTIONS: PopSectionMeta[] = [
  {
    number: '1',
    key: 'nomeAtividade',
    label: 'Nome da atividade',
    rows: 2,
    minLength: POP_FIELD_LIMITS.nomeAtividade.min,
    maxLength: POP_FIELD_LIMITS.nomeAtividade.max,
  },
  {
    number: '2',
    key: 'finalidade',
    label: 'Finalidade',
    rows: 4,
    minLength: POP_FIELD_LIMITS.finalidade.min,
    maxLength: POP_FIELD_LIMITS.finalidade.max,
  },
  {
    number: '3',
    key: 'executante',
    label: 'Executante',
    rows: 4,
    minLength: POP_FIELD_LIMITS.executante.min,
    maxLength: POP_FIELD_LIMITS.executante.max,
  },
  {
    number: '4',
    key: 'indicacao',
    label: 'Indicação',
    rows: 3,
    minLength: POP_FIELD_LIMITS.indicacao.min,
    maxLength: POP_FIELD_LIMITS.indicacao.max,
  },
  {
    number: '5',
    key: 'quando',
    label: 'Quando',
    rows: 2,
    minLength: POP_FIELD_LIMITS.quando.min,
    maxLength: POP_FIELD_LIMITS.quando.max,
  },
  {
    number: '6',
    key: 'onde',
    label: 'Onde',
    rows: 2,
    minLength: POP_FIELD_LIMITS.onde.min,
    maxLength: POP_FIELD_LIMITS.onde.max,
  },
  {
    number: '7',
    key: 'riscos',
    label: 'Riscos',
    rows: 4,
    minLength: POP_FIELD_LIMITS.riscos.min,
    maxLength: POP_FIELD_LIMITS.riscos.max,
  },
  {
    number: '8',
    key: 'material',
    label: 'Material',
    rows: 5,
    minLength: POP_FIELD_LIMITS.material.min,
    maxLength: POP_FIELD_LIMITS.material.max,
  },
  {
    number: '9',
    key: 'procedimento',
    label: 'Procedimento',
    rows: 12,
    minLength: POP_FIELD_LIMITS.procedimento.min,
    maxLength: POP_FIELD_LIMITS.procedimento.max,
  },
  {
    number: '10',
    key: 'observacoes',
    label: 'Observações',
    rows: 4,
    minLength: POP_FIELD_LIMITS.observacoes.min,
    maxLength: POP_FIELD_LIMITS.observacoes.max,
  },
  {
    number: '11',
    key: 'resultadosEsperados',
    label: 'Resultados esperados',
    rows: 4,
    minLength: POP_FIELD_LIMITS.resultadosEsperados.min,
    maxLength: POP_FIELD_LIMITS.resultadosEsperados.max,
  },
  {
    number: '12',
    key: 'referenciasBibliograficas',
    label: 'Referências bibliográficas',
    rows: 4,
    minLength: POP_FIELD_LIMITS.referenciasBibliograficas.min,
    maxLength: POP_FIELD_LIMITS.referenciasBibliograficas.max,
  },
];
