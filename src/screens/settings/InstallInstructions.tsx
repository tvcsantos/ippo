import type { InstallOption } from '../../app/install.ts';
import { useMessages } from '../../app/language.ts';
import { Button } from '../../ui/Button.tsx';
import { RichText } from '../../ui/RichText.tsx';

export function InstallInstructions({ option }: { option: InstallOption }) {
  const { install } = useMessages();
  switch (option.kind) {
    case 'installed':
      return <p>{install.installed}</p>;
    case 'prompt':
      return (
        <>
          <p>{install.prompt}</p>
          <Button variant="secondary" onClick={option.install}>
            {install.action}
          </Button>
        </>
      );
    case 'share-menu':
      return (
        <p>
          <RichText text={install.shareMenu} inline />
        </p>
      );
    case 'browser-menu':
      return (
        <p>
          <RichText text={install.browserMenu} inline />
        </p>
      );
  }
}
