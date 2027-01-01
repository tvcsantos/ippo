import {
  ChartNoAxesColumn,
  Dumbbell,
  House,
  Route as PathIcon,
  Settings,
} from 'lucide-react';
import { useMessages } from '../app/language.ts';
import {
  mainScreens,
  routeHash,
  type MainScreen,
  type Route,
} from '../app/useHashRoute.ts';
import styles from './MainNav.module.css';

const icons: Record<MainScreen, typeof House> = {
  home: House,
  path: PathIcon,
  practice: Dumbbell,
  profile: ChartNoAxesColumn,
  settings: Settings,
};

export function MainNav({ current }: { current: Route['name'] }) {
  const { navigation } = useMessages();
  return (
    <nav className={styles.nav} aria-label={navigation.label}>
      <ul>
        {mainScreens.map((name) => {
          const Icon = icons[name];
          return (
            <li key={name}>
              <a
                href={routeHash({ name })}
                aria-current={name === current ? 'page' : undefined}
              >
                <Icon size={22} aria-hidden />
                {navigation[name]}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
