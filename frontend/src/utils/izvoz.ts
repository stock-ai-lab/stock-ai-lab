import type { Experiment, ExperimentResults } from '../types/types';

function zdruzi(exp: Experiment, rezultati: ExperimentResults) {
  if (exp.id !== rezultati.eksperimentId) {
    throw new Error('Rezultati pripadajo drugemu eksperimentu.');
  }
  const poZagonu = new Map(rezultati.zagoni.map(z => [z.zagonId, z]));
  return {
    ...exp,
    zagoni: exp.zagoni.map(z => ({
      ...z,
      odlocitve: poZagonu.get(z.id)?.odlocitve ?? [],
      vrednosti: poZagonu.get(z.id)?.vrednosti ?? [],
    })),
  };
}

export function zgradiJson(exp: Experiment, rezultati: ExperimentResults): string {
  return JSON.stringify(zdruzi(exp, rezultati), null, 2);
}

const STOLPCI = [
  'eksperimentId', 'statusEksperimenta', 'ustvarjen', 'odlocitveniDatum', 'letaZgodovine', 'konecVrednotenja',
  'kapital', 'instrumenti', 'zagonId', 'modelId', 'model', 'placljiv', 'statusZagona', 'napaka',
  'koncnaVrednost', 'zasluzek', 'donosModela', 'cagr', 'delezPravilnih', 'stockId', 'instrument',
  'imeInstrumenta', 'oznaka', 'odlocitev', 'utemeljitev', 'donos', 'pravilna',
] as const;

function ubezi(vrednost: string | number | boolean | null | undefined): string {
  let besedilo = String(vrednost ?? '');
  // Besedilo modela ali instrumenta ne sme postati formula v preglednici.
  if (typeof vrednost === 'string' && /^\s*[=+\-@]|^[\t\r\n]/.test(besedilo)) {
    besedilo = "'" + besedilo;
  }
  return /[,"\r\n]/.test(besedilo) ? `"${besedilo.replaceAll('"', '""')}"` : besedilo;
}

export function zgradiCsv(exp: Experiment, rezultati: ExperimentResults): string {
  const { zagoni } = zdruzi(exp, rezultati);
  const parametri = {
    eksperimentId: exp.id,
    statusEksperimenta: exp.status,
    ustvarjen: exp.ustvarjen,
    odlocitveniDatum: exp.odlocitveniDatum,
    letaZgodovine: exp.letaZgodovine,
    konecVrednotenja: exp.konecVrednotenja,
    kapital: exp.kapital,
    instrumenti: JSON.stringify(exp.instrumenti.map(i => i.ticker)),
  };
  const vrstice = zagoni.flatMap(z => {
    // Tudi zagon brez odločitev mora biti v izvozu zaradi statusa in metrik.
    const odlocitve = z.odlocitve.length ? z.odlocitve : [null];
    return odlocitve.map(o => {
      const vrstica = {
        ...parametri,
        zagonId: z.id,
        modelId: z.modelId,
        model: z.model,
        placljiv: z.placljiv,
        statusZagona: z.status,
        napaka: z.napaka,
        koncnaVrednost: z.koncnaVrednost,
        zasluzek: z.zasluzek,
        donosModela: z.donos,
        cagr: z.cagr,
        delezPravilnih: z.delezPravilnih,
        stockId: o?.stockId,
        instrument: o?.ticker,
        imeInstrumenta: o?.ime,
        oznaka: o?.oznaka,
        odlocitev: o?.odlocitev,
        utemeljitev: o?.utemeljitev,
        donos: o?.donos,
        pravilna: o?.pravilna,
      };
      return STOLPCI.map(stolpec => ubezi(vrstica[stolpec])).join(',');
    });
  });
  return '\uFEFF' + [STOLPCI.join(','), ...vrstice].join('\r\n');
}
