import { expect, it } from 'vitest';
import { course, Learner } from '../../../tests/support/learner.ts';
import { languageStatistics, recentActivity } from './statistics.ts';

it('counts different lessons, reviews and first answers', () => {
  const { progress } = new Learner()
    .lesson('one', [{ exercise: 'one/easy' }])
    .lesson('one', [{ exercise: 'one/easy', correct: false }])
    .review([{ exercise: 'one/easy' }, { exercise: 'one/hard' }]);
  expect(languageStatistics(progress, course.id)).toEqual({
    lessons: 1,
    reviews: 1,
    answers: 4,
    rightFirstTime: 0.75,
  });
});

it('has no score before the first answer', () => {
  const statistics = languageStatistics(new Learner().progress, course.id);
  expect(statistics.rightFirstTime).toBeUndefined();
});

it('shows quiet days as well as active ones', () => {
  const learner = new Learner();
  learner.lesson('one').lesson('one').wait(2).lesson('one');
  expect(
    recentActivity(learner.progress, learner.date, 4).map((d) => d.sessions),
  ).toEqual([0, 2, 0, 1]);
});
