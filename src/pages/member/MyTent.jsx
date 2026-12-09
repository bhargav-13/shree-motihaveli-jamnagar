import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { useLang } from '../../i18n/LangContext';
import { useStore } from '../../store/StoreContext';
import { Card, Dialog, Empty, PageHead } from '../../components/ui';
import GroundView, { ViewSwitch, useGroundView } from '../../components/GroundView';
import { DayPills, Legend } from '../admin/Placement';
import { dayKey, fmtDate } from '../../utils/format';

export default function MyTent() {
  const { t, tx, lang } = useLang();
  const { db, me } = useStore();
  const [dayId, setDayId] = useState(() => (db.days.find((d) => d.date === dayKey()) || db.days[0])?.id);
  const [info, setInfo] = useState(null);
  const [view, setView] = useGroundView();
  const day = db.days.find((d) => d.id === dayId);
  const myTent = day?.tents.find((x) => x.bookingId === me.id);

  return (
    <>
      <PageHead title={t('myTent')} sub={t('myTentHere')} />
      {!day ? (
        <Card><Empty>{t('noData')}</Empty></Card>
      ) : (
        <div className="stack">
          <div className="mytent-bar">
            <DayPills days={db.days} value={dayId} onChange={setDayId} />
            <ViewSwitch value={view} onChange={setView} />
          </div>

          <div className="card tent-callout">
            {myTent ? (
              <>
                <div className="tent-callout-no"><div><small>{t('tentNo')}</small><b>{myTent.no}</b></div></div>
                <div className="grow">
                  <div className="strong">{t('thisIsMyTent')}</div>
                  <div className="small">{me.tentPersons} {t('personTent')} · {tx(me.packageName, me.packageNameGu)}</div>
                  <div className="small muted hstack" style={{ gap: 4, marginTop: 2 }}>
                    <MapPin size={13} /> {tx(day.place, day.placeGu)} · {tx(day.ground, day.groundGu)} · {fmtDate(day.date, lang)}
                  </div>
                </div>
              </>
            ) : (
              <div className="muted">{t('noTentYet')}</div>
            )}
          </div>

          <div className={`card member-map ${view === '3d' ? 'is-3d' : ''}`}>
            <GroundView
              view={view}
              day={day}
              bookings={db.bookings}
              packages={db.settings.packages}
              myBookingId={me.id}
              focusId={myTent?.id}
              onTentClick={(x) => setInfo(x)}
            />
          </div>
          <Legend packages={db.settings.packages} inline mine />
        </div>
      )}

      <Dialog open={!!info} onClose={() => setInfo(null)} title={info ? `${t('tentNo')} ${info.no}` : ''}>
        {info && (info.bookingId === me.id ? (
          <div className="stack">
            <span className="badge badge-primary" style={{ alignSelf: 'flex-start' }}>{t('thisIsMyTent')}</span>
            <div className="strong">{me.tentPersons} {t('personTent')}</div>
            <div>{me.persons.map((p, i) => <div key={i}>{i + 1}. {p.name}</div>)}</div>
          </div>
        ) : (
          <p>{info.bookingId ? t('booked') : t('free')}</p>
        ))}
      </Dialog>
    </>
  );
}
