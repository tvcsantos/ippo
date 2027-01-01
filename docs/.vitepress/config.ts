import { defineConfig } from 'vitepress';

const repository = 'https://github.com/tvcsantos/ippo';

export default defineConfig({
  title: 'Ippo docs',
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
  themeConfig: {
    logo: '/icon.svg',
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: repository }],
    editLink: { pattern: `${repository}/edit/main/docs/:path` },
    nav: [
      { text: 'Lessons', link: '/content/add-content' },
      { text: 'Architecture', link: '/architecture/overview' },
      {
        text: 'Contributing',
        link: `${repository}/blob/main/CONTRIBUTING.md`,
      },
    ],
    sidebar: [
      {
        text: 'Lessons',
        items: [
          { text: 'Add content', link: '/content/add-content' },
          { text: 'Writing style', link: '/content/writing-lessons' },
          { text: 'Content schema', link: '/content/schema' },
          { text: 'Translate', link: '/content/translate' },
        ],
      },
      {
        text: 'Architecture',
        items: [
          { text: 'Overview', link: '/architecture/overview' },
          { text: 'Progress and storage', link: '/architecture/progress' },
          { text: 'Learning rules', link: '/architecture/learning-rules' },
          { text: 'Checking answers', link: '/architecture/evaluation' },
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
      {
        text: 'About Ippo',
        items: [{ text: 'Current limitations', link: '/limitations' }],
      },
    ],
  },
});
