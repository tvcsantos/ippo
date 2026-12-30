import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { startOfflineSupport } from './app/offline.ts';
import { ProgressContext } from './app/progressContext.ts';
import { openProgressStore } from './storage/progressStore.ts';
import './ui/styles/index.css';
import { Notice } from './ui/Notice.tsx';

const container = document.getElementById('root');
if (!container) throw new Error('Missing #root element');
const root = createRoot(container);

void startOfflineSupport();

try {
  const store = await openProgressStore();
  root.render(
    <StrictMode>
      <ProgressContext value={store}>
        <App />
      </ProgressContext>
    </StrictMode>,
  );
} catch (error) {
  console.error(error);
  root.render(
    <Notice>
      Ippo can’t open its storage in this browser, so your progress couldn’t be
      saved. Try leaving private browsing, then reload the page.
    </Notice>,
  );
}
