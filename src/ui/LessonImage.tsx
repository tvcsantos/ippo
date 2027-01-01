import { useContext } from 'react';
import { withWords } from '../domain/content/images.ts';
import type { Image } from '../domain/content/schema.ts';
import { useContentLang } from './ContentText.tsx';
import { ImagesContext } from './imagesContext.ts';
import styles from './LessonImage.module.css';
import { RichText } from './RichText.tsx';

/** A drawing that is part of the page, so that it follows the theme. */
export function LessonImage({ image }: { image: Image }) {
  const svg = useContext(ImagesContext)[image.file] ?? '';
  const lang = useContentLang();
  return (
    <figure className={styles.figure}>
      <div
        className={styles.drawing}
        role="img"
        lang={lang}
        aria-label={image.alt}
        // tools/content/images.ts allows only harmless shapes and text.
        dangerouslySetInnerHTML={{ __html: withWords(svg, image.labels ?? {}) }}
      />
      {image.caption && (
        <figcaption className={styles.caption}>
          <RichText text={image.caption} inline />
        </figcaption>
      )}
    </figure>
  );
}
