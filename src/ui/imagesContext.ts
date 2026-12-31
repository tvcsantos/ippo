import { createContext } from 'react';
import type { Images } from '../domain/content/images.ts';

/** The drawings of the current course. */
export const ImagesContext = createContext<Images>({});
