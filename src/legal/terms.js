// ─────────────────────────────────────────────────────────────────
// Termos e Condições de Uso — Vence
//
// IMPORTANTE: isto é um modelo/rascunho. Os campos entre colchetes
// (ex: [NOME DA EMPRESA]) precisam ser preenchidos com os dados reais
// antes de publicar o app. Recomenda-se revisão por um advogado antes
// do lançamento, especialmente sobre LGPD, relação de consumo (CDC) e
// a natureza exata do serviço prestado.
// ─────────────────────────────────────────────────────────────────

export const TERMS_VERSION = "2.5";
export const TERMS_UPDATED_AT = "2026-12-24";

export const TERMS_SECTIONS = [
  {
    title: "1. Aceitação dos termos",
    body: `Ao instalar ou utilizar o aplicativo Vence ("Aplicativo"), você concorda integralmente com estes Termos e Condições de Uso ("Termos") e com a Política de Privacidade aqui descrita. Se não concorda com qualquer parte, não deve utilizar o Aplicativo.

Idade mínima: o Aplicativo é destinado exclusivamente a maiores de 18 anos. Ele não é direcionado a crianças nem a adolescentes. Perguntamos o mês e o ano de nascimento no primeiro acesso; são usados só nessa conferência, não são salvos nem enviados. Se identificarmos conta ou participação no ranking de pessoa menor de 18 anos, os dados no servidor serão apagados. Pais ou responsáveis podem pedir a exclusão pelo contato da Seção 8.

O Aplicativo é oferecido por [NOME DA EMPRESA], inscrita no CNPJ [CNPJ], ("Empresa"), incluindo seus sócios, administradores, funcionários, prepostos e parceiros comerciais (em conjunto, "Criadores").`,
  },
  {
    title: "2. O que o Vence faz (e o que não faz)",
    body: `O Vence é um lembrete pessoal. Ele avisa sobre datas que o próprio usuário digitou: garantias, assinaturas recorrentes e outros prazos ("Prazos").

O Vence NÃO é: fonte oficial de informação, assistência técnica, consultor financeiro, contábil ou jurídico, nem qualquer forma de aconselhamento profissional. Ele não consulta bancos, lojas, seguradoras ou órgãos públicos, e não calcula impostos, multas ou valores devidos.

Confira sempre o documento oficial (nota fiscal, termo de garantia, apólice, fatura, guia ou site do órgão responsável). Em caso de divergência, vale o documento oficial.`,
  },
  {
    title: "3. Notificações e limitações técnicas",
    body: `Os lembretes dependem de fatores fora do nosso controle, como permissões concedidas pelo usuário, configurações do sistema operacional, economia de bateria e do próprio aparelho estar ligado. Não garantimos a entrega pontual ou integral de nenhuma notificação, e não nos responsabilizamos por prejuízos decorrentes de vencimentos perdidos, garantias expiradas ou cobranças não canceladas a tempo, ainda que a informação tenha sido cadastrada corretamente.

O uso do Aplicativo não substitui o acompanhamento direto de contratos, apólices, faturas e prazos legais pelo próprio usuário.`,
  },
  {
    title: "4. Proteção de dados pessoais (LGPD)",
    body: `Tratamos dados em conformidade com a Lei nº 13.709/2018 (LGPD).

Onde ficam seus dados: no seu aparelho. Sem conta, os itens que você digita (nome do produto, serviço, prazo ou tarefa, contas, gastos e ganhos, datas, valores, observações) não são enviados à Empresa nem a terceiros.

Conta e cópia na nuvem (opcional): se você criar uma conta, seu e-mail e senha são tratados pelo Google Firebase Authentication, e os itens (sem as fotos de notas) são guardados no Google Firestore, em servidores que podem estar fora do Brasil. A Empresa, como administradora do projeto, tem acesso técnico a esses dados e só os usa para prestar o serviço. Você pode excluir a conta e a cópia em Ajustes ("Excluir minha conta").

Finalidade: calcular vencimentos e exibir alertas no próprio aparelho. Não há anúncios, venda de dados nem criação de perfil para publicidade.

Ranking com amigos (opcional): somente se você ativar, enviamos ao nosso servidor o apelido que você escolher, seu XP e sua sequência de dias, junto com um código de convite. Nada sobre suas garantias, assinaturas, prazos, valores ou fotos é enviado. Quem tiver seu código pode entrar no seu ranking sem pedir sua aprovação; pessoas que usam seu código ou que você adiciona veem esse apelido, XP e sequência. Você pode sair a qualquer momento no próprio ranking ("Sair e apagar meus dados do ranking"), e tudo isso é apagado do servidor. Não escolha como apelido seu nome completo nem dados pessoais.

Seus direitos: você controla seus dados. Em Ajustes é possível exportar uma cópia (backup), restaurá-la e apagar tudo a qualquer momento. Desinstalar o Aplicativo ou limpar os dados do navegador também apaga as informações, salvo a cópia na nuvem de quem tem conta.

Modo família (opcional): o que você anota dentro da Família (tarefas, contas, valores, datas e seu nome) fica no nosso servidor (Cloudflare) e é visto pelos membros conforme as permissões definidas por quem criou a família. Essa pessoa vê o nome e o e-mail de cada membro e pode suspender, bloquear, remover ou limitar o acesso. Seus itens pessoais não são compartilhados. Excluir a família apaga a lista e os acessos; sair apaga sua participação, mas o que você adicionou continua na lista até a família apagar. Envie convites apenas a pessoas maiores de 18 anos.

Avisos com o aplicativo fechado (opcional): se você ativar, nosso servidor (Cloudflare) guarda os horários dos próximos avisos e o endereço técnico de notificação do seu aparelho, fornecido pela Apple, Google, Mozilla ou Microsoft. O nome e o conteúdo dos seus itens não são enviados para isso. Se você também marcar o aviso por e-mail, guardamos seu e-mail e o enviamos por meio do serviço Resend, sem mostrar o conteúdo do lembrete. "Apagar tudo" remove esses dados; aparelhos sem uso por 180 dias são apagados automaticamente.

Planos pagos: se houver plano pago, a cobrança é feita pela App Store ou pelo Google Play. A Empresa não recebe nem armazena dados de cartão.

Dúvidas sobre privacidade podem ser enviadas ao contato da Seção 8.`,
  },
  {
    title: "5. Propriedade intelectual",
    body: `O Aplicativo, seu código-fonte, design, interface, identidade visual, nome "Vence", logotipo, estrutura de funcionalidades e toda a tecnologia nele empregada são de propriedade exclusiva da Empresa e/ou de seus licenciadores, protegidos pela Lei nº 9.610/1998 (Direitos Autorais) e pela Lei nº 9.279/1996 (Propriedade Industrial), conforme aplicável.

É concedida ao usuário uma licença limitada, pessoal, não exclusiva, intransferível e revogável de uso do Aplicativo, exclusivamente para fins pessoais e não comerciais.

É expressamente proibido, sem autorização prévia e por escrito da Empresa: copiar, reproduzir, modificar, criar obras derivadas, fazer engenharia reversa, descompilar, distribuir, sublicenciar, vender ou explorar comercialmente qualquer parte do Aplicativo ou de sua tecnologia.

Os dados que você insere (seus itens, prazos e valores) continuam sendo seus; a Empresa não reivindica propriedade sobre o conteúdo inserido pelo usuário, apenas o direito de processá-lo para fornecer o serviço.`,
  },
  {
    title: "6. Limitação de responsabilidade",
    body: `Na máxima extensão permitida pela lei aplicável, a Empresa, seus sócios, administradores, funcionários e parceiros não serão responsáveis por:

(a) danos diretos, indiretos, incidentais, lucros cessantes ou danos morais decorrentes do uso ou da impossibilidade de uso do Aplicativo;
(b) decisões tomadas pelo usuário com base nos alertas de vencimento ou em datas digitadas incorretamente;
(c) falhas, indisponibilidades ou atrasos causados por terceiros (ex: sistema operacional, lojas de aplicativos, serviços de notificação);
(d) perda de dados armazenados localmente no aparelho do usuário, inclusive quando não houver backup.

O Aplicativo é fornecido "como está" e "conforme disponível", sem garantias de qualquer tipo, expressas ou implícitas, de adequação a uma finalidade específica ou de ausência de erros.`,
  },
  {
    title: "7. Alterações destes Termos",
    body: `A Empresa pode alterar estes Termos a qualquer momento, para refletir mudanças no Aplicativo, na legislação aplicável ou em suas práticas. Alterações relevantes serão comunicadas dentro do próprio Aplicativo, e a continuidade do uso após a comunicação será considerada aceite dos novos Termos. Recomenda-se a revisão periódica desta página.`,
  },
  {
    title: "8. Lei aplicável, foro e contato",
    body: `Estes Termos são regidos pelas leis da República Federativa do Brasil. Fica eleito o foro da comarca de [CIDADE/UF] para dirimir quaisquer controvérsias, com renúncia a qualquer outro, por mais privilegiado que seja.

Dúvidas, solicitações relacionadas a dados pessoais ou exercício de direitos previstos na LGPD podem ser encaminhadas para: [E-MAIL DE CONTATO / ENCARREGADO DE DADOS (DPO)].`,
  },
];
