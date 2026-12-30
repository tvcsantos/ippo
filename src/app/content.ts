import { courses } from 'virtual:content';
import type { Course } from '../domain/content/schema.ts';

export { courses };

export function findCourse(id: string): Course | undefined {
  return courses.find((course) => course.id === id);
}
