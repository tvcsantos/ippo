import { useEffect } from 'react';

/** Names the page, so that screen readers and browser tabs say where you are. */
export function usePageTitle(name?: string) {
  useEffect(() => {
    document.title = name ? `${name} · Ippo` : 'Ippo';
  }, [name]);
}
