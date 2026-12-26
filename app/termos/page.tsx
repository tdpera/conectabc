import type { Metadata } from "next";
import Link from "next/link";
import { Co, LegalPage, Provider, WriteTo } from "@/components/legal/legal-page";
import { COMPANY } from "@/lib/company";
import { FOUNDER_LIMIT, PRICE_LABEL, REFERRAL_MONTHS, REFERRAL_PERCENT, REFERRAL_PRICE_LABEL } from "@/lib/plan";

export const metadata: Metadata = {
  title: "Termos de Uso",
  description: "Regras de uso da rede AtlasBC: assinatura, mês grátis, indicação, cancelamento e conduta dos membros.",
};

const TOC = [
  { id: "quem-somos", label: "Quem somos" },
  { id: "o-servico", label: "O serviço" },
  { id: "conta", label: "Sua conta" },
  { id: "assinatura", label: "Assinatura e preço" },
  { id: "gratis", label: "Mês grátis" },
  { id: "indicacao", label: "Indicação" },
  { id: "cancelamento", label: "Cancelamento" },
  { id: "parcerias", label: "Parcerias e ofertas" },
  { id: "conduta", label: "Conduta" },
  { id: "conteudo", label: "Seu conteúdo" },
  { id: "limites", label: "Limites de responsabilidade" },
  { id: "mudancas", label: "Mudanças e foro" },
];

export default function Page() {
  return (
    <LegalPage
      eyebrow="Documento legal"
      title="Termos de Uso"
      toc={TOC}
      intro={
        <>
          Estes termos explicam como funciona o {COMPANY.brand} e o que esperamos de quem usa a rede. Ao criar uma conta, você concorda com eles e com a nossa{" "}
          <Link href="/privacidade" className="font-semibold text-teal hover:underline">Política de Privacidade</Link>.
        </>
      }
    >
      <section>
        <h2 id="quem-somos">1. Quem somos</h2>
        <p>
          O {COMPANY.brand} é oferecido por <Provider />. Para falar com a gente, <WriteTo />.
        </p>
      </section>

      <section>
        <h2 id="o-servico">2. O serviço</h2>
        <p>
          O {COMPANY.brand} é uma rede <strong>entre empresas (B2B)</strong> para donos de negócios de Balneário Camboriú e região: um mapa e um diretório de estabelecimentos, um chat privado entre negócios e um sistema de propostas de parceria.
        </p>
        <p>Não é um guia para consumidores nem um marketplace: não intermediamos vendas, pagamentos entre membros ou contratos entre eles.</p>
      </section>

      <section>
        <h2 id="conta">3. Sua conta</h2>
        <ul>
          <li>Você precisa ser maior de 18 anos e dono, sócio ou representante autorizado do negócio que cadastrar.</li>
          <li>Cada conta pode cadastrar <strong>um negócio</strong>. As informações precisam ser verdadeiras e atualizadas.</li>
          <li>O ponto no mapa deve ser o endereço do estabelecimento, nunca uma residência.</li>
          <li>Você é responsável por manter sua senha em sigilo e por tudo o que for feito com a sua conta.</li>
        </ul>
      </section>

      <section>
        <h2 id="assinatura">4. Assinatura e preço</h2>
        <p>
          O acesso completo à rede custa <strong>{PRICE_LABEL} por mês</strong>, cobrados de forma recorrente em reais, no cartão de crédito ou pelo Pix Automático (débito mensal autorizado no app do seu banco, que pode ser cancelado por lá a qualquer momento). A cobrança é processada pelo Stripe; o {COMPANY.brand} não recebe nem armazena os dados do seu cartão ou da sua conta bancária.
        </p>
        <p>
          Sem assinatura ativa (depois do mês grátis, se você tiver direito a ele), você continua entrando na conta, editando seu negócio e gerenciando o pagamento, mas o mapa, o diretório, o chat e as parcerias ficam bloqueados e seu negócio deixa de aparecer para os outros membros. Seus dados não são apagados por isso.
        </p>
        <p>Se um pagamento falhar, o acesso pode ser suspenso até a regularização. Avisaremos sobre mudanças de preço com pelo menos 30 dias de antecedência, e elas só valem a partir da renovação seguinte.</p>
      </section>

      <section>
        <h2 id="gratis">5. Mês grátis para os {FOUNDER_LIMIT} primeiros</h2>
        <p>
          Os <strong>{FOUNDER_LIMIT} primeiros negócios</strong> cadastrados na rede ganham <strong>1 mês de acesso grátis</strong>, contado a partir do cadastro do negócio. A oferta é uma por conta, não é transferível e acaba quando as {FOUNDER_LIMIT} vagas forem preenchidas.
        </p>
        <p>
          Se você assinar durante o mês grátis, a primeira cobrança só acontece quando ele terminar. Se não assinar, o acesso é bloqueado ao fim do mês, como descrito acima, e nada é cobrado.
        </p>
      </section>

      <section>
        <h2 id="indicacao">6. Código de indicação</h2>
        <p>
          Cada membro recebe um código de indicação. O negócio que se cadastrar usando um código válido ganha <strong>{REFERRAL_PERCENT}% de desconto nos primeiros {REFERRAL_MONTHS} meses</strong> de assinatura ({REFERRAL_PRICE_LABEL} por mês nesse período). O desconto vale só para a primeira assinatura da conta e não é cumulativo com outras promoções.
        </p>
        <p>Não é permitido criar contas falsas para usar o próprio código. Podemos cancelar descontos obtidos com fraude.</p>
      </section>

      <section>
        <h2 id="cancelamento">7. Cancelamento</h2>
        <p>
          Você pode cancelar a qualquer momento em <strong>Assinatura → Gerenciar pagamento e cancelamento</strong>. Não há multa nem fidelidade. Após o cancelamento, o acesso continua até o fim do período já pago e não há cobrança seguinte.
        </p>
        <p>
          Você pode excluir a conta e os dados do seu negócio a qualquer momento em <Link href="/painel/conta">Minha conta → Excluir minha conta</Link>, ou pedir pelo <Link href="/contato">contato</Link>. A exclusão cancela a assinatura na hora. Alguns registros podem ser mantidos pelo tempo exigido em lei, como os de cobrança.
        </p>
      </section>

      <section>
        <h2 id="parcerias">8. Parcerias e ofertas entre membros</h2>
        <p>
          As propostas de parceria e os “benefícios para parceiros” publicados nos perfis são <strong>combinações informais entre os negócios</strong>. Aceitar uma proposta no app registra o interesse das duas partes, mas não cria um contrato com o {COMPANY.brand}. Não garantimos, fiscalizamos nem intermediamos descontos, indicações ou pagamentos entre membros.
        </p>
      </section>

      <section>
        <h2 id="conduta">9. Conduta</h2>
        <p>Não é permitido:</p>
        <ul>
          <li>enviar spam, correntes ou mensagens em massa pelo chat;</li>
          <li>usar a rede para assédio, ofensas, discriminação ou qualquer atividade ilegal;</li>
          <li>publicar informações falsas sobre o seu negócio ou se passar por outro;</li>
          <li>copiar o diretório ou os contatos dos membros para outros fins (listas de e-mail, revenda de dados etc.);</li>
          <li>tentar acessar dados de outros membros ou burlar a assinatura.</li>
        </ul>
        <p>Podemos suspender ou encerrar contas que descumpram estas regras.</p>
      </section>

      <section>
        <h2 id="conteudo">10. Seu conteúdo</h2>
        <p>
          O conteúdo do seu perfil (nome, descrição, imagens, ofertas) continua sendo seu. Ao publicá-lo, você nos autoriza a exibi-lo para os membros da rede e, nas informações públicas do perfil, para visitantes do site, enquanto sua conta existir. Você garante que tem direito de usar as imagens e textos que publicar.
        </p>
      </section>

      <section>
        <h2 id="limites">11. Limites de responsabilidade</h2>
        <p>
          Trabalhamos para manter a rede no ar e segura, mas o serviço pode ter interrupções para manutenção ou por falhas de terceiros (hospedagem, mapas, pagamentos). Não nos responsabilizamos por negócios, acordos ou prejuízos decorrentes de relações entre membros.
        </p>
      </section>

      <section>
        <h2 id="mudancas">12. Mudanças nestes termos e foro</h2>
        <p>
          Podemos atualizar estes termos. Mudanças importantes serão avisadas no site ou por e-mail antes de valerem. Fica eleito o foro de <Co v={COMPANY.forum} /> para resolver qualquer questão relacionada a estes termos.
        </p>
      </section>
    </LegalPage>
  );
}
