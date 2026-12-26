import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Provider, WriteTo } from "@/components/legal/legal-page";
import { COMPANY } from "@/lib/company";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description: "Quais dados o AtlasBC coleta, para quê, com quem compartilha e como você exerce seus direitos pela LGPD.",
};

const TOC = [
  { id: "controlador", label: "Quem cuida dos dados" },
  { id: "dados", label: "Dados que coletamos" },
  { id: "finalidades", label: "Para que usamos" },
  { id: "visibilidade", label: "Quem vê o quê" },
  { id: "operadores", label: "Com quem compartilhamos" },
  { id: "cookies", label: "Cookies e armazenamento" },
  { id: "retencao", label: "Por quanto tempo" },
  { id: "direitos", label: "Seus direitos" },
  { id: "seguranca", label: "Segurança" },
  { id: "mudancas", label: "Mudanças" },
];

export default function Page() {
  return (
    <LegalPage
      eyebrow="LGPD · Lei 13.709/2018"
      title="Política de Privacidade"
      toc={TOC}
      intro={<>Aqui explicamos, sem juridiquês, quais dados o {COMPANY.brand} usa, por quê, com quem eles são compartilhados e como você pode acessá-los, corrigi-los ou apagá-los.</>}
    >
      <section>
        <h2 id="controlador">1. Quem cuida dos seus dados</h2>
        <p>
          O controlador dos dados é <Provider />. Para qualquer assunto sobre privacidade, inclusive falar com o encarregado de dados (DPO), <WriteTo />.
        </p>
      </section>

      <section>
        <h2 id="dados">2. Dados que coletamos</h2>
        <ul>
          <li><strong>Conta:</strong> nome, e-mail e senha (guardada de forma criptografada). Se você entrar com o Google, recebemos seu nome e e-mail da conta Google.</li>
          <li><strong>Perfil do negócio:</strong> nome, categoria, descrição, endereço, bairro, horário, telefone, WhatsApp, Instagram, site, imagem de capa, o que você procura em parceiros, o benefício que oferece e o ponto no mapa.</li>
          <li><strong>Uso da rede:</strong> mensagens trocadas no chat, propostas de parceria e suas respostas, código de indicação usado e datas de cada ação.</li>
          <li><strong>Assinatura:</strong> situação da assinatura, datas e valores. Os dados do cartão ou da autorização do Pix ficam só com o Stripe e o seu banco; nós nunca os recebemos.</li>
          <li><strong>Localização:</strong> só quando você toca em “Perto de mim” ou “Minha localização”, e só com a sua permissão no navegador. Ela é usada no próprio aparelho para ordenar o mapa ou posicionar o pin, e não é guardada. O que fica salvo é apenas o ponto que você escolher para o seu negócio.</li>
          <li><strong>Dados técnicos:</strong> endereço IP, navegador e registros de acesso que os nossos provedores de hospedagem geram automaticamente para segurança e funcionamento.</li>
        </ul>
        <p>Não usamos ferramentas de publicidade nem de rastreamento de terceiros.</p>
      </section>

      <section>
        <h2 id="finalidades">3. Para que usamos (e com qual base legal)</h2>
        <ul>
          <li><strong>Prestar o serviço</strong> (mapa, diretório, chat, parcerias, assinatura): execução do contrato com você.</li>
          <li><strong>Cobrar e cumprir obrigações fiscais</strong> (recibos, declarações e notas fiscais): execução do contrato e cumprimento de obrigação legal.</li>
          <li><strong>Segurança e prevenção de fraude</strong> (por exemplo, abuso do código de indicação): legítimo interesse.</li>
          <li><strong>Avisos sobre a conta e a assinatura:</strong> execução do contrato.</li>
          <li><strong>Localização do aparelho:</strong> seu consentimento, dado no navegador a cada uso.</li>
        </ul>
        <p>Não vendemos seus dados.</p>
      </section>

      <section>
        <h2 id="visibilidade">4. Quem vê o quê</h2>
        <ul>
          <li><strong>Visitantes sem conta</strong> veem só as informações públicas do perfil: nome, categoria, descrição, bairro, endereço, horário, ponto no mapa, o que você procura e o benefício que oferece.</li>
          <li><strong>Membros com acesso ativo</strong> veem também telefone, WhatsApp, Instagram e site.</li>
          <li><strong>Mensagens e propostas</strong> são visíveis só para os dois negócios envolvidos.</li>
          <li>Os <strong>administradores</strong> do {COMPANY.brand} podem acessar os dados quando necessário para suporte, segurança ou obrigação legal.</li>
        </ul>
      </section>

      <section>
        <h2 id="operadores">5. Com quem compartilhamos</h2>
        <p>Usamos empresas que processam dados em nosso nome, só para fazer o serviço funcionar:</p>
        <ul>
          <li><strong>Supabase</strong>: banco de dados e login;</li>
          <li><strong>Vercel</strong>: hospedagem do site;</li>
          <li><strong>Stripe</strong>: pagamentos e cobrança recorrente;</li>
          <li><strong>Google</strong>: login com Google, se você escolher essa opção;</li>
          <li><strong>OpenFreeMap / OpenStreetMap</strong>: imagens do mapa (recebem o pedido do seu navegador ao carregar o mapa);</li>
          <li><strong>Photon (Komoot)</strong>: busca de endereços fora de Balneário Camboriú (recebe só o texto buscado, a partir do nosso servidor);</li>
          <li>um <strong>provedor de envio de e-mails</strong>, para os códigos de confirmação e a recuperação de senha.</li>
        </ul>
        <p>
          Alguns desses provedores guardam dados fora do Brasil. Nesses casos, a transferência segue as regras da LGPD, com as garantias contratuais oferecidas por eles. Também podemos compartilhar dados quando a lei ou uma ordem judicial exigir.
        </p>
      </section>

      <section>
        <h2 id="cookies">6. Cookies e armazenamento no navegador</h2>
        <p>
          Usamos apenas cookies e armazenamento local <strong>necessários</strong>: para manter você logado e para lembrar preferências, como já ter visto a animação de abertura. Não usamos cookies de publicidade.
        </p>
      </section>

      <section>
        <h2 id="retencao">7. Por quanto tempo guardamos</h2>
        <p>
          Guardamos os dados enquanto sua conta existir. Se a assinatura acabar, os dados continuam guardados para você poder voltar, a menos que peça a exclusão. Quando a conta é excluída (em Minha conta, a qualquer momento), apagamos os dados, exceto os que a lei manda manter (por exemplo, registros de cobrança e fiscais, e registros de acesso pelo prazo do Marco Civil da Internet).
        </p>
      </section>

      <section>
        <h2 id="direitos">8. Seus direitos</h2>
        <p>Pela LGPD, você pode pedir a qualquer momento:</p>
        <ul>
          <li>confirmação de que tratamos seus dados e acesso a eles;</li>
          <li>correção de dados incompletos ou errados (a maioria você mesmo corrige em <Link href="/painel/meu-negocio">Meu negócio</Link>);</li>
          <li>exclusão da conta e dos dados, e portabilidade (uma cópia dos seus dados). Você mesmo faz as duas coisas em <Link href="/painel/conta">Minha conta</Link>;</li>
          <li>informação sobre com quem compartilhamos seus dados;</li>
          <li>revogação de um consentimento.</li>
        </ul>
        <p>
          Para pedir, <WriteTo />. Respondemos em até 15 dias. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).
        </p>
      </section>

      <section>
        <h2 id="seguranca">9. Segurança</h2>
        <p>
          O acesso aos dados é controlado no próprio banco: cada usuário só consegue ler o que é seu, e toda alteração passa pelo nosso servidor, que confere quem está pedindo. As conexões usam HTTPS. Nenhum sistema é 100% seguro; se houver um incidente que possa trazer risco a você, avisaremos você e a ANPD.
        </p>
      </section>

      <section>
        <h2 id="mudancas">10. Mudanças nesta política</h2>
        <p>Se mudarmos algo importante, avisaremos no site ou por e-mail antes de a mudança valer. A data no topo mostra a última atualização.</p>
      </section>
    </LegalPage>
  );
}
