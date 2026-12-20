import type { Experiment, ExperimentResults } from '../types/types';
import { STATUS } from '../utils/eksperimenti';
import { zgradiCsv, zgradiJson } from '../utils/izvoz';

type Props = {
  exp: Experiment;
  rezultati: ExperimentResults | null;
  zakljucen: boolean;
  zaganjam: boolean;
  brezKljuca: boolean;
  zazeni: () => Promise<void>;
};

function prenesiDatoteko(ime: string, vsebina: string, tip: string) {
  const url = URL.createObjectURL(new Blob([vsebina], { type: tip }));
  const povezava = document.createElement('a');
  povezava.href = url;
  povezava.download = ime;
  document.body.appendChild(povezava);
  povezava.click();
  povezava.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export default function AkcijeEksperimenta({ exp, rezultati, zakljucen, zaganjam, brezKljuca, zazeni }: Props) {
  const placljivi = exp.zagoni.filter(z => z.placljiv).length;
  const rezultatiZaIzvoz = zakljucen && rezultati?.eksperimentId === exp.id ? rezultati : null;

  function izvozi(format: 'json' | 'csv') {
    if (!rezultatiZaIzvoz) return;
    const vsebina = format === 'json' ? zgradiJson(exp, rezultatiZaIzvoz) : zgradiCsv(exp, rezultatiZaIzvoz);
    const tip = format === 'json' ? 'application/json;charset=utf-8' : 'text/csv;charset=utf-8';
    prenesiDatoteko(`eksperiment-${exp.id}.${format}`, vsebina, tip);
  }

  return (
    <div className="exp__actions">
      <span className={`exp__status exp__status--${exp.status.toLowerCase()}`}>
        {exp.status === 'V_TEKU' && <span className="exp__spinner" />}
        {STATUS[exp.status]}
      </span>

      {exp.status === 'CAKA' && (
        <button type="button" className="exp__run" onClick={zazeni} disabled={zaganjam || brezKljuca}>
          {zaganjam ? 'Zaganjam …' : 'Zaženi eksperiment'}
        </button>
      )}
      {exp.status === 'CAKA' && placljivi > 0 && (
        <span className="exp__muted">{placljivi} plačljivi model(i) bodo porabili kredit na tvojem OpenRouter računu.</span>
      )}
      {exp.status === 'V_TEKU' && (
        <span className="exp__muted">Modeli se kličejo eden za drugim, kar lahko traja nekaj minut. Stran se osvežuje sama.</span>
      )}
      {zakljucen && (
        <>
          <button type="button" className="exp__export" disabled={!rezultatiZaIzvoz} onClick={() => izvozi('json')}>
            Izvozi JSON
          </button>
          <button type="button" className="exp__export" disabled={!rezultatiZaIzvoz} onClick={() => izvozi('csv')}>
            Izvozi CSV
          </button>
        </>
      )}
    </div>
  );
}
