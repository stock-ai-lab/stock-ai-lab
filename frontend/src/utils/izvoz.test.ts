import { describe, expect, it } from 'vitest';
import type { Experiment, ExperimentResults, Zagon } from '../types/types';
import { zgradiCsv, zgradiJson } from './izvoz';

const zagon: Zagon = {
  id: 1, modelId: 10, model: 'Model A', placljiv: false, status: 'KONCANO', napaka: null,
  koncnaVrednost: 1000, zasluzek: 0, donos: 0, cagr: 0, delezPravilnih: 50,
};
const exp: Experiment = {
  id: 42, status: 'KONCANO', ustvarjen: '2026-01-01T10:00:00Z', odlocitveniDatum: '2020-01-02',
  letaZgodovine: 2, konecVrednotenja: '2021-01-04', kapital: 1000,
  instrumenti: [
    { id: 20, ticker: 'ABC', ime: 'ČŠŽ, d.d.', tip: 'DELNICA' },
    { id: 21, ticker: 'XYZ', ime: 'XYZ', tip: 'DELNICA' },
  ],
  zagoni: [
    zagon,
    { ...zagon, id: 2, modelId: 11, model: 'Model B', donos: -5 },
    { ...zagon, id: 3, modelId: 12, model: 'Model C', status: 'NEUSPESNO', napaka: 'Napaka modela',
      koncnaVrednost: null, zasluzek: null, donos: null, cagr: null, delezPravilnih: null },
  ],
};
const rezultati: ExperimentResults = {
  eksperimentId: 42, kapital: 1000,
  zagoni: [
    { zagonId: 2, model: 'Model B', donos: -5, vrednosti: [], odlocitve: [] },
    { zagonId: 1, model: 'Model A', donos: 0, vrednosti: [{ datum: '2020-01-02', vrednost: 1000 }],
      odlocitve: [
        { stockId: 20, ticker: 'ABC', ime: 'ČŠŽ, d.d.', oznaka: 'A', odlocitev: 'NE_KUPI',
          utemeljitev: 'Šibka rast, "čakam".\nŽelim več podatkov.', donos: 0, pravilna: false },
        { stockId: 21, ticker: 'XYZ', ime: 'XYZ', oznaka: null, odlocitev: 'KUPI',
          utemeljitev: 'Dobra rast', donos: null, pravilna: null },
      ] },
  ],
};

describe('zgradiJson', () => {
  it('zgradiJson_mesaniZagoni_ohraniParametreMetrikeInOdlocitve', () => {
    expect(JSON.parse(zgradiJson(exp, rezultati))).toEqual({
      ...exp,
      zagoni: [
        { ...exp.zagoni[0], odlocitve: rezultati.zagoni[1].odlocitve, vrednosti: rezultati.zagoni[1].vrednosti },
        { ...exp.zagoni[1], odlocitve: [], vrednosti: [] },
        { ...exp.zagoni[2], odlocitve: [], vrednosti: [] },
      ],
    });
    expect(exp.zagoni[0]).toEqual(zagon);
  });
});

describe('zgradiCsv', () => {
  const glava = 'eksperimentId,statusEksperimenta,ustvarjen,odlocitveniDatum,letaZgodovine,konecVrednotenja,kapital,'
    + 'instrumenti,zagonId,modelId,model,placljiv,statusZagona,napaka,koncnaVrednost,zasluzek,donosModela,'
    + 'cagr,delezPravilnih,stockId,instrument,imeInstrumenta,oznaka,odlocitev,utemeljitev,donos,pravilna';
  const parametri = '42,KONCANO,2026-01-01T10:00:00Z,2020-01-02,2,2021-01-04,1000,"[""ABC"",""XYZ""]"';

  it('zgradiCsv_mesaniZagoni_ubeziBesediloInOhraniVseVrstice', () => {
    expect(zgradiCsv(exp, rezultati)).toBe('\uFEFF' + [
      glava,
      parametri + ',1,10,Model A,false,KONCANO,,1000,0,0,0,50,20,ABC,"ČŠŽ, d.d.",A,NE_KUPI,'
        + '"Šibka rast, ""čakam"".\nŽelim več podatkov.",0,false',
      parametri + ',1,10,Model A,false,KONCANO,,1000,0,0,0,50,21,XYZ,XYZ,,KUPI,Dobra rast,,',
      parametri + ',2,11,Model B,false,KONCANO,,1000,0,-5,0,50,,,,,,,,',
      parametri + ',3,12,Model C,false,NEUSPESNO,Napaka modela,,,,,,,,,,,,,',
    ].join('\r\n'));
  });

  it('zgradiCsv_crInFormule_varnoZapiseBesedilo', () => {
    const odlocitev = { ...rezultati.zagoni[1].odlocitve[0], utemeljitev: '  =1+1\rDruga vrstica' };
    const podatki = { ...rezultati, zagoni: [{ ...rezultati.zagoni[1], odlocitve: [odlocitev] }] };
    expect(zgradiCsv(exp, podatki)).toContain('"\'  =1+1\rDruga vrstica",0,false');
    expect(JSON.parse(zgradiJson(exp, podatki)).zagoni[0].odlocitve[0].utemeljitev).toBe(odlocitev.utemeljitev);
  });
});

it('izvoz_tujiRezultati_zavrneIzvoz', () => {
  const tujiRezultati = { ...rezultati, eksperimentId: 99 };
  expect(() => zgradiJson(exp, tujiRezultati)).toThrow();
  expect(() => zgradiCsv(exp, tujiRezultati)).toThrow();
});
