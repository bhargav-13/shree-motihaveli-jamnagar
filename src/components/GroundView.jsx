import { Suspense, lazy, useState } from 'react';
import { Box, Map as MapIcon } from 'lucide-react';
import { useLang } from '../i18n/LangContext';
import GroundMap from './GroundMap';
import { webglAvailable } from './ground3dSupport';

// three.js is large: load it only when the 3D view is first shown.
const Ground3D = lazy(() => import('./Ground3D'));

const KEY = 'mh_ground_view';
const can3d = webglAvailable();

/** Remembered 2D / 3D choice (3D by default when the device can draw it). */
export function useGroundView() {
  const [view, setView] = useState(() => (can3d ? localStorage.getItem(KEY) || '3d' : '2d'));
  const set = (v) => { localStorage.setItem(KEY, v); setView(v); };
  return [can3d ? view : '2d', set];
}

export function ViewSwitch({ value, onChange }) {
  const { t } = useLang();
  if (!can3d) return null;
  return (
    <div className="segmented view-switch" role="tablist" aria-label={t('mapView')}>
      <button role="tab" aria-selected={value === '3d'} className={value === '3d' ? 'on' : ''} onClick={() => onChange('3d')}>
        <Box />3D
      </button>
      <button role="tab" aria-selected={value === '2d'} className={value === '2d' ? 'on' : ''} onClick={() => onChange('2d')}>
        <MapIcon />2D
      </button>
    </div>
  );
}

/** Same props as GroundMap, plus `view` ('2d' | '3d') and `pickRef` (3D only: set to a (clientX, clientY) => tentId function). */
export default function GroundView({ view, ...props }) {
  const { t } = useLang();
  if (view !== '3d') {
    const { pickRef, ...rest } = props;
    return <GroundMap {...rest} />;
  }
  return (
    <Suspense fallback={<div className="map-root g3d-loading"><span className="spinner" />{t('loading3d')}</div>}>
      <Ground3D {...props} />
    </Suspense>
  );
}
