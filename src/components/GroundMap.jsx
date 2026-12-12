import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DoorOpen, CookingPot, Bath, Droplet, Landmark, Building, Crown, Gem, Plus, Minus, Maximize, Lock } from 'lucide-react';
import { GROUND_H, GROUND_W, MARKER_H, MARKER_W, TENT_H, TENT_W } from '../store/seed';
import { useLang } from '../i18n/LangContext';

export const MARKERS = {
  gate: DoorOpen,
  kitchen: CookingPot,
  toilet: Bath,
  water: Droplet,
  stage: Landmark,
  maharaj: Crown,
  vahuji: Gem,
  office: Building,
};

// the two special paal beside the mandir show their full name
export const PAAL_LABEL = { maharaj: 'maharajPaal', vahuji: 'vahujiPaal' };

// Muted, print-friendly colours per package (index in settings.packages)
export const PKG_COLORS = ['#e2b05e', '#86a98b', '#7f9fc4', '#b394c4', '#d49a8c', '#a8a29e'];

const SNAP = 5;
const sizeOf = (it) => (it.kind === 'marker' || it.type ? [MARKER_W, MARKER_H] : [TENT_W, TENT_H]);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** A-frame tent drawn as SVG (front view) */
export function TentShape({ rot = 0, className = 'tent-shape', style }) {
  return (
    <svg className={className} viewBox="0 0 40 30" style={{ transform: rot ? `rotate(${rot}deg)` : undefined, ...style }} aria-hidden>
      <path className="pole" d="M20 0.8 V3.5" />
      <path className="body" d="M20 3 L37.5 27.5 H2.5 Z" />
      <path className="door" d="M20 10 L26 27.5 H14 Z" />
      <path className="ground-line" d="M0.8 28.8 H39.2" />
    </svg>
  );
}

/**
 * Free-form ground map. Every tent and marker can be dragged anywhere.
 * Multi-select: Ctrl/Shift click, "select many" mode, or a box drawn on empty ground.
 * The whole ground always fits the available box; zoom in for detail.
 */
export default function GroundMap({
  day,
  bookings,
  packages,
  editable = false,
  multi = false,
  selected = [],
  onSelect = () => {},
  onMove = () => {},
  onTentClick = () => {},
  myBookingId = null,
  hoverTentId = null,
  focusId = null,
}) {
  const { t } = useLang();
  const wrapRef = useRef(null);
  const groundRef = useRef(null);
  const dragRef = useRef(null);
  const [box, setBoxSize] = useState({ w: 800, h: 500 });
  const [zoom, setZoom] = useState(1);
  const [drag, setDrag] = useState(null); // { ids, dx, dy }
  const [rubber, setRubber] = useState(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBoxSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fit = Math.max(0.2, Math.min(box.w / GROUND_W, box.h / GROUND_H));
  const scale = fit * zoom;

  // On small screens, zoom in and centre the given tent (used for "my tent").
  const focusTent = focusId && day.tents.find((x) => x.id === focusId);
  useEffect(() => {
    if (!focusTent || box.w > 700) return;
    const z = 2.2;
    setZoom(z);
    requestAnimationFrame(() => {
      const el = wrapRef.current;
      if (!el) return;
      const s = fit * z;
      el.scrollLeft = (focusTent.x + TENT_W / 2) * s - el.clientWidth / 2;
      el.scrollTop = (focusTent.y + TENT_H / 2) * s - el.clientHeight / 2;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTent?.id, day.id, Math.round(box.w)]);

  const items = [
    ...day.markers.map((m) => ({ ...m, kind: 'marker' })),
    ...day.tents.map((x) => ({ ...x, kind: 'tent' })),
  ];
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const bookingById = Object.fromEntries(bookings.map((b) => [b.id, b]));
  const pkgIndex = Object.fromEntries(packages.map((p, i) => [p.id, i]));
  const editing = editable && !day.locked;

  const toLogical = (e) => {
    const r = groundRef.current.getBoundingClientRect();
    return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
  };

  const onItemDown = (e, item) => {
    if (e.button > 0) return;
    e.stopPropagation();
    if (!editing) {
      dragRef.current = { click: item, sx: e.clientX, sy: e.clientY, ids: [] };
      return;
    }
    e.preventDefault();
    const additive = multi || e.ctrlKey || e.metaKey || e.shiftKey;
    let sel = selected;
    if (additive) {
      sel = selected.includes(item.id) ? selected.filter((x) => x !== item.id) : [...selected, item.id];
      onSelect(sel);
    } else if (!selected.includes(item.id)) {
      sel = [item.id];
      onSelect(sel);
    }
    dragRef.current = { click: item, sx: e.clientX, sy: e.clientY, ids: sel.includes(item.id) ? sel : [], moved: false, additive };
  };

  const onGroundDown = (e) => {
    if (!editing || e.button > 0) return;
    const p = toLogical(e);
    dragRef.current = { rubber: p, sx: e.clientX, sy: e.clientY, ids: [], moved: false, additive: e.ctrlKey || e.shiftKey || multi };
    setRubber({ x1: p.x, y1: p.y, x2: p.x, y2: p.y });
  };

  useEffect(() => {
    const move = (e) => {
      const d = dragRef.current;
      if (!d) return;
      if (Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) > 3) d.moved = true;
      const dx = (e.clientX - d.sx) / scale;
      const dy = (e.clientY - d.sy) / scale;
      if (d.ids.length && d.moved) setDrag({ ids: d.ids, dx, dy });
      if (d.rubber) setRubber({ x1: d.rubber.x, y1: d.rubber.y, x2: d.rubber.x + dx, y2: d.rubber.y + dy });
    };
    const up = (e) => {
      const d = dragRef.current;
      dragRef.current = null;
      if (!d) return;
      const dx = (e.clientX - d.sx) / scale;
      const dy = (e.clientY - d.sy) / scale;
      if (d.rubber) {
        setRubber(null);
        if (!d.moved) return onSelect([]);
        const x1 = Math.min(d.rubber.x, d.rubber.x + dx), x2 = Math.max(d.rubber.x, d.rubber.x + dx);
        const y1 = Math.min(d.rubber.y, d.rubber.y + dy), y2 = Math.max(d.rubber.y, d.rubber.y + dy);
        const hit = items
          .filter((it) => {
            const [w, h] = sizeOf(it);
            return it.x < x2 && it.x + w > x1 && it.y < y2 && it.y + h > y1;
          })
          .map((it) => it.id);
        onSelect(d.additive ? [...new Set([...selected, ...hit])] : hit);
        return;
      }
      if (!d.moved) {
        setDrag(null);
        if (d.click.kind === 'tent' && !d.additive) onTentClick(byId[d.click.id]);
        return;
      }
      if (d.ids.length) {
        const moves = {};
        d.ids.forEach((id) => {
          const it = byId[id];
          if (!it) return;
          const [w, h] = sizeOf(it);
          moves[id] = {
            x: Math.round(clamp(it.x + dx, 0, GROUND_W - w) / SNAP) * SNAP,
            y: Math.round(clamp(it.y + dy, 0, GROUND_H - h) / SNAP) * SNAP,
          };
        });
        onMove(moves);
      }
      setDrag(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  });

  const pos = (it) => {
    if (drag && drag.ids.includes(it.id)) {
      const [w, h] = sizeOf(it);
      return { x: clamp(it.x + drag.dx, 0, GROUND_W - w), y: clamp(it.y + drag.dy, 0, GROUND_H - h) };
    }
    return it;
  };

  return (
    <div className="map-root">
    <div className={`map ${zoom > 1 ? 'zoomed' : ''}`} ref={wrapRef}>
      <div className="map-stage" style={{ width: GROUND_W * scale, height: GROUND_H * scale }}>
        <div
          ref={groundRef}
          className={`ground ${editing ? 'editing' : ''}`}
          style={{ width: GROUND_W, height: GROUND_H, transform: `scale(${scale})` }}
          onPointerDown={onGroundDown}
        >
          {day.markers.map((m) => {
            const p = pos(m);
            const Icon = MARKERS[m.type] || Landmark;
            return (
              <div
                key={m.id}
                className={`marker marker-${m.type} ${selected.includes(m.id) ? 'sel' : ''}`}
                title={PAAL_LABEL[m.type] ? t(PAAL_LABEL[m.type]) : undefined}
                style={{ left: p.x, top: p.y, width: MARKER_W, height: MARKER_H }}
                onPointerDown={(e) => onItemDown(e, { ...m, kind: 'marker' })}
              >
                <Icon />
                <span>{t(m.type)}</span>
              </div>
            );
          })}

          {day.tents.map((tent) => {
            const p = pos(tent);
            const b = tent.bookingId ? bookingById[tent.bookingId] : null;
            const mine = myBookingId && tent.bookingId === myBookingId;
            const color = b ? PKG_COLORS[(pkgIndex[b.packageId] ?? 5) % PKG_COLORS.length] : undefined;
            const cls = [
              'tent',
              b ? 'booked' : 'free',
              mine && 'mine',
              myBookingId && !mine && 'dim',
              selected.includes(tent.id) && 'sel',
              drag?.ids.includes(tent.id) && 'dragging',
              hoverTentId === tent.id && 'hover-drop',
            ].filter(Boolean).join(' ');
            return (
              <div
                key={tent.id}
                data-tent-id={tent.id}
                className={cls}
                style={{ left: p.x, top: p.y, width: TENT_W, height: TENT_H, '--c': color }}
                onPointerDown={(e) => onItemDown(e, { ...tent, kind: 'tent' })}
                title={`${t('tentNo')} ${tent.no}${b ? ` · ${b.tentPersons} ${t('personTent')}` : ` · ${t('free')}`}`}
              >
                <TentShape rot={tent.rot} />
                <div className="tent-label">
                  {tent.no}
                  {b && <span className="cap">{b.tentPersons}{t('personsShort')}</span>}
                </div>
              </div>
            );
          })}

          {rubber && (
            <div
              className="rubber"
              style={{
                left: Math.min(rubber.x1, rubber.x2), top: Math.min(rubber.y1, rubber.y2),
                width: Math.abs(rubber.x2 - rubber.x1), height: Math.abs(rubber.y2 - rubber.y1),
              }}
            />
          )}
        </div>
      </div>

    </div>

      {editable && day.locked && (
        <div className="map-locked"><Lock />{t('lockedNote')}</div>
      )}

      <div className="map-zoom">
        <button onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))} aria-label="Zoom out"><Minus /></button>
        <span>{Math.round(zoom * 100)}%</span>
        <button onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))} aria-label="Zoom in"><Plus /></button>
        <button onClick={() => setZoom(1)} title={t('fit')} aria-label={t('fit')} style={{ borderLeft: '1px solid var(--border)' }}><Maximize /></button>
      </div>
    </div>
  );
}
