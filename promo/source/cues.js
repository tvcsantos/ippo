// Every moment that both the picture and the sound need. Seconds, on a 0.6 s beat.
// The story starts at 0, after an opening on the logo that runs before it.
export const OPENING = 1.8;
/** Length of the whole video, with the opening. */
export const DURATION = OPENING + 50.4;
export const BEAT = 0.6;

export const mountainFalls = 4.8;
/** Landings on the trail after the mountain becomes a path. */
export const trailHops = [7.8, 8.4, 9.0, 9.6];
export const logoIn = 10.8;

/** Each scene opens from a stone at this time. */
export const wipes = {
  courses: 13.2,
  lesson: 18.6,
  mistake: 27.0,
  memory: 33.6,
  yours: 39.6,
  end: 44.4,
};

export const courseHops = [14.4, 15.3, 16.2, 17.1];

/** Progress stones in the lesson, with the screen that each one opens. */
export const lessonHops = [20.4, 21.6, 22.8, 23.1, 23.4, 23.7];
export const lessonRight = [21.0, 22.2, 25.2];
export const orderMoves = [24.0, 24.3, 24.6];
export const lessonDone = 25.8;

export const mistake = {
  pick: 28.2,
  wrong: 28.8,
  again: 30.6,
  repick: 31.2,
  right: 31.8,
};

export const memoryHops = [36.0, 36.3, 36.6, 36.9];
export const reviewCard = 35.4;

export const yoursLines = [40.2, 40.8, 41.4, 42.3];

export const endHops = [45.0, 45.6, 46.2, 46.8];
export const endTitle = 46.8;
export const endLink = 48.0;
