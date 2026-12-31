import { useContext } from 'react';
import type { Image } from '../domain/content/schema.ts';
import { ImagesContext } from './imagesContext.ts';
import styles from './LessonImage.module.css';
import { RichText } from './RichText.tsx';

/** A drawing that is part of the page, so that it follows the theme. */
export function LessonImage({ image }: { image: Image }) {
  const svg = useContext(ImagesContext)[image.file];
  return (
    <figure className={styles.figure}>
      <div
        className={styles.drawing}
        role="img"
        aria-label={image.alt}
        // tools/content/images.ts allows only harmless shapes and text.
        dangerouslySetInnerHTML={{ __html: svg ?? '' }}
      />
      {image.caption && (
        <figcaption className={styles.caption}>
          <RichText text={image.caption} inline />
        </figcaption>
      )}
    </figure>
  );
}
