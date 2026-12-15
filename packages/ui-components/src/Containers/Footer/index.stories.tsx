import Footer from '#ui/Containers/Footer';

import type { Meta as MetaObj, StoryObj } from '@storybook/react-webpack5';

type Story = StoryObj<typeof Footer>;
type Meta = MetaObj<typeof Footer>;

export const Default: Story = {
  args: {
    navigation: {
      footerLinks: [
        { link: '/', text: 'Home' },
        { link: 'https://openjsf.org', text: 'OpenJS Foundation' },
      ],
      socialLinks: [
        { icon: 'github', link: 'https://github.com', alt: 'GitHub' },
        { icon: 'twitter', link: 'https://twitter.com', alt: 'Twitter' },
        { icon: 'slack', link: 'https://slack.com', alt: 'Slack' },
        { icon: 'linkedin', link: 'https://linkedin.com', alt: 'LinkedIn' },
        { icon: 'bluesky', link: 'https://bsky.app', alt: 'Bluesky' },
      ],
    },
  },
};

export default { component: Footer } as Meta;
