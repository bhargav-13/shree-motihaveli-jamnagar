import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, ScanLine, CircleCheck, CircleX, Clock, QrCode } from 'lucide-react';
import { useLang } from '../../i18n/LangContext';
import { useStore } from '../../store/StoreContext';
import { Card, Empty, Field, PageHead } from '../../components/ui';
import { MealStatus, useNow } from '../member/MealPass';
import { mealWindows, validateMealScan } from '../../utils/meal';
import { fmtTime, minToLabel } from '../../utils/format';
import { useDemoAction } from '../../demo/bus';

function beep(ok) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = ok ? 880 : 220;
    g.gain.value = 0.15;
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + (ok ? 0.12 : 0.4));
  } catch { /* no audio */ }
}

export default function MealScanner() {
  const { t } = useLang();
  const { db, recordMeal } = useStore();
  const realNow = useNow(10000);
  const [testTime, setTestTime] = useState('');
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [camOn, setCamOn] = useState(false);
  const [camErr, setCamErr] = useState('');
  const qrRef = useRef(null);
  const lastRef = useRef({ code: '', at: 0 });
  const checkRef = useRef(null);

  const getNow = (tt = testTime) => {
    if (!tt) return new Date();
    const [h, m] = tt.split(':').map(Number);
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d;
  };

  const check = (raw, tt) => {
    const value = String(raw || '').trim().toUpperCase();
    if (!value) return;
    const now = getNow(tt);
    const r = validateMealScan(value, db, now);
    if (r.ok) recordMeal(r.booking.id, r.personNo, r.meal.id, now.getTime());
    beep(r.ok);
    setResult({ ...r, code: value, at: now, key: Date.now() });
    setCode('');
  };
  checkRef.current = check;

  // guided demo: scan a code as if it were a given time of day
  useDemoAction('scan', ({ code: c, time }) => { setTestTime(time); check(c, time); });

  const startCam = async () => {
    setCamErr('');
    try {
      const qr = new Html5Qrcode('qr-reader');
      qrRef.current = qr;
      await qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (text) => {
          const l = lastRef.current;
          if (text === l.code && Date.now() - l.at < 4000) return; // same QR still in front of the camera
          lastRef.current = { code: text, at: Date.now() };
          checkRef.current(text);
        }
      );
      setCamOn(true);
    } catch (e) {
      setCamErr(String(e?.message || e));
      qrRef.current = null;
    }
  };
  const stopCam = async () => {
    try { await qrRef.current?.stop(); } catch { /* already stopped */ }
    qrRef.current = null;
    setCamOn(false);
  };
  useEffect(() => () => { qrRef.current?.stop().catch(() => {}); }, []);

  const recent = [...db.mealScans].sort((a, b) => b.at - a.at).slice(0, 10);
  const nameOf = (s) => db.bookings.find((b) => b.id === s.bookingId)?.persons[s.personNo - 1]?.name || s.bookingId;

  return (
    <>
      <PageHead title={t('mealScanner')} sub={t('mealWindow')} />
      <div className="stack">
        <MealStatus settings={db.settings} now={testTime ? getNow() : realNow} />

        <div className="grid grid-2">
          <Card
            title={t('scan')}
            action={
              <button className={`btn btn-sm ${camOn ? '' : 'btn-primary'}`} onClick={camOn ? stopCam : startCam}>
                {camOn ? <><CameraOff />{t('stopCamera')}</> : <><Camera />{t('startCamera')}</>}
              </button>
            }
          >
            <div className="stack">
              <div className="scanner-view">
                {!camOn && <ScanLine />}
                <div id="qr-reader" />
              </div>
              {camErr && <div className="alert alert-danger">{camErr}</div>}
              <form className="hstack" style={{ alignItems: 'flex-end' }} onSubmit={(e) => { e.preventDefault(); check(code); }}>
                <Field label={t('enterCode')} className="grow">
                  <input className="input mono" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="MH-B1001-1-YYYYMMDD-XXXX" />
                </Field>
                <button className="btn">{t('check')}</button>
              </form>
              <details className="small muted">
                <summary style={{ cursor: 'pointer' }}>{t('testTime')}</summary>
                <div className="hstack mt" style={{ marginTop: 8 }}>
                  <input className="input" type="time" style={{ width: 150 }} value={testTime} onChange={(e) => setTestTime(e.target.value)} />
                  {testTime && <button className="btn btn-sm btn-ghost" onClick={() => setTestTime('')}>{t('useRealTime')}</button>}
                </div>
              </details>
            </div>
          </Card>

          <div className="stack">
            {result ? (
              <div key={result.key} className={`result flash ${result.ok ? 'ok' : 'bad'}`}>
                <div className="result-icon">{result.ok ? <CircleCheck /> : <CircleX />}</div>
                <div className="result-title">{result.ok ? t('allowed') : t('notAllowed')}</div>
                {result.person && <div className="result-name">{result.person.name}</div>}
                {result.booking && <div className="small muted">{result.booking.id}-{result.personNo}{result.person?.phone ? ` · ${result.person.phone}` : ''} · {result.booking.name}</div>}
                {result.meal && <span className="badge badge-outline mt" style={{ marginTop: 8 }}>{t(result.meal.id)}</span>}
                {!result.ok && (
                  <div className="result-reason">
                    {t(result.reason)}{result.allowAt ? ` ${fmtTime(result.allowAt)}` : ''}
                  </div>
                )}
                <div className="xs muted mt" style={{ marginTop: 8 }}>{fmtTime(result.at)}</div>
              </div>
            ) : (
              <div className="result">
                <div className="result-icon"><QrCode /></div>
                <div className="muted">{t('waitingScan')}</div>
              </div>
            )}

            <Card title={t('mealTimings')} bodyClass="">
              <ul className="rows">
                {mealWindows(db.settings).map((w) => (
                  <li key={w.id} style={{ padding: '10px 20px' }}>
                    <span className="hstack"><Clock size={15} className="muted" />{t(w.id)}</span>
                    <span className="num small">{minToLabel(w.startMin)} – {minToLabel(w.endMin)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>

        <Card title={t('lastScans')} bodyClass="table-wrap">
          {recent.length ? (
            <table className="table">
              <thead>
                <tr><th>{t('time')}</th><th>{t('name')}</th><th>ID</th><th>{t('meals')}</th></tr>
              </thead>
              <tbody>
                {recent.map((s) => (
                  <tr key={s.id}>
                    <td className="num muted">{fmtTime(s.at)}</td>
                    <td className="cell-main">{nameOf(s)}</td>
                    <td className="mono small">{s.bookingId}-{s.personNo}</td>
                    <td><span className="badge badge-success">{t(s.meal)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <Empty icon={ScanLine}>{t('noData')}</Empty>}
        </Card>
      </div>
    </>
  );
}
