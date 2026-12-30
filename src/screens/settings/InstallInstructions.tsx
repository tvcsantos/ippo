import type { InstallOption } from '../../app/install.ts';
import { Button } from '../../ui/Button.tsx';

export function InstallInstructions({ option }: { option: InstallOption }) {
  switch (option.kind) {
    case 'installed':
      return <p>Ippo is installed on this device and works offline.</p>;
    case 'prompt':
      return (
        <>
          <p>Install Ippo to open it like any other app, even offline.</p>
          <Button variant="secondary" onClick={option.install}>
            Install Ippo
          </Button>
        </>
      );
    case 'share-menu':
      return (
        <p>
          To open Ippo like any other app, tap <strong>Share</strong> in your
          browser, then <strong>Add to Home Screen</strong>.
        </p>
      );
    case 'browser-menu':
      return (
        <p>
          Ippo works offline in this browser. To open it like any other app,
          look for <strong>Install</strong> or{' '}
          <strong>Add to Home screen</strong> in your browser’s menu.
        </p>
      );
  }
}
