// Sjekker at e-postsignaturene følger reglene for e-post. Kjør med: node --test 'test/*.test.mjs'
// Bruker bare Node sin innebygde testløper, ingen avhengigheter.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { KONTAKT, FARGER } from "../js/kontakt.js";
import { hovedsignatur, kortsignatur, teksthoved, tekstkort, SIGNATURER } from "../js/signatur-mal.js";

const rot = fileURLToPath(new URL("..", import.meta.url));
const alle = [["hovedsignatur", hovedsignatur()], ["kortsignatur", kortsignatur()]];

for (const [navn, html] of alle) {
  test(`${navn}: ingen klasser, skript, stilark eller div`, () => {
    assert.doesNotMatch(html, /\sclass=/i);
    assert.doesNotMatch(html, /<script|<style|<link|<div/i);
    assert.doesNotMatch(html, /javascript:|on\w+=/i);
  });

  test(`${navn}: bygget med tabeller`, () => {
    assert.match(html, /^<table role="presentation" cellpadding="0" cellspacing="0" border="0"/);
    assert.equal((html.match(/<table/g) || []).length, (html.match(/<\/table>/g) || []).length);
    assert.equal((html.match(/<tr>/g) || []).length, (html.match(/<\/tr>/g) || []).length);
  });

  test(`${navn}: bare e-postsikre skrifter`, () => {
    const fonter = [...html.matchAll(/font-family:([^;"]+)/g)].map((m) => m[1]);
    assert.ok(fonter.length > 0);
    for (const f of fonter) assert.equal(f, "Arial,Helvetica,sans-serif");
    assert.doesNotMatch(html, /@font-face|Archivo/);
  });

  test(`${navn}: bare fargene fra nettsiden`, () => {
    const tillatt = new Set(Object.values(FARGER).map((c) => c.toLowerCase()));
    for (const [farge] of html.matchAll(/#[0-9a-f]{3,6}\b/gi)) assert.ok(tillatt.has(farge.toLowerCase()), `ukjent farge ${farge}`);
  });

  test(`${navn}: all kontaktinfo og riktige lenker`, () => {
    for (const verdi of [KONTAKT.mobil, KONTAKT.epost, KONTAKT.nettside]) assert.ok(html.includes(verdi), verdi);
    assert.ok(html.includes('href="tel:+4746964023"'));
    assert.ok(html.includes(`href="mailto:${KONTAKT.epost}"`));
    assert.ok(html.includes(`href="https://${KONTAKT.nettside}"`));
    assert.ok(html.includes(KONTAKT.tittel.toUpperCase()));
  });
}

test("hovedsignatur: portrett fra en offentlig https-adresse, aldri base64 eller lokal fil", () => {
  const html = hovedsignatur();
  const src = html.match(/<img src="([^"]+)"/)[1];
  assert.match(src, /^https:\/\/www\.christianhermansen\.no\//);
  assert.doesNotMatch(html, /data:|file:|base64/i);
  assert.match(html, /<img [^>]*width="120" height="148"/);
  assert.match(html, /alt="Christian Hermansen"/);
});

test("portrettet finnes i prosjektet på samme sti som adressen", () => {
  const sti = rot + new URL(KONTAKT.portrett).pathname.slice(1);
  assert.ok(existsSync(sti), sti);
  assert.ok(statSync(sti).size < 60_000, "bildet bør være lite, det lastes i hver e-post");
});

test("kortsignatur: uten bilde", () => {
  assert.doesNotMatch(kortsignatur(), /<img/);
});

test("ren tekst har all kontaktinfo og ingen HTML", () => {
  for (const tekst of [teksthoved(), tekstkort()]) {
    for (const verdi of [KONTAKT.navn, KONTAKT.tittel, KONTAKT.mobil, KONTAKT.epost, KONTAKT.nettside]) assert.ok(tekst.includes(verdi), verdi);
    assert.doesNotMatch(tekst, /<|&nbsp;/);
  }
});

test("én datakilde: endret kontaktinfo slår gjennom i begge signaturene", () => {
  const annen = { ...KONTAKT, mobil: "+47 400 00 000", epost: "test@eksempel.no" };
  for (const lag of [hovedsignatur, kortsignatur]) {
    const html = lag(annen);
    assert.ok(html.includes("+47 400 00 000") && html.includes('href="tel:+4740000000"'));
    assert.ok(html.includes("test@eksempel.no"));
  }
});

test("verdier med spesialtegn blir trygge i HTML", () => {
  const html = hovedsignatur({ ...KONTAKT, navn: 'Ola "<b>" Nordmann', tittel: "A & B" });
  assert.doesNotMatch(html, /<b>/);
  assert.ok(html.includes("&amp;"));
});

test("siden viser begge signaturene", () => {
  assert.deepEqual(SIGNATURER.map((s) => s.id), ["hoved", "kort"]);
});
