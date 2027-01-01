import type { CourseSummary } from '../domain/content/schema.ts';
import { useMessages } from '../app/language.ts';
import { Page } from '../ui/Page.tsx';
import { StepHeading } from '../ui/StepHeading.tsx';
import { EnrolForm } from './EnrolForm.tsx';

export function EnrolScreen({ course }: { course: CourseSummary }) {
  const { courses } = useMessages();
  return (
    <Page header={<StepHeading>{courses.learn(course.name)}</StepHeading>}>
      <EnrolForm course={course} />
    </Page>
  );
}
