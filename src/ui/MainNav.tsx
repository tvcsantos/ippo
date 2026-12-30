import {
  ChartNoAxesColumn,
  Dumbbell,
  House,
  Route as PathIcon,
  Settings,
} from 'lucide-react';
import {
  mainScreens,
  routeHash,
  type MainScreen,
  type Route,
} from '../app/useHashRoute.ts';
import styles from './MainNav.module.css';

const items: Record<MainScreen, { label: string; Icon: typeof House }> = {
  home: { label: 'Home', Icon: House },
  path: { label: 'Path', Icon: PathIcon },
  practice: { label: 'Practice', Icon: Dumbbell },
  profile: { label: 'Profile', Icon: ChartNoAxesColumn },
  settings: { label: 'Settings', Icon: Settings },
};

export function MainNav({ current }: { current: Route['name'] }) {
  return (
    <nav className={styles.nav} aria-label="Main">
      <ul>
        {mainScreens.map((name) => {
          const { label, Icon } = items[name];
          return (
            <li key={name}>
              <a
                href={routeHash({ name })}
                aria-current={name === current ? 'page' : undefined}
              >
                <Icon size={22} aria-hidden />
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
