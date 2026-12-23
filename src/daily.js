// Conteúdo do dia: lista fixa no aparelho, troca a cada dia. Dicas gerais, sem aconselhamento financeiro.
export const DAILY = [
  ["Guarde a nota fiscal assim que comprar: a foto leva 10 segundos.", "Fotografe uma nota e cadastre a garantia."],
  ["Assinatura esquecida é dinheiro saindo sem você ver.", "Revise uma assinatura: você usou este mês?"],
  ["Gasto anotado na hora não se esquece.", "Anote o último gasto que você fez."],
  ["Conta paga em atraso costuma ter multa e juros.", "Veja o que vence nos próximos 7 dias."],
  ["Documento vencido dá dor de cabeça na pior hora.", "Confira a validade da sua CNH ou RG."],
  ["Uma tarefa pequena feita hoje não vira problema amanhã.", "Conclua a tarefa mais curta da lista."],
  ["Saber quanto sobra no mês ajuda a decidir com calma.", "Abra Dinheiro e confira a sobra do mês."],
  ["Remédio de uso contínuo pede receita em dia.", "Anote quando a próxima receita vence."],
  ["Pet também tem calendário.", "Cadastre a próxima vacina ou vermífugo."],
  ["Seguro vencido só faz falta quando é tarde.", "Confira a data do seguro na apólice."],
  ["Compromisso com horário marcado é mais difícil de furar.", "Coloque horário em uma tarefa."],
  ["Backup protege o que você anotou.", "Exporte um backup ou entre na sua conta em Ajustes."],
  ["Comparar o mês com o anterior mostra para onde o dinheiro foi.", "Volte um mês em Dinheiro e compare."],
  ["Planejar o dia leva um minuto.", "Escolha as 3 coisas mais importantes de hoje."],
];
export const dailyFor = (date = new Date()) =>
  DAILY[Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 864e5) % DAILY.length];
