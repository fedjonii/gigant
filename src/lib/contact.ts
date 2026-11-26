// Potvrđeni Gigant kontakt podaci (izvor: gigant.ba, podnožje stranice).
// WhatsApp i Viber linkovi se grade iz istog broja; Gigant još nije potvrdio da su ti kanali aktivni.
export const CONTACT = {
  phoneDisplay: "+387 61 391 301",
  phoneTel: "+38761391301",
  email: "info@gigant.ba",
  address: "Džemala Bijedića 135, 71 000 Sarajevo",
};

export function inquiryLinks(title: string, url?: string) {
  const text = `Zdravo, zanima me oglas: ${title}${url ? ` (${url})` : ""}`;
  return {
    tel: `tel:${CONTACT.phoneTel}`,
    email: `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Upit: ${title}`)}&body=${encodeURIComponent(text)}`,
    whatsapp: `https://wa.me/${CONTACT.phoneTel.replace("+", "")}?text=${encodeURIComponent(text)}`,
    viber: `viber://chat?number=${encodeURIComponent(CONTACT.phoneTel)}`,
  };
}
