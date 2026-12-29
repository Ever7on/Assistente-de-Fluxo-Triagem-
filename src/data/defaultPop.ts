import type { PopContentFields } from '../types/pop';

export const DEFAULT_POP_FIELDS: PopContentFields = {
  codigo: 'POP-REG-001',
  versao: '1.0',
  status: 'vigente',
  setor: 'Pronto-Socorro (PS) / Regulação de Leitos (NIR)',
  dataVigencia: '29/12/2026',
  incluirFluxogramaAnexo: false,
  nomeAtividade:
    'Fluxo de Solicitação de Internação e Regulação de Transferência de Paciente Psiquiátrico (GS/PROASA e Convênios Externos)',
  finalidade:
    'Padronizar todas as etapas operacionais, assistenciais e administrativas a partir da solicitação de internação de paciente psiquiátrico, assegurando o correto preenchimento da guia, a triagem imediata de risco iminente de vida, a emissão do laudo médico para transferência, o cumprimento da vedação de internação em leito virtual e o encaminhamento assertivo para a operadora GS/PROASA, Saúde Caixa ou clínicas especializadas conveniadas.',
  executante:
    '• Médico assistente / plantonista do Pronto-Socorro (PS): realizar a solicitação de internação com tipo de internação psiquiátrica na guia, avaliar a existência de risco iminente de vida e emitir o laudo médico para transferência.\n• Equipe de Regulação de Leitos / NIR / Administrativo do PS: conferir guia, documentos e laudo, verificar o convênio do paciente (GS/PROASA ou convênio externo / Saúde Caixa), encaminhar e-mails às operadoras e clínicas parceiras, publicar o número de protocolo no grupo de regulação, acompanhar o parecer e comunicar o Pronto-Socorro (PS).',
  indicacao:
    'Aplicável a toda solicitação de internação emitida na unidade hospitalar, com triagem inicial para identificar se trata-se de paciente psiquiátrico e condução específica para transferência/internação psiquiátrica de urgência.',
  quando:
    'Imediatamente após a emissão da solicitação de internação pelo médico assistente, durante 24 horas por dia, 7 dias por semana.',
  onde:
    'Pronto-Socorro (PS), Setor de Regulação de Leitos / Núcleo Interno de Regulação (NIR) e Setor Administrativo de Internação/Convênios.',
  riscos:
    '• Atraso na identificação de paciente com risco iminente de vida e na ativação do POP de risco iminente de vida;\n• Internação indevida do paciente em leito virtual, em descumprimento ao Protocolo de internação de urgência;\n• Emissão da guia sem o tipo de internação psiquiátrica ou ausência do laudo médico para transferência;\n• Envio da documentação para destinatários incorretos conforme o convênio (GS/PROASA, Saúde Caixa ou demais convênios externos);\n• Falha no registro/envio do número de protocolo automático no grupo de regulação ou atraso na comunicação do parecer ao PS.',
  material:
    '• Guia de solicitação com tipo de internação psiquiátrica preenchido;\n• Documentação pessoal e do convênio do paciente;\n• Laudo médico para transferência;\n• Computador com acesso ao sistema hospitalar e e-mail institucional;\n• Acesso ao Grupo de Regulação e telefone institucional;\n• Documentos institucionais de apoio: Protocolo de internação de urgência e POP de risco iminente de vida.',
  procedimento:
    '1. Recebimento da solicitação de internação e triagem inicial — "Paciente psiquiátrico?":\n   • NÃO: Seguir com internação padrão (clínico, obstétrico, cirúrgico ou UTI).\n   • SIM: Seguir o Protocolo de internação de urgência e garantir que o paciente esteja com o tipo de internação psiquiátrica preenchido na guia.\n\n2. Avaliação clínica de gravidade — "Risco iminente de vida?":\n   • SIM: Acionar e seguir imediatamente o fluxo do POP de risco iminente de vida (encerrando este fluxo administrativo).\n   • NÃO: O médico emite o laudo para transferência e a equipe deve cumprir rigorosamente a regra do Protocolo de internação de urgência: NÃO internar em leito virtual.\n\n3. Verificação de convênio — "Paciente GS/PROASA?":\n   • SIM (Fluxo GS/PROASA):\n     a) Enviar a guia, documentos e laudo para os e-mails: remocao.pa@proasasaude.com.br e remocao@proasasaude.com.br;\n     b) Aguardar a emissão automática do número de protocolo;\n     c) Enviar o número de protocolo no grupo de regulação;\n     d) Enviar e-mail com a solicitação para as clínicas parceiras:\n        - CLEAN LIFE: cleanlifeprimeadm@gmail.com | Contato: (91) 985223968\n        - NEW LIFE: clinica@cpddr.com.br | Contato: (91) 8280-5412\n     e) Aguardar o parecer e comunicar o Pronto-Socorro (PS).\n\n   • NÃO (Convênio externo) — Verificar "Paciente Saúde Caixa?":\n     a) SIM (Saúde Caixa): Enviar a guia, documentos e laudo para o e-mail da operadora.\n     b) NÃO (Demais convênios externos): Enviar a guia, documentos e laudo para o e-mail da Clínica Voo da Liberdade:\n        - E-mail: centraldeleitos@voodeliberdade.com.br\n        - Contatos: (91) 99214-7687 / (91) 99265-3059.',
  observacoes:
    '• É terminantemente vedado internar o paciente em leito virtual durante este fluxo, conforme determina o Protocolo de internação de urgência.\n• Caso o quadro evolua para risco iminente de vida em qualquer momento da regulação, interromper imediatamente o trâmite administrativo e acionar o POP de risco iminente de vida.\n• Confirmar sempre se os dois endereços da PROASA (remocao.pa@proasasaude.com.br e remocao@proasasaude.com.br) foram incluídos no envio para assegurar a geração automática do protocolo.\n• Registrar em prontuário/sistema o horário dos envios, o número de protocolo gerado e o retorno do parecer comunicado ao PS.',
  resultadosEsperados:
    '• Identificação imediata de risco iminente de vida com acionamento oportuno do POP específico;\n• Conformidade de 100% com o Protocolo de internação de urgência (tipo psiquiátrico na guia e ausência de internação em leito virtual);\n• Rastreabilidade completa de cada solicitação por meio do número de protocolo e divulgação no grupo de regulação;\n• Agilidade na obtenção de parecer junto às clínicas e operadoras, com comunicação rápida ao Pronto-Socorro (PS).',
  referenciasBibliograficas:
    '• Protocolo Institucional de Internação de Urgência.\n• POP Institucional de Risco Iminente de Vida.\n• BRASIL. Lei nº 10.216, de 6 de abril de 2001 — Dispõe sobre a proteção e os direitos das pessoas portadoras de transtornos mentais e redireciona o modelo assistencial em saúde mental.\n• BRASIL. ANVISA. Resolução da Diretoria Colegiada (RDC) nº 36, de 25 de julho de 2013 — Institui ações para a segurança do paciente em serviços de saúde.\n• CONSELHO FEDERAL DE MEDICINA (CFM). Resolução CFM nº 2.057, de 20 de setembro de 2013 — Consolida as diversas resoluções da área da Psiquiatria e estabelece critérios assistenciais e de segurança.',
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
