import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import type { Experiment, ExperimentResults } from '../src/types/types.ts';

// US-15: izvoz iz že naloženih podatkov, brez prijave ali klicev modelov.
const eksperiment: Experiment = {
  id: 42, status: 'KONCANO', ustvarjen: '2026-01-01T10:00:00Z', odlocitveniDatum: '2020-01-02',
  letaZgodovine: 2, konecVrednotenja: '2021-01-04', kapital: 1000,
  instrumenti: [{ id: 20, ticker: 'ABC', ime: 'ČŠŽ, d.d.', tip: 'DELNICA' }],
  zagoni: [{
    id: 1, modelId: 10, model: 'Model A', placljiv: false, status: 'KONCANO', napaka: null,
    koncnaVrednost: 1000, zasluzek: 0, donos: 0, cagr: 0, delezPravilnih: 0,
  }],
};
const rezultati: ExperimentResults = {
  eksperimentId: 42, kapital: 1000, zagoni: [{
    zagonId: 1, model: 'Model A', donos: 0, vrednosti: [], odlocitve: [{
      stockId: 20, ticker: 'ABC', ime: 'ČŠŽ, d.d.', oznaka: 'A', odlocitev: 'KUPI',
      utemeljitev: 'Čakam, "šibka rast".\nŽelim več podatkov.', donos: 0, pravilna: false,
    }],
  }],
};

test('izvoz je viden samo pri končanem eksperimentu', async ({ page }) => {
  await page.route('**/api/experiments/42', route => route.fulfill({ json: { ...eksperiment, status: 'CAKA' } }));
  await page.goto('/eksperimenti/42');
  await expect(page.getByRole('heading', { name: 'Eksperiment #42' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Izvozi JSON' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Izvozi CSV' })).toHaveCount(0);
});

test('raziskovalec po nalaganju rezultatov prenese JSON in CSV', async ({ page }) => {
  await page.route('**/api/experiments/42', route => route.fulfill({ json: eksperiment }));
  let sprosti!: () => void;
  const cakanje = new Promise<void>(resolve => { sprosti = resolve; });
  await page.route('**/api/experiments/42/results', async route => {
    await cakanje;
    await route.fulfill({ json: rezultati });
  });

  const json = page.getByRole('button', { name: 'Izvozi JSON' });
  const csv = page.getByRole('button', { name: 'Izvozi CSV' });
  try {
    await page.goto('/eksperimenti/42');
    await expect(json).toBeVisible();
    await expect(csv).toBeVisible();
    await expect(json).toBeDisabled();
    await expect(csv).toBeDisabled();
  } finally {
    sprosti();
  }

  await expect(json).toBeEnabled();
  await expect(csv).toBeEnabled();
  const [jsonDatoteka] = await Promise.all([page.waitForEvent('download'), json.click()]);
  expect(jsonDatoteka.suggestedFilename()).toBe('eksperiment-42.json');
  expect(JSON.parse(await readFile(await jsonDatoteka.path(), 'utf8'))).toEqual({
    ...eksperiment, zagoni: [{ ...eksperiment.zagoni[0], odlocitve: rezultati.zagoni[0].odlocitve, vrednosti: [] }],
  });

  const [csvDatoteka] = await Promise.all([page.waitForEvent('download'), csv.click()]);
  expect(csvDatoteka.suggestedFilename()).toBe('eksperiment-42.csv');
  const vsebina = await readFile(await csvDatoteka.path(), 'utf8');
  expect(vsebina.startsWith('\uFEFFeksperimentId,')).toBe(true);
  expect(vsebina).toContain('"ČŠŽ, d.d."');
  expect(vsebina).toContain('"Čakam, ""šibka rast"".\nŽelim več podatkov.",0,false');
});
