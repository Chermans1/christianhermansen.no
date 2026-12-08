// Lager HTML og ren tekst for e-postsignaturene ut fra js/kontakt.js. Ingen DOM her, så filen kan testes i Node.
//
// Reglene for HTML-en som kopieres, så den ser lik ut i Gmail, Apple Mail og Outlook:
// - bare tabeller for oppsettet (Outlook på Windows tegner med Word og overser padding og bakgrunn på div)
// - all CSS inline, ingen klasser, ingen <style> og ingen JavaScript
// - Arial og Helvetica, som finnes overalt, ingen nettfonter
// - portrettet fra en https-adresse med width og height satt, aldri base64 eller en lokal fil
import { KONTAKT, FARGER } from "./kontakt.js";

const FONT = "font-family:Arial,Helvetica,sans-serif;";
// Outlook på Windows følger line-height bare med denne regelen
const LINJE = "mso-line-height-rule:exactly;";
const TABELL = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';

const vask = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const store = (s) => vask(s.toLocaleUpperCase("nb-NO"));
const telefonlenke = (k) => "tel:" + k.mobil.replace(/[^\d+]/g, "");
const nettlenke = (k) => "https://" + k.nettside;

// Etternavnet står i rødt, som på forsiden: CHRISTIAN / HERMANSEN.
function navnedeler(k) {
  const deler = k.navn.trim().split(/\s+/);
  const etternavn = deler.pop();
  return { fornavn: store(deler.join(" ")), etternavn: store(etternavn) };
}

const lenke = (href, tekst, farge, ekstra = "") =>
  `<a href="${vask(href)}" style="color:${farge};text-decoration:none;${ekstra}">${vask(tekst)}</a>`;

/** Hovedsignaturen: portrett til venstre, rød strek, navn, tittel og kontaktinfo. */
export function hovedsignatur(k = KONTAKT, f = FARGER) {
  const { fornavn, etternavn } = navnedeler(k);
  const fagfelt = k.fagfelt.map(store).join(" // ");
  return `<table ${TABELL} style="border-collapse:collapse;background-color:${f.hvit};">` +
    `<tr>` +
    `<td valign="middle" style="padding:0 16px 0 0;vertical-align:middle;">` +
      `<img src="${vask(k.portrett)}" width="${k.portrettBredde}" height="${k.portrettHoyde}" alt="${vask(k.navn)}" ` +
      `style="display:block;border:0;outline:none;width:${k.portrettBredde}px;height:${k.portrettHoyde}px;">` +
    `</td>` +
    `<td valign="middle" style="border-left:3px solid ${f.rod};padding:8px 0 8px 14px;vertical-align:middle;">` +
      `<table ${TABELL} style="border-collapse:collapse;">` +
        `<tr><td style="${FONT}${LINJE}font-size:11px;line-height:14px;font-weight:bold;color:${f.rod};padding:0 0 4px 0;">` +
          `///// &nbsp;${fagfelt}</td></tr>` +
        `<tr><td style="${FONT}${LINJE}font-size:24px;line-height:25px;font-weight:bold;color:${f.svart};padding:0;">` +
          `${fornavn}<br><span style="color:${f.rod};">${etternavn}.</span></td></tr>` +
        `<tr><td style="padding:6px 0 5px 0;">` +
          `<table ${TABELL} style="border-collapse:collapse;"><tr>` +
            `<td bgcolor="${f.rod}" style="${FONT}${LINJE}background-color:${f.rod};padding:3px 5px;font-size:11px;line-height:13px;font-weight:bold;color:${f.hvit};">` +
              `${store(k.tittel)}</td>` +
          `</tr></table>` +
        `</td></tr>` +
        `<tr><td style="${FONT}${LINJE}font-size:12px;line-height:18px;color:${f.svart};padding:3px 0 0 0;">` +
          lenke(telefonlenke(k), k.mobil, f.svart) + `<br>` +
          lenke("mailto:" + k.epost, k.epost, f.svart) + `<br>` +
          lenke(nettlenke(k), k.nettside, f.rod, "font-weight:bold;") +
        `</td></tr>` +
      `</table>` +
    `</td>` +
    `</tr></table>`;
}

/** Den korte signaturen til svar: rød strek, navn på én linje og kontaktinfo. */
export function kortsignatur(k = KONTAKT, f = FARGER) {
  const { fornavn, etternavn } = navnedeler(k);
  return `<table ${TABELL} style="border-collapse:collapse;">` +
    `<tr><td style="border-left:3px solid ${f.rod};padding:4px 10px;">` +
      `<table ${TABELL} style="border-collapse:collapse;">` +
        `<tr><td style="${FONT}${LINJE}font-size:16px;line-height:20px;font-weight:bold;color:${f.svart};">` +
          `${fornavn} <span style="color:${f.rod};">${etternavn}.</span></td></tr>` +
        `<tr><td style="${FONT}${LINJE}font-size:11px;line-height:15px;color:${f.gra};">${store(k.tittel)}</td></tr>` +
        `<tr><td style="${FONT}${LINJE}font-size:12px;line-height:20px;color:${f.svart};">` +
          lenke(telefonlenke(k), k.mobil, f.svart) + ` &nbsp;//&nbsp; ` +
          lenke(nettlenke(k), k.nettside, f.rod) + `<br>` +
          lenke("mailto:" + k.epost, k.epost, f.svart) +
        `</td></tr>` +
      `</table>` +
    `</td></tr>` +
    `</table>`;
}

/** Ren tekst, brukt når e-postprogrammet ikke tar imot formatert innhold. */
export function teksthoved(k = KONTAKT) {
  return [k.navn, k.tittel, k.mobil, k.epost, k.nettside].join("\n");
}

export function tekstkort(k = KONTAKT) {
  return [`${k.navn} · ${k.tittel}`, `${k.mobil} // ${k.nettside}`, k.epost].join("\n");
}

export const SIGNATURER = [
  { id: "hoved", tittel: "Hovedsignatur", om: "Til nye e-poster. Med portrett.", html: hovedsignatur, tekst: teksthoved },
  { id: "kort", tittel: "Kort svarsignatur", om: "Til svar og videresendinger. Uten bilde.", html: kortsignatur, tekst: tekstkort },
];
