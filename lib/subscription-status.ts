import type { SubscriptionStatus } from "./types";

export const STATUS_INFO: Record<SubscriptionStatus, { label: string; tone: "success" | "warn" | "danger" | "info" | "default"; body: string }> = {
  none: { label: "Sem assinatura", tone: "default", body: "Você ainda não cadastrou uma forma de pagamento." },
  incomplete: { label: "Aguardando pagamento", tone: "warn", body: "Se você pagou com Pix, a confirmação leva alguns instantes: atualize a página em seguida. Se não concluiu o pagamento, tente novamente." },
  trialing: { label: "Pagamento cadastrado", tone: "info", body: "Está tudo pronto. A primeira cobrança só acontece quando o mês grátis terminar." },
  active: { label: "Ativa", tone: "success", body: "Sua assinatura está em dia. Obrigado por fazer parte da rede!" },
  past_due: { label: "Pagamento atrasado", tone: "warn", body: "Não conseguimos fazer a cobrança e vamos tentar de novo nos próximos dias. Atualize a forma de pagamento para não perder o acesso." },
  unpaid: { label: "Não paga", tone: "danger", body: "As tentativas de cobrança falharam. Atualize a forma de pagamento para reativar o acesso." },
  canceled: { label: "Cancelada", tone: "default", body: "Sua assinatura foi cancelada. Seus dados continuam guardados — é só assinar de novo." },
  paused: { label: "Pausada", tone: "warn", body: "Sua assinatura está pausada." },
};
