import type { PopContentFields } from '../types/pop';

export const FLOWCHART_IMAGE_PATH = `${import.meta.env.BASE_URL}assets/aistudio/WhatsApp_Image_2026-12-28_at_16.17.02_604c0a0b.jpeg`;

export const DEFAULT_POP_FIELDS: PopContentFields = {
  codigo: 'POP-REG-001',
  versao: '1.0',
  status: 'vigente',
  setor: 'Pronto-Socorro (PS) / Núcleo Interno de Regulação (NIR)',
  dataVigencia: '28/12/2026',
  incluirFluxogramaAnexo: true,
  nomeAtividade:
    'Regulação, Solicitação e Fluxo de Transferência para Internação de Paciente Psiquiátrico (GS/PROASA e Convênios Externos).',
  finalidade:
    'Padronizar o fluxo administrativo, médico e de regulação de leitos diante de solicitações de internação psiquiátrica, garantindo a correta triagem clínica quanto ao risco iminente de vida, a emissão adequada da documentação exigida, o cumprimento do Protocolo de Internação de Urgência (vedando a internação em leito virtual) e o encaminhamento assertivo para operadoras e clínicas especializadas.',
  executante:
    '• Médico assistente / plantonista do Pronto-Socorro (PS): avaliação clínica, definição da indicação psiquiátrica, estratificação de risco iminente de vida e emissão do laudo médico para transferência.\n• Equipe de Regulação de Leitos / NIR / Administrativo do PS: conferência da guia e documentos, verificação do convênio, disparo de e-mails, controle de protocolos, comunicação no grupo de regulação e retorno ao Pronto-Socorro (PS).',
  indicacao:
    'Aplicável a todo paciente atendido na unidade para o qual seja gerada uma solicitação de internação hospitalar, com foco específico na triagem e condução dos casos caracterizados como internação psiquiátrica.',
  quando:
    'Imediatamente após a formalização da solicitação de internação pelo médico assistente, durante todo o período de funcionamento do serviço (24 horas por dia, 7 dias por semana).',
  onde:
    'Pronto-Socorro (PS), Setor de Regulação de Leitos / Núcleo Interno de Regulação (NIR) e Setor Administrativo de Internação/Convênios da unidade hospitalar.',
  riscos:
    '• Riscos assistenciais: demora na identificação de risco iminente de vida; alocação inadequada do paciente em leito virtual em desacordo com o protocolo de urgência.\n• Riscos operacionais: preenchimento incorreto do tipo de internação na guia; envio de documentação ou laudo incompleto; envio para destinatários incorretos; perda do número de protocolo automático; falta de comunicação do parecer final ao PS.',
  material:
    '• Computador com acesso ao sistema hospitalar e e-mail institucional;\n• Acesso ao Grupo de Regulação;\n• Telefone institucional;\n• Guia de solicitação com tipo de internação psiquiátrica;\n• Documentação pessoal e do convênio do paciente;\n• Laudo médico para transferência;\n• Documentos internos: Protocolo de internação de urgência e POP de risco iminente de vida.',
  procedimento:
    '1. Receber a solicitação de internação e verificar se é paciente psiquiátrico:\n   - SE NÃO: seguir com internação padrão (clínico, obstétrico, cirúrgico, UTI).\n   - SE SIM: seguir Protocolo de internação de urgência e garantir tipo de internação psiquiátrica na guia.\n\n2. Avaliar se há risco iminente de vida:\n   - SE SIM: seguir fluxo e POP de risco iminente de vida.\n   - SE NÃO: médico emite laudo para transferência e NÃO internar em leito virtual.\n\n3. Verificar se o paciente é GS/PROASA:\n   - SE SIM (GS/PROASA):\n     a) Enviar guia, documentos e laudo para remocao.pa@proasasaude.com.br e remocao@proasasaude.com.br;\n     b) Aguardar emissão automática do número de protocolo;\n     c) Enviar número de protocolo no grupo de regulação;\n     d) Enviar e-mail para CLEAN LIFE (cleanlifeprimeadm@gmail.com | (91) 985223968) e NEW LIFE (clinica@cpddr.com.br | 91 8280-5412);\n     e) Aguardar parecer e comunicar o PS.\n   - SE NÃO (Convênio externo) — Verificar se é paciente Saúde Caixa:\n     a) SE NÃO: enviar guia, documentos e laudo para Clínica Voo da Liberdade (centraldeleitos@voodeliberdade.com.br | (91) 99214-7687 / (91) 99265-3059).\n     b) SE SIM: enviar guia, documentos e laudo para o e-mail da operadora.',
  observacoes:
    '• É proibida a internação em leito virtual durante a condução deste fluxo, conforme Protocolo de internação de urgência.\n• Qualquer evolução para risco iminente de vida exige acionamento imediato do POP de risco iminente de vida.\n• Registrar horários de envio de e-mails, números de protocolo e contatos realizados no sistema/prontuário.\n• Comunicar imediatamente o Pronto-Socorro (PS) assim que o parecer for recebido.',
  resultadosEsperados:
    '• Triagem imediata de risco iminente de vida sem atrasos assistenciais;\n• Ausência de internações em leito virtual para este perfil;\n• Rastreabilidade completa via número de protocolo e grupo de regulação;\n• Agilidade na obtenção de parecer e vaga junto às operadoras e clínicas parceiras.',
  referenciasBibliograficas:
    '• Documentos internos: Protocolo de Internação de Urgência e POP de Risco Iminente de Vida.\n• BRASIL. Lei nº 10.216, de 6 de abril de 2001 (Direitos das pessoas portadoras de transtornos mentais e exigência de laudo médico para internação).\n• BRASIL. ANVISA. Resolução RDC nº 36, de 25 de julho de 2013 (Segurança do Paciente em Serviços de Saúde).\n• CONSELHO FEDERAL DE MEDICINA. Resolução CFM nº 2.057, de 20 de setembro de 2013 (Critérios assistenciais e de segurança em Psiquiatria).',
};

export const EMAIL_TEMPLATE_TEXT = `Prezados(as),

Encaminhamos em anexo a guia com tipo de internação psiquiátrica, os documentos pessoais/convênio e o laudo médico para transferência do(a) paciente [IDENTIFICAÇÃO DO PACIENTE], conforme Protocolo de Internação de Urgência.

Ressaltamos que o paciente encontra-se em avaliação no Pronto-Socorro (sem internação em leito virtual), aguardando parecer e confirmação de vaga para remoção.

Atenciosamente,
Regulação de Leitos / Pronto-Socorro`;

export const GROUP_TEMPLATE_TEXT = `*REGULAÇÃO PSIQUIÁTRICA - GS/PROASA*
Paciente/Atendimento: [IDENTIFICAÇÃO]
Origem: Pronto-Socorro (PS)
Protocolo PROASA: [Nº DO PROTOCOLO]
Status: Guia, documentos e laudo enviados à PROASA. Encaminhando às clínicas (Clean Life e New Life) para parecer.`;
