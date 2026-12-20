# 005 – Tehnični načrt

Specifikacija: [spec.md](spec.md). Uporabimo že naložena `Experiment` in `ExperimentResults`.
Zagone povežemo po `id` in `zagonId`, saj rezultati vsebujejo samo uspešno zaključene zagone.

## Oblika datotek

- JSON (`eksperiment-<id>.json`): obstoječa oblika `Experiment` z dodanima poljema `odlocitve` in
  `vrednosti` pri vsakem zagonu (prazna seznama, če rezultat zagona manjka). Števila, logične in `null`
  vrednosti ohranimo, vsebino zamaknemo za dve mesti.
- CSV (`eksperiment-<id>.csv`): glava in vrstice z ločilom vejica, prelomi CRLF, BOM UTF-8. Parametri in
  metrike so ponovljeni v vsaki vrstici; `instrumenti` vsebuje seznam izbranih tickerjev v obliki JSON.
  Donosi in delež pravilnih so v odstotkih, kapital in vrednosti v evrih. Stolpec `donos` pomeni donos
  instrumenta, `donosModela` donos zagona. Vrstica zagona brez odločitev ohrani status, napako in metrike.
  Besedilna polja, ki bi jih preglednica lahko razumela kot formulo, dobijo predpono apostrof.

Stolpci CSV po vrstnem redu:

`eksperimentId, statusEksperimenta, ustvarjen, odlocitveniDatum, letaZgodovine, konecVrednotenja, kapital,
instrumenti, zagonId, modelId, model, placljiv, statusZagona, napaka, koncnaVrednost, zasluzek, donosModela,
cagr, delezPravilnih, stockId, instrument, imeInstrumenta, oznaka, odlocitev, utemeljitev, donos, pravilna`.

## Frontend

| Datoteka | Naloga |
|---|---|
| `utils/izvoz.ts` | Čisti funkciji za JSON in CSV, združevanje zagonov, ubežanje CSV. |
| `utils/izvoz.test.ts` | Testi obeh formatov, manjkajoči rezultati, povezovanje po ID, posebni znaki in tipi. |
| `pages/ExperimentPage.tsx` | Gumba pri končanem eksperimentu, prenos prek `Blob` in začasnega URL-ja. |
| `pages/Experiment.css` | Slog gumba po ADR 0009. |
| `e2e/06-izvoz.spec.ts` | Preverjanje vidnosti gumbov in prenosa obeh datotek. |

## Preverjanje

V frontendu poženemo `npm run lint`, `npm test`, `npm run coverage` in `npm run build` ter preverimo
gumbe in prenosa v brskalniku. Uporabimo izolirane podatke brez pravih klicev modelov (ADR 0013).
