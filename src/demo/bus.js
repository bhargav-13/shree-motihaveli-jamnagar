import { useEffect, useRef } from 'react';

/*
 * Tiny message bus between the guided demo panel and the pages.
 * The panel may send an action before the target page has mounted
 * (e.g. right after navigating), so the last action is kept as "pending"
 * and the page picks it up when it mounts.
 */
let pending = null;
const EVT = 'mh-demo';

export function sendDemo(action) {
  pending = { ...action, at: Date.now() };
  window.dispatchEvent(new CustomEvent(EVT, { detail: pending }));
}

/** Run `handler(action)` for demo actions of the given type(s). */
export function useDemoAction(types, handler) {
  const ref = useRef(handler);
  ref.current = handler;
  const list = [].concat(types);
  const key = list.join(',');

  useEffect(() => {
    const take = (a) => {
      if (!a || !list.includes(a.type)) return;
      if (pending === a) pending = null;
      ref.current(a);
    };
    // pick up an action sent just before this page mounted (within 3 s)
    if (pending && Date.now() - pending.at < 3000) setTimeout(() => take(pending), 0);
    const on = (e) => take(e.detail);
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
