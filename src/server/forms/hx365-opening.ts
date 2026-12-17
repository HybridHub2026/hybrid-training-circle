import { raceDefaults, type GiveawaySettings } from "../../lib/giveaway";

// The initial publication only applies to an empty campaign. Later changes are private admin revisions.
export const initialGiveaway: { from: string; settings: GiveawaySettings } = {
  from: "2026-12-17T00:00",
  settings: {
    ...raceDefaults,
    closing: "2026-12-31T23:59",
    rules: `A Hybrid Hub oferece uma inscrição para uma dupla Open na simulação HX365 de 16 de janeiro de 2027, em Vila Nova de Famalicão. Duas pessoas que ainda não se conhecem vão competir juntas numa das três categorias Open (feminina, masculina ou mista). O prémio é uma única inscrição para duas pessoas.

A participação é individual, gratuita e destinada a pessoas com 18 anos ou mais, disponíveis para a prova e que aceitem competir com alguém que ainda não conhecem. Para participar, segue a Hybrid Hub e a HX365 no Instagram, deixa um gosto na publicação do giveaway, comenta «EU VOU» e envia o formulário. O formulário encerra às 23h59 de 31 de dezembro de 2026, hora de Lisboa. Só conta uma participação por pessoa. Em caso de repetição do email ou da conta de Instagram, considera-se apenas a primeira inscrição.

Indica todas as categorias em que podes e aceitas competir. O sorteio é aleatório entre as participações válidas e deve formar uma dupla de pessoas que ainda não se conhecem e possam competir na mesma categoria. Se a dupla sorteada não cumprir estas condições, o sorteio é repetido. A experiência e o ritmo de corrida não dão vantagem no sorteio.

A 1 de janeiro de 2027, a Hybrid Hub contacta as duas pessoas sorteadas por email para confirmar a disponibilidade e a categoria. A atribuição depende da validação das condições de participação e da elegibilidade da dupla para a prova.

A Hybrid Hub usa os dados para validar as participações, formar a dupla e contactar as pessoas sorteadas. Conserva-os apenas durante o tempo necessário para gerir o giveaway e cumprir as obrigações legais aplicáveis. Para retirar a participação ou exercer os teus direitos, escreve para hybridhubadmin@gmail.com. Consulta a Política de Privacidade da Hybrid Hub.

O Instagram não patrocina nem administra esta iniciativa e não está associado à sua organização.`,
  },
};
