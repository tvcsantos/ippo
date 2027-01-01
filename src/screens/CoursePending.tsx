import { useCourses } from '../app/courses.ts';
import { useMessages } from '../app/language.ts';
import { routeHash } from '../app/useHashRoute.ts';
import type { CourseSummary } from '../domain/content/schema.ts';
import { Button } from '../ui/Button.tsx';
import { Page } from '../ui/Page.tsx';
import { StepHeading } from '../ui/StepHeading.tsx';
import styles from './CoursePending.module.css';

/** Stands in for a course while it downloads, or when it can't. */
export function CoursePending({ course }: { course: CourseSummary }) {
  const failed = useCourses().failed.includes(course.id);
  const { errors, loading, titles } = useMessages();
  return (
    <Page>
      <div className={styles.pending}>
        <StepHeading>{course.name}</StepHeading>
        <p role="status">{failed ? errors.course(course.name) : loading}</p>
        {failed && (
          <>
            {/* Browsers can remember a failed download until a reload. */}
            <Button
              onClick={() => {
                window.location.reload();
              }}
            >
              {errors.reload}
            </Button>
            <p>
              <a href={routeHash({ name: 'courses' })}>{titles.courses}</a>
            </p>
          </>
        )}
      </div>
    </Page>
  );
}
