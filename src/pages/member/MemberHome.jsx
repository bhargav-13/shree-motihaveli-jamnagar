import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Tent, QrCode, Receipt, MessageSquareWarning } from 'lucide-react';
import { useLang } from '../../i18n/LangContext';
import { useStore } from '../../store/StoreContext';
import { Card } from '../../components/ui';
import DocModal from '../../components/DocModal';
import { MealStatus, useNow } from './MealPass';
import { dayKey, fmtDate, inr } from '../../utils/format';

function Tile({ icon: Icon, label, value, as: As = Link, ...rest }) {
  return (
    <As className="tile" {...rest}>
      <div className="tile-icon"><Icon /></div>
      <div>
        <div className="tile-label">{label}</div>
        <div className="tile-value">{value}</div>
      </div>
    </As>
  );
}

export default function MemberHome() {
  const { t, tx, lang } = useLang();
  const { db, me, mePersonNo } = useStore();
  const now = useNow();
  const [inv, setInv] = useState(false);
  const todayKey = dayKey(now);
  const today = db.days.find((d) => d.date === todayKey);
  const tent = today?.tents.find((x) => x.bookingId === me.id);
  const openComplaints = db.complaints.filter((c) => c.bookingId === me.id && c.status !== 'closed').length;

  return (
    <div className="stack">
      <div className="hero">
        <div>
          <div className="hero-hi">{t('welcome')}</div>
          <div className="hero-name">{me.persons[mePersonNo - 1]?.name || me.name}</div>
          {mePersonNo > 1 && <div className="small muted">{t('headName')}: {me.name}</div>}
          <div className="small muted">{tx(me.packageName, me.packageNameGu)} · {me.tentPersons} {t('personTent')} · {me.id}</div>
        </div>
        {today && (
          <div className="right">
            <div className="small muted">{t('todaysCamp')}</div>
            <div className="strong">{tx(today.place, today.placeGu)}</div>
          </div>
        )}
      </div>

      <MealStatus settings={db.settings} now={now} />

      <div className="tiles">
        <Tile to="/my-tent" icon={Tent} label={t('myTent')} value={today ? (tent ? `${t('tentNo')} ${tent.no}` : t('notPlaced')) : '—'} />
        <Tile to="/meal-pass" icon={QrCode} label={t('mealPass')} value={`${me.persons.length} ${t('persons')}`} />
        <Tile as="button" type="button" onClick={() => setInv(true)} icon={Receipt} label={t('myInvoice')} value={inr(me.amount)} />
        <Tile to="/complaints" icon={MessageSquareWarning} label={t('complaints')} value={openComplaints ? `${t('openCount')}: ${openComplaints}` : t('raiseComplaint')} />
      </div>

      <Card title={t('tentsByDay')} bodyClass="">
        <ul className="rows">
          {db.days.map((d) => {
            const x = d.tents.find((y) => y.bookingId === me.id);
            return (
              <li key={d.id} className={d.date === todayKey ? 'current' : ''}>
                <div>
                  <div className="strong">{tx(d.place, d.placeGu)}</div>
                  <div className="small muted">{fmtDate(d.date, lang)} · {tx(d.ground, d.groundGu)}</div>
                </div>
                {x ? <span className="badge badge-primary">{t('tentNo')} {x.no}</span> : <span className="badge">{t('notPlaced')}</span>}
              </li>
            );
          })}
        </ul>
      </Card>

      <DocModal open={inv} type="booking" data={me} onClose={() => setInv(false)} />
    </div>
  );
}
