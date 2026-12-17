export const categories = {
  men: "Open masculina",
  women: "Open feminina",
  proMen: "Pro masculina",
  proWomen: "Pro feminina",
  mixed: "Mista",
} as const;
export type Category = keyof typeof categories;
export const categoryKeys = Object.keys(categories) as Category[];
export const levels = { new: "Iniciante", intermediate: "Intermédio", advanced: "Avançado" };
export const paces = {
  under5: "Menos de 5:00 min/km",
  five: "5:00 – 5:59 min/km",
  six: "6:00 – 6:59 min/km",
  seven: "7:00 min/km ou mais",
  unknown: "Ainda não sei",
};

export type GiveawaySettings = {
  location: string;
  eventDate: string;
  closing: string;
  categories: Category[];
  post: string;
  rules: string;
};

export type Giveaway = {
  state: "pending" | "open" | "closed";
  revision: number;
  settings: GiveawaySettings | null;
};

export type GiveawayEntry = {
  number: number;
  name: string;
  email: string;
  instagram: string;
  age: number;
  categories: Category[];
  previous: boolean;
  level: keyof typeof levels;
  pace: keyof typeof paces;
  created: number;
  revision: number;
};

export type GiveawayAdmin = Giveaway & {
  total: number;
  entries: GiveawayEntry[];
};

// Compare wall-clock minutes in Lisbon, independent of the browser and worker time zones.
export function lisbonMinute(now: number) {
  const format = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Lisbon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  return format.format(now).replace(" ", "T");
}

export const raceDefaults: GiveawaySettings = {
  location: "Rua da Economia 297, Pavilhão F, Vilarinho das Cambas, Vila Nova de Famalicão",
  eventDate: "2027-01-16",
  closing: "",
  categories: [],
  post: "",
  rules: "",
};
