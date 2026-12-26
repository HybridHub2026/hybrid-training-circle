import type { Language } from "@/i18n/language";

const screens = import.meta.glob<string>("../../assets/features/*.png", {
  eager: true,
  import: "default",
});

export const topics = [
  "partners",
  "training",
  "tickets",
  "races",
  "communities",
  "coaches",
] as const;
type Topic = (typeof topics)[number];

export function featureScreen(topic: Topic, language: Language) {
  return screens[`../../assets/features/${topic}-${language}.png`]!;
}

type Story = {
  label: string;
  question: string;
  highlight: string;
  answer: string;
  alt: string;
};

export const stories = {
  pt: {
    partners: {
      label: "Parceiros de prova",
      question: "Ficaste sem parceiro",
      highlight: "para a prova?",
      answer:
        "Encontra quem também procura parceiro para a tua prova. Filtra por divisão e tipo de dupla ou publica o teu pedido.",
      alt: "Pedidos de atletas à procura de uma dupla para competir no Porto e em Matosinhos",
    },
    training: {
      label: "Treinos",
      question: "Queres treinar,",
      highlight: "mas não tens com quem?",
      answer:
        "Escolhe um treino perto de ti que encaixe no teu horário e no teu nível. Se preferires, cria o teu e convida outros atletas.",
      alt: "Treinos no Porto com horários, nível e vagas disponíveis",
    },
    tickets: {
      label: "Revenda de bilhetes",
      question: "Tens bilhete,",
      highlight: "mas já não podes ir?",
      answer:
        "Anuncia o bilhete sem comissões. A Hybrid Hub liga-te ao comprador. Vocês tratam da venda, do pagamento e da transferência, seguindo as regras da prova.",
      alt: "Bilhetes de provas à venda com data, preço e indicação das regras de transferência",
    },
    races: {
      label: "Calendário de provas",
      question: "Ainda não escolheste",
      highlight: "a próxima prova?",
      answer:
        "Explora o calendário, compara datas e escolhe o teu próximo desafio, de uma meia maratona a uma prova híbrida.",
      alt: "Lista de próximas provas com imagens e datas",
    },
    communities: {
      label: "Comunidades",
      question: "Procuras um grupo",
      highlight: "para treinar contigo?",
      answer:
        "Descobre comunidades na tua zona, vê o que treinam e junta-te a quem partilha a tua paixão pelo desporto.",
      alt: "Comunidades de corrida, HYROX e treino de força no Porto",
    },
    coaches: {
      label: "Coaches",
      question: "Queres evoluir,",
      highlight: "mas não sabes como?",
      answer:
        "Encontra um coach especializado na tua modalidade e escolhe entre acompanhamento online ou presencial.",
      alt: "Perfis de coaches com especialidades, localização e opções de acompanhamento",
    },
  },
  es: {
    partners: {
      label: "Parejas de competición",
      question: "¿Te has quedado sin pareja",
      highlight: "para la prueba?",
      answer:
        "Encuentra a alguien para competir contigo. Filtra las solicitudes por división y tipo de pareja o publica la tuya.",
      alt: "Solicitudes de deportistas que buscan pareja para competir en Madrid y Getafe",
    },
    training: {
      label: "Entrenamientos",
      question: "¿Quieres entrenar,",
      highlight: "pero no tienes con quién?",
      answer:
        "Busca un entrenamiento cerca de ti que se adapte a tu horario y a tu nivel. También puedes crear el tuyo e invitar a otros deportistas.",
      alt: "Entrenamientos en Madrid con horarios, nivel y plazas disponibles",
    },
    tickets: {
      label: "Reventa de entradas",
      question: "¿Tienes una entrada,",
      highlight: "pero ya no puedes ir?",
      answer:
        "Anuncia tu entrada sin comisiones. Hybrid Hub te conecta con el comprador. Os encargáis de la venta, el pago y la transferencia según las normas de la prueba.",
      alt: "Entradas en venta con fecha, precio e información sobre las normas de transferencia",
    },
    races: {
      label: "Calendario de pruebas",
      question: "¿Aún no has elegido",
      highlight: "tu próxima prueba?",
      answer:
        "Consulta el calendario, compara fechas y elige tu próximo reto, desde una media maratón hasta una prueba híbrida.",
      alt: "Próximas pruebas con imágenes y fechas",
    },
    communities: {
      label: "Comunidades",
      question: "¿Buscas un grupo",
      highlight: "con el que entrenar?",
      answer:
        "Descubre comunidades de tu zona, mira cómo entrenan y únete a quienes comparten tu pasión por el deporte.",
      alt: "Comunidades de running, HYROX y entrenamiento de fuerza en Madrid",
    },
    coaches: {
      label: "Entrenadores",
      question: "¿Quieres mejorar,",
      highlight: "pero no sabes por dónde empezar?",
      answer:
        "Encuentra un entrenador especializado en tu deporte y elige si prefieres entrenar en línea o en persona.",
      alt: "Perfiles de entrenadores con especialidades, ubicación y modalidades de entrenamiento",
    },
  },
  en: {
    partners: {
      label: "Race partners",
      question: "Did your race partner",
      highlight: "drop out?",
      answer:
        "Find a teammate for your race. Filter requests by division and doubles category, or post your own.",
      alt: "Athletes in London and Richmond looking for a race partner",
    },
    training: {
      label: "Training",
      question: "Ready to train",
      highlight: "but going solo?",
      answer:
        "Find a nearby session that fits your schedule and experience level. Or set up your own and invite others to join you.",
      alt: "London workouts showing times, difficulty and available spots",
    },
    tickets: {
      label: "Ticket resale",
      question: "Got a ticket",
      highlight: "but can’t make it?",
      answer:
        "Hybrid Hub connects you with a buyer and takes no commission. You handle the sale, payment and transfer together, following the organiser’s rules.",
      alt: "Race tickets for sale with dates, prices and a reminder to check the transfer rules",
    },
    races: {
      label: "Race calendar",
      question: "Still looking for",
      highlight: "your next race?",
      answer:
        "Browse upcoming events, compare dates and pick your next challenge, from a half marathon to a hybrid race.",
      alt: "Upcoming races with photos and dates",
    },
    communities: {
      label: "Communities",
      question: "Looking for a group",
      highlight: "to train with?",
      answer:
        "Explore local communities, see how they train and join people who share your passion for sport.",
      alt: "Running, HYROX and strength training communities in London",
    },
    coaches: {
      label: "Coaches",
      question: "Want to improve",
      highlight: "but unsure where to start?",
      answer:
        "Find a coach who specialises in your sport and choose between online and in-person coaching.",
      alt: "Coach profiles showing specialities, location and coaching options",
    },
  },
} satisfies Record<Language, Record<Topic, Story>>;
