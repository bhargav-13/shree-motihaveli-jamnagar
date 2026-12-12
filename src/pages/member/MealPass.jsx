import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Sunrise, Sun, Moon, UtensilsCrossed, Check, Clock } from 'lucide-react';
import { useLang } from '../../i18n/LangContext';
import { useStore } from '../../store/StoreContext';
import { PageHead } from '../../components/ui';
import { currentMeal, makeMealCode, mealWindows, nextMeal } from '../../utils/meal';
import { dayKey, fmtDate, fmtTime, minToLabel } from '../../utils/format';

export const MEAL_ICONS = { breakfast: Sunrise, lunch: Sun, dinner: Moon }; // morning, noon, night

export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

export function MealStatus({ settings, now }) {
  const { t } = useLang();
  const cur = currentMeal(settings, now);
  const next = nextMeal(settings, now);
  if (cur) {
    const left = cur.endMin - (now.getHours() * 60 + now.getMinutes());
    return (
      <div className="status-strip on">
        <Clock />
        <span className="grow">
          {t('validNow')}: <b>{t(cur.id)}</b> · {minToLabel(cur.startMin)} – {minToLabel(cur.endMin)}
        </span>
        <span className="num small">{Math.floor(left / 60)}h {left % 60}m</span>
      </div>
    );
  }
  return (
    <div className="status-strip">
      <Clock />
      <span className="grow">
        {t('notMealTime')}
        {next && <> · {t('nextMeal')}: <b>{t(next.id)}</b> {minToLabel(next.startMin)}</>}
      </span>
    </div>
  );
}

export default function MealPass() {
  const { t, lang } = useLang();
  const { db, me, mePersonNo } = useStore();
  const now = useNow();
  const today = dayKey(now);
  const [idx, setIdx] = useState((mePersonNo || 1) - 1);
  const personNo = idx + 1;
  const code = makeMealCode(me.id, personNo, today);
  const scans = db.mealScans.filter((s) => s.bookingId === me.id && s.personNo === personNo && s.date === today);
  const cur = currentMeal(db.settings, now);

  return (
    <>
      <PageHead title={t('mealPass')} sub={t('mealPassHelp')} />
      <div className="stack" style={{ maxWidth: 420, margin: '0 auto' }}>
        <MealStatus settings={db.settings} now={now} />

        {me.persons.length > 1 && (
          <div className="segmented" style={{ display: 'flex', overflowX: 'auto' }}>
            {me.persons.map((p, i) => (
              <button key={i} className={`grow ${idx === i ? 'on' : ''}`} onClick={() => setIdx(i)}>
                {p.name.split(' ')[0]}{i === mePersonNo - 1 ? ` (${t('yourPass')})` : ''}
              </button>
            ))}
          </div>
        )}

        <div className="ticket">
          <div className="ticket-head">
            <div>
              <div className="small muted">{t('mealPass')} · {fmtDate(now, lang)}</div>
              <div className="strong" style={{ fontSize: 17 }}>{me.persons[idx].name}</div>
              {me.persons[idx].phone && <div className="small muted num">{me.persons[idx].phone}</div>}
            </div>
            <span className="badge badge-outline mono">{me.id}-{personNo}</span>
          </div>
          <div className="ticket-qr">
            <QRCodeSVG value={code} size={220} level="M" marginSize={1} />
            <span className="ticket-code">{code}</span>
          </div>
          <div className="ticket-cut" />
          <div className="ticket-meals">
            {mealWindows(db.settings).map((w) => {
              const s = scans.find((x) => x.meal === w.id);
              const Icon = s ? Check : MEAL_ICONS[w.id] || UtensilsCrossed;
              return (
                <div key={w.id} className={`meal-row ${s ? 'done' : ''} ${!s && cur?.id === w.id ? 'now' : ''}`}>
                  <div className="meal-ic"><Icon /></div>
                  <div className="grow">
                    <div className="strong">{t(w.id)}</div>
                    <div className="small muted">{minToLabel(w.startMin)} – {minToLabel(w.endMin)}</div>
                  </div>
                  {s
                    ? <span className="badge badge-success">{t('used')} · {fmtTime(s.at)}</span>
                    : <span className="badge">{t('notUsed')}</span>}
                </div>
              );
            })}
          </div>
        </div>
        <p className="center small muted">{t('usedToday')}: {scans.length} / {db.settings.maxMealsPerDay}</p>
      </div>
    </>
  );
}
