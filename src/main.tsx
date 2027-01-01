import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { loadCourse } from './app/courses.ts';
import { CoursesProvider } from './app/CoursesProvider.tsx';
import { browserLocale, loadLanguage } from './app/language.ts';
import { LanguageProvider } from './app/LanguageProvider.tsx';
import { startOfflineSupport } from './app/offline.ts';
import { ProgressContext } from './app/progressContext.ts';
import { baseLocale } from './domain/content/locales.ts';
import { en } from './messages/en.ts';
import { loadMessages, type Messages } from './messages/index.ts';
import { openProgressStore } from './storage/progressStore.ts';
import './ui/styles/index.css';
import { Notice } from './ui/Notice.tsx';

const container = document.getElementById('root');
if (!container) throw new Error('Missing #root element');
const root = createRoot(container);

void startOfflineSupport();

try {
  root.render(await start());
} catch (error) {
  console.error(error);
  root.render(<Problem problem="loading" />);
}

async function start(): Promise<ReactNode> {
  const store = await openProgressStore().catch((error: unknown) => {
    console.error(error);
  });
  if (!store) {
    const messages = await loadMessages(browserLocale()).catch(() =>
      loadMessages(baseLocale),
    );
    return <Problem problem="storage" messages={messages} />;
  }
  const { preferences } = store.getSnapshot();
  const locale = preferences.locale ?? browserLocale();
  const language = await loadLanguage(locale).catch((error: unknown) => {
    console.warn(error);
    // Better than nothing. LanguageProvider tells the learner.
    return loadLanguage(baseLocale);
  });
  // Saves a loading screen. CoursesProvider tries again if this fails.
  const id = preferences.currentLanguage;
  const course = id
    ? await loadCourse(id, language.locale).catch(() => undefined)
    : undefined;
  return (
    <StrictMode>
      <ProgressContext value={store}>
        <LanguageProvider initial={language}>
          <CoursesProvider initial={course ? { [id]: course } : {}}>
            <App />
          </CoursesProvider>
        </LanguageProvider>
      </ProgressContext>
    </StrictMode>
  );
}

function Problem(props: {
  problem: 'storage' | 'loading';
  messages?: Messages;
}) {
  const { problem, messages = en } = props;
  return <Notice>{messages.errors[problem]}</Notice>;
}
