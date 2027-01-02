import { createCssVariablesTheme } from 'shiki';
import { defineConfig } from 'vitepress';

const repository = 'https://github.com/tvcsantos/ippo';
const app = 'https://tiago.santos.com.pt/ippo/';

export default defineConfig({
  title: 'Ippo',
  description: 'How Ippo works, and how to add to it.',
  lang: 'en-GB',
  // The app and its documentation share one site, such as /ippo/docs/.
  base: `${process.env.BASE_PATH ?? '/'}docs/`,
  outDir: '../dist-docs',
  head: [
    [
      'link',
      {
        rel: 'icon',
        type: 'image/svg+xml',
        href: `${process.env.BASE_PATH ?? '/'}docs/icon.svg`,
      },
    ],
  ],
  markdown: {
    // The same colours for code as in the app.
    theme: createCssVariablesTheme({ variablePrefix: '--code-' }),
  },
  themeConfig: {
    logo: '/icon.svg',
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: repository }],
    editLink: { pattern: `${repository}/edit/main/docs/:path` },
    nav: [
      { text: 'Open Ippo', link: app },
      { text: 'Lessons', link: '/content/add-lesson' },
      { text: 'Architecture', link: '/architecture/overview' },
      {
        text: 'Contributing',
        link: `${repository}/blob/main/CONTRIBUTING.md`,
      },
    ],
    sidebar: [
      {
        text: 'Start here',
        items: [
          { text: 'Get started', link: '/get-started' },
          { text: 'Current limitations', link: '/limitations' },
        ],
      },
      {
        text: 'Lessons',
        items: [
          { text: 'Add a lesson', link: '/content/add-lesson' },
          { text: 'Writing style', link: '/content/writing-lessons' },
          { text: 'Add to a lesson', link: '/content/extend-lesson' },
          { text: 'Add a course', link: '/content/add-course' },
          { text: 'Translate', link: '/content/translate' },
          { text: 'Content schema', link: '/content/schema' },
        ],
      },
      {
        text: 'Architecture',
        items: [
          { text: 'Overview', link: '/architecture/overview' },
          { text: 'Learning rules', link: '/architecture/learning-rules' },
          { text: 'Checking answers', link: '/architecture/evaluation' },
          { text: 'Progress and storage', link: '/architecture/progress' },
        ],
      },
      {
        text: 'Code',
        items: [
          { text: 'Development', link: '/contributing/development' },
          {
            text: 'Add an exercise type',
            link: '/contributing/add-exercise-type',
          },
        ],
      },
    ],
  },
});
