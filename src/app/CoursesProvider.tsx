import { useEffect, useState, type ReactNode } from 'react';
import { CoursesContext, loadCourse, type Courses } from './courses.ts';
import { useLanguage } from './language.ts';
import { keepCourses } from './offline.ts';
import { useProgress } from './progressContext.ts';

interface CoursesProviderProps {
  /** Courses that loaded before the first screen. */
  initial: Courses['loaded'];
  children: ReactNode;
}

/** Downloads every course that the learner has started, and keeps it. */
export function CoursesProvider({ initial, children }: CoursesProviderProps) {
  const { preferences } = useProgress();
  const { locale } = useLanguage();
  const [loaded, setLoaded] = useState(initial);
  const [failed, setFailed] = useState<string[]>([]);
  // Text, so that other settings don't load everything again.
  const started = Object.keys(preferences.languages).join(' ');

  useEffect(() => {
    let current = true;
    const load = async (id: string) => {
      try {
        const course = await loadCourse(id, locale);
        if (current) setLoaded((others) => ({ ...others, [id]: course }));
        return course.files;
      } catch (error) {
        console.warn(error);
        if (current) setFailed((others) => [...others, id]);
        return [];
      }
    };
    void Promise.all(started.split(' ').filter(Boolean).map(load))
      .then((files) => (current ? keepCourses(files.flat()) : undefined))
      .catch(console.warn);
    return () => {
      current = false;
    };
  }, [started, locale]);

  return <CoursesContext value={{ loaded, failed }}>{children}</CoursesContext>;
}
