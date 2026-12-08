// Kontaktinformasjonen til e-postsignaturene på /signatur. Endre her, så følger begge signaturene med.
// Portrettet må ligge på en offentlig https-adresse. www er hoveddomenet; adressen uten www sender videre,
// og noen e-postprogrammer viser ikke bilder som sendes videre.
export const KONTAKT = {
  navn: "Christian Hermansen",
  tittel: "Fullstack-utvikler",
  fagfelt: ["Nettsider", "Apper", "Verktøy"],
  mobil: "+47 469 64 023",
  epost: "epost@christianhermansen.no",
  nettside: "christianhermansen.no",
  portrett: "https://www.christianhermansen.no/media/signatur/signatur-portrett.jpg",
  portrettBredde: 120,
  portrettHoyde: 148, // bildet er 320 x 394 px, vist i 120 px bredde
};

// Fargene fra nettsiden (css/enkel.css). Rødt #e3242b har kontrast 4,6:1 mot hvitt, nok også for liten tekst.
export const FARGER = { rod: "#e3242b", svart: "#111111", gra: "#5a5a5a", hvit: "#ffffff" };
