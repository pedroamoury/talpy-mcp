/**
 * Conteúdo de fallback embutido.
 *
 * Usado quando a rede falha ou o site da Talpy está indisponível. Todo o texto
 * aqui é factual e baseado em informação pública (talpy.ai). Mantemos curto e
 * conservador para nao prometer o que o produto nao entrega.
 */

/** Resumo factual da Talpy (fallback de talpy_overview). */
export const OVERVIEW_FALLBACK = `# Talpy

A Talpy e uma plataforma de recrutamento que automatiza as entrevistas iniciais
de triagem usando IA. A entrevistadora virtual, chamada Aya, conversa com os
candidatos pelo WhatsApp, conduz a entrevista por competencias e entrega ao
recrutador um resumo e uma avaliacao de cada candidato.

Principais ideias:
- Entrevistas de triagem automatizadas via WhatsApp (sem precisar agendar).
- A Aya conduz a conversa de forma natural, em portugues.
- O recrutador recebe transcricao, resumo e pontuacao por competencia.
- Objetivo: economizar o tempo gasto nas primeiras triagens.

Site oficial: https://talpy.ai`;

/** Perguntas frequentes (fallback de talpy_faq). */
export const FAQ_FALLBACK: Array<{ pergunta: string; resposta: string }> = [
  {
    pergunta: "O que e a Talpy?",
    resposta:
      "Uma plataforma que automatiza entrevistas de triagem. A Aya entrevista os candidatos pelo WhatsApp e entrega um resumo ao recrutador.",
  },
  {
    pergunta: "Como o candidato e entrevistado?",
    resposta:
      "Por uma conversa no WhatsApp conduzida pela Aya, a entrevistadora de IA, no ritmo do candidato.",
  },
  {
    pergunta: "Preciso instalar algo?",
    resposta:
      "Nao. O recrutador usa a plataforma web e o candidato so precisa do WhatsApp.",
  },
  {
    pergunta: "Posso comecar de graca?",
    resposta:
      "Sim. O plano inicial e gratuito, com 25 entrevistas por mes e sem exigir cartao de credito.",
  },
  {
    pergunta: "Em que idioma a entrevista acontece?",
    resposta: "Em portugues, de forma natural e conversacional.",
  },
];

/** Resumo de precos (fallback de talpy_pricing_summary). */
export const PRICING_FALLBACK = `Modelo de precos da Talpy (resumo):

- Comeca de graca: nao e preciso cartao de credito.
- Plano gratuito inclui ate 25 entrevistas por mes.
- Planos pagos ampliam o volume de entrevistas e recursos conforme a necessidade.

Detalhes e valores atualizados: https://talpy.ai/precos`;
