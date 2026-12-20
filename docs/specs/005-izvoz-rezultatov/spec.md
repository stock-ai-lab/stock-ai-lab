# 005 – Izvoz rezultatov (US-15, F14)

## Zgodba

Kot raziskovalec želim izvoziti podatke eksperimenta v JSON ali CSV, da jih lahko analiziram v svojih orodjih.
Trenutno so parametri, metrike in odločitve že prikazani na strani eksperimenta (US-08).

## Sprejemni kriteriji

| Št. | Kriterij |
|---|---|
| K1 | Na strani eksperimenta s statusom `KONCANO` sta gumba »Izvozi JSON« in »Izvozi CSV«. Omogočena sta, ko so naloženi rezultati eksperimenta iz naslova strani. |
| K2 | JSON vsebuje parametre, instrumente, vse zagone z metrikami, odločitvami in utemeljitvami ter razpoložljive krivulje vrednosti portfelja. |
| K3 | CSV vsebuje eno vrstico na odločitev (model, instrument, odločitev, utemeljitev, donos, pravilnost) z dodanimi parametri in metrikami zagona. Zagon brez odločitev ima eno vrstico s praznimi polji odločitve. |
| K4 | Datoteki sta v UTF-8, CSV ima BOM. Vejice, narekovaji in prelomi vrstic v poljih CSV so pravilno ubežani. Manjkajoče vrednosti so prazne, `0` in `false` sta ohranjena. |
| K5 | Prenos poteka v brskalniku iz obstoječih podatkov, brez novih odvisnosti. Gradnja datotek je čista funkcija s testi v `utils/izvoz.test.ts`. |
| K6 | Gumba uporabljata navaden CSS po ADR 0009. Lint, testi in gradnja frontenda uspejo. |

## Izven obsega

Izvoz več eksperimentov hkrati, nove poizvedbe ali endpointi in drugi formati datotek.
