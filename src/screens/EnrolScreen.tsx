import type { Course } from '../domain/content/schema.ts';
import { Page } from '../ui/Page.tsx';
import { StepHeading } from '../ui/StepHeading.tsx';
import { EnrolForm } from './EnrolForm.tsx';

export function EnrolScreen({ course }: { course: Course }) {
  return (
    <Page header={<StepHeading>Learn {course.name}</StepHeading>}>
      <EnrolForm course={course} />
    </Page>
  );
}
