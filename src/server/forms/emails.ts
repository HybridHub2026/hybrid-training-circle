import { isPartner } from "./partners";
import { launchOfferCopy } from "../../i18n/launch-offer";
import type { CampaignMail } from "./campaign";
export type FormLanguage = "pt" | "es" | "en";
export type FormKind = "launch" | "contact";
export type RecipientKind = "user" | "admin";

export interface Submission {
  id: string;
  kind: FormKind | "giveaway";
  language: FormLanguage;
  email: string;
  name: string;
  subject: string;
  message: string;
  consent_text: string;
  request_hash: string;
  created_at: number;
}

const copy = {
  pt: {
    hello: "Olá",
    giveawaySubject: "Hybrid Hub × HX365 — recebemos a tua participação!",
    giveaway: [
      "Obrigado por participares no giveaway da Hybrid Hub com a HX365!",
      "Já recebemos o teu formulário. Quem sabe se a pessoa que vai cruzar a meta contigo é alguém que ainda não conheces?",
      "Se o teu nome sair no sorteio, vamos contactar-te por email para confirmar a tua disponibilidade e a categoria da dupla.",
      "Boa sorte e bons treinos!",
    ],
    launchSubject: "Hybrid Hub — inscrição confirmada",
    launch: "Recebemos a tua inscrição para o aviso de lançamento da app Hybrid Hub. Obrigado por fazeres parte deste início! Vamos enviar-te um email quando a app estiver disponível.",
    contactSubject: "Hybrid Hub — recebemos a tua mensagem",
    contact: "Obrigado por entrares em contacto com a Hybrid Hub. Recebemos a tua mensagem e vamos responder-te assim que possível.",
    reply: "Se precisares de falar connosco, basta responder a este email.",
    unsubscribe: "Se já não quiseres receber o aviso de lançamento, responde a este email a pedir a remoção da tua inscrição.",
    launchConsent: "Quero receber por email o aviso de lançamento da Hybrid Hub. Posso cancelar a qualquer momento por resposta ao email.",
    contactConsent: "Li a Política de Privacidade e compreendo que os meus dados serão utilizados para responder ao meu contacto.",
    privacy: "Política de Privacidade",
  },
  es: {
    hello: "Hola",
    giveawaySubject: "Hybrid Hub × HX365 — ¡hemos recibido tu participación!",
    giveaway: [
      "¡Gracias por participar en el sorteo de Hybrid Hub y HX365!",
      "Ya hemos recibido tu formulario. ¿Te imaginas cruzar la meta con alguien a quien todavía no conoces?",
      "Si sale tu nombre en el sorteo, te escribiremos por correo electrónico para confirmar tu disponibilidad y la categoría de tu pareja de competición.",
      "¡Mucha suerte y que disfrutes de los entrenamientos!",
    ],
    launchSubject: "Hybrid Hub — inscripción confirmada",
    launch: "Hemos recibido tu inscripción para el aviso de lanzamiento de la app Hybrid Hub. ¡Gracias por acompañarnos desde el principio! Te enviaremos un correo electrónico cuando la app esté disponible.",
    contactSubject: "Hybrid Hub — hemos recibido tu mensaje",
    contact: "Gracias por ponerte en contacto con Hybrid Hub. Hemos recibido tu mensaje y te responderemos lo antes posible.",
    reply: "Si necesitas hablar con nosotros, responde a este correo electrónico.",
    unsubscribe: "Si ya no quieres recibir el aviso de lanzamiento, responde a este correo electrónico para pedir que eliminemos tu inscripción.",
    launchConsent: "Quiero recibir por correo electrónico el aviso de lanzamiento de Hybrid Hub. Puedo cancelar en cualquier momento respondiendo al correo electrónico.",
    contactConsent: "He leído la Política de Privacidad y entiendo que mis datos se utilizarán para responder a mi consulta.",
    privacy: "Política de Privacidad",
  },
  en: {
    hello: "Hi",
    giveawaySubject: "Hybrid Hub × HX365 — we’ve received your entry!",
    giveaway: [
      "Thanks for entering the Hybrid Hub × HX365 giveaway!",
      "We’ve received your form. Imagine crossing the finish line with a teammate you haven’t met yet!",
      "If we draw your name, we’ll email you to confirm your availability and your team’s category.",
      "Good luck and happy training!",
    ],
    launchSubject: "Hybrid Hub — you're on the launch list",
    launch: "We've received your request to hear about the Hybrid Hub app launch. Thanks for being part of it from the start! We'll email you when the app is available.",
    contactSubject: "Hybrid Hub — we've received your message",
    contact: "Thanks for getting in touch with Hybrid Hub. We've received your message and will get back to you as soon as possible.",
    reply: "If you need to get in touch, just reply to this email.",
    unsubscribe: "If you no longer want the launch notification, reply to this email to ask us to remove your sign-up.",
    launchConsent: "I want to receive the Hybrid Hub launch notification by email. I can unsubscribe at any time by replying to the email.",
    contactConsent: "I have read the Privacy Policy and understand that my data will be used to respond to my enquiry.",
    privacy: "Privacy Policy",
  },
} as const;

export function consentText(kind: FormKind, language: FormLanguage) {
  return copy[language][kind === "launch" ? "launchConsent" : "contactConsent"];
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);
}

export function makeEmail(submission: Submission, recipient: RecipientKind, senderEmail: string, adminEmail: string, offer?:CampaignMail) {
  const { kind, email, name } = submission;
  const language=offer?.code ? offer.language : submission.language;
  const text = copy[language];
  const partner = kind === "contact" && isPartner(submission.subject);
  const partnerReply = {
    pt: "Obrigado por quereres fazer parte da Hybrid Hub. Recebemos a tua manifestação de interesse e vamos contactar-te para conhecer melhor o teu projeto e combinar os próximos passos. A app está em preparação. Nenhum perfil será publicado sem a tua confirmação.",
    es: "Gracias por querer formar parte de Hybrid Hub. Hemos recibido tu solicitud de participación y te contactaremos para conocer mejor tu proyecto y acordar los próximos pasos. La app está en preparación. No publicaremos ningún perfil sin tu confirmación.",
    en: "Thanks for wanting to be part of Hybrid Hub. We've received your expression of interest and will get in touch to learn more about what you do and agree on the next steps. The app is in development. We won't publish a profile without your confirmation.",
  };
  const prefix = language === "pt" ? "" : `/${language}`;
  const privacyUrl = `https://hybridhub.pt${prefix}/privacidade`;
  const campaign=launchOfferCopy[language];
  const date=(value:number)=>new Intl.DateTimeFormat({pt:"pt-PT",es:"es-ES",en:"en-GB"}[language],{dateStyle:"long",timeZone:"Europe/Lisbon"}).format(value);
  const offerParagraphs: string[]=[];
  if (offer) {
    if (!offer.code) offerParagraphs.push(campaign.noOffer);
    else if (offer.launchedAt!==null && Date.now()>=offer.launchedAt+60*86400000) offerParagraphs.push(campaign.expired);
    else {
      offerParagraphs.push(campaign.reserved,`${campaign.code}: ${offer.code}`,campaign.mailTerms);
      if (offer.launchedAt===null) offerParagraphs.push(campaign.waiting);
      else offerParagraphs.push(Date.now()>=offer.launchedAt ? campaign.opened : `${campaign.opens} ${date(offer.launchedAt)}.`,`${campaign.expires} ${date(offer.launchedAt+60*86400000)}.`,campaign.redeem);
    }
  }
  const firstName = name.split(/\s+/, 1)[0];
  const greetingName = kind === "giveaway" ? (/^[\p{L}\p{M}’'-]+$/u.test(firstName) ? firstName : "") : name;
  const paragraphs = recipient === "user" ? [
    `${text.hello}${greetingName ? ` ${greetingName}` : ""},`,
    ...(offer?.opening ? [] : kind === "giveaway" ? text.giveaway : [partner ? partnerReply[language] : text[kind]]),
    ...offerParagraphs,
    text.reply,
    ...(kind === "launch" ? [offer ? campaign.unsubscribe : text.unsubscribe] : []),
    "Hybrid Hub · TRAIN • CONNECT • COMPETE",
  ] : [
    kind === "launch" ? "Nova inscrição para o aviso de lançamento da app." : "Nova mensagem recebida pelo site.",
    `Email: ${email}`,
    ...(name ? [`Nome: ${name}`] : []),
    `Idioma: ${language.toUpperCase()}`,
    ...(kind !== "launch" ? [`Assunto: ${submission.subject}`, `Mensagem:\n${submission.message}`] : []),
    `Recebido em: ${new Date(submission.created_at).toISOString()}`,
    `Referência: ${submission.id}`,
    `Registo de consentimento/privacidade: ${submission.consent_text}`,
    ...offerParagraphs,
    ...(offer?.code ? [`Consentimento da campanha: ${campaign.consent}`] : []),
    ...(kind === "launch" || partner ? ["Consultar a área privada: https://hybridhub.pt/inscritos"] : []),
  ];
  const adminSubject = kind === "giveaway" ? "nova participação no giveaway HX365"
    : partner ? "novo interesse: coaches e comunidades" : kind === "launch" ? "nova inscrição" : "novo contacto";
  const subject = recipient === "user" ? (offer?.opening ? {pt:"Hybrid Hub — já podes utilizar a tua oferta",es:"Hybrid Hub — ya puedes utilizar tu regalo",en:"Hybrid Hub — your gift offer is ready to use"}[language] : partner ? { pt: "Hybrid Hub — recebemos o teu interesse", es: "Hybrid Hub — hemos recibido tu solicitud", en: "Hybrid Hub — thanks for your interest" }[language] : text[`${kind}Subject`]) : `Hybrid Hub — ${adminSubject}`;
  const body = paragraphs.map(paragraph => `<p style="margin:0 0 18px;line-height:1.6">${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`).join("");
  return {
    sender: { email: senderEmail, name: "Hybrid Hub" },
    to: [{ email: recipient === "user" ? email : adminEmail }],
    replyTo: { email: recipient === "user" ? adminEmail : email },
    subject,
    textContent: `${paragraphs.join("\n\n")}\n\n${text.privacy}: ${privacyUrl}`,
    htmlContent: `<!doctype html><html lang="${language}"><body style="margin:0;background:#f5f5f5;font-family:Arial,sans-serif;color:#161616"><div style="max-width:600px;margin:24px auto;background:#fff;padding:28px;border-top:5px solid #f5c518"><h1 style="font-size:22px;margin:0 0 24px">HYBRID HUB</h1>${body}<p style="font-size:12px"><a href="${privacyUrl}" style="color:#444">${text.privacy}</a></p></div></body></html>`,
    tags: ["hybridhub", kind, language, recipient],
  };
}
