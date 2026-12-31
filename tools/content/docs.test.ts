import { readFile } from 'node:fs/promises';
import { parse } from 'yaml';
import { expect, test } from 'vitest';
import { z } from 'zod';
import {
  conceptSchema,
  courseSchema,
  exerciseSchema,
  imageSchema,
  lessonSchema,
  unitSchema,
} from '../../src/domain/content/schema.ts';

/** The YAML examples on a page of the developer guide. */
async function examples(page: string): Promise<unknown[]> {
  const text = await readFile(`docs/content/${page}.md`, 'utf8');
  return [...text.matchAll(/^( *)```yaml\n([\s\S]*?)^ *```$/gm)].map(
    ([, indent = '', code = '']) =>
      parse(code.replaceAll(new RegExp(`^${indent}`, 'gm'), '')) as unknown,
  );
}

test('the guide to adding content has valid examples', async () => {
  const [
    concepts,
    unit,
    lesson,
    exercises,
    image,
    comparison,
    newCourse,
    ...rest
  ] = await examples('add-content');
  z.array(conceptSchema).parse(concepts);
  unitSchema.parse(unit);
  lessonSchema.parse(lesson);
  z.array(exerciseSchema).parse(exercises);
  courseSchema.parse(newCourse);
  z.object({ image: imageSchema }).parse(image);
  expect(comparison).toHaveProperty('comparisons.kotlin.body');
  expect(rest).toEqual([]);
});

test('the schema page has a valid example of every exercise type', async () => {
  const exercises = (await examples('schema')).flatMap((example) =>
    z.array(exerciseSchema).parse(example),
  );
  expect(exercises.map(({ type }) => type)).toEqual(
    exerciseSchema.options.map(({ shape }) => shape.type.value),
  );
});
