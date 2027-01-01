import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { course } from '../../tests/support/learner.ts';
import { summariseCourse } from '../domain/content/course.ts';
import { initialModeChoice, ModeFields } from './ModeFields.tsx';

function modesOffered(codeLanguage: string | undefined) {
  render(
    <ModeFields
      course={{ ...summariseCourse(course), codeLanguage }}
      value={initialModeChoice}
      onChange={() => undefined}
    />,
  );
  return screen
    .getAllByRole('radio')
    .map((radio) => radio.closest('label')?.textContent);
}

it('offers all four modes for a programming language', () => {
  expect(modesOffered('rust')).toEqual([
    expect.stringContaining('From scratch'),
    expect.stringContaining('Experienced developer'),
    expect.stringContaining('Language transition'),
    expect.stringContaining('Refresher'),
  ]);
});

it('offers modes that suit any other subject', () => {
  const modes = modesOffered(undefined);
  expect(modes).toEqual([
    expect.stringContaining('From scratch'),
    expect.stringContaining('Some experience'),
    expect.stringContaining('Refresher'),
  ]);
  expect(modes.join()).not.toMatch(/programming|developer|language/);
});
