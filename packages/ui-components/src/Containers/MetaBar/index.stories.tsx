import { CodeBracketIcon } from '@heroicons/react/24/outline';

import Badge from '#ui/Common/Badge';
import MetaBar from '#ui/Containers/MetaBar';
import GitHubIcon from '#ui/Icons/Social/GitHub';

import type { Meta as MetaObj, StoryObj } from '@storybook/react-webpack5';

type Story = StoryObj<typeof MetaBar>;
type Meta = MetaObj<typeof MetaBar>;

export const Default: Story = {
  args: {
    items: {
      'components.metabar.lastUpdated': new Date(
        '17 October 2023'
      ).toLocaleDateString(),
      'components.metabar.readingTime': '15 minutes',
      'components.metabar.addedIn': 'v1.0.0',
      'components.metabar.author': 'The Node.js Project',
      'components.metabar.authors': <p>...</p>,
      'components.metabar.contribute': (
        <>
          <GitHubIcon className="fill-neutral-700 dark:fill-neutral-100" />
          <a href="/contribute">Edit this page</a>
        </>
      ),
      'components.metabar.viewAs': (
        <>
          <CodeBracketIcon />
          <a href="/json">JSON</a>
        </>
      ),
    },
    headings: {
      items: [
        {
          value: 'OpenSSL update assessment, and Node.js project plans',
          depth: 1,
          data: { id: 'heading-1' },
        },
        {
          value: 'Summary',
          depth: 2,
          data: { id: 'summary' },
        },
        {
          value: 'Analysis',
          depth: 2,
          data: { id: 'analysis' },
        },
        {
          value: 'The c_rehash script allows command injection (CVE-2022-2068)',
          depth: 3,
          data: { id: 'the_c_rehash' },
        },
        {
          value: 'Contact and future updates',
          depth: 3,
          data: { id: 'contact_and_future_updates' },
        },
        {
          value: 'Email',
          depth: 4,
          data: { id: 'email' },
        },
        {
          value: 'Slack',
          depth: 4,
          data: { id: 'slack' },
        },
        {
          value: '#node-website',
          depth: 5, // h5s do not get shown
          data: { id: 'node-website' },
        },
      ],
    },
  },
};

const SECTIONS = Array.from({ length: 40 }, (_, i) => `section-${i + 1}`);

export const LongTableOfContents: Story = {
  args: {
    items: {},
    heading: 'Table of Contents',
    headings: {
      // @ts-expect-error Type '{ value: React.JSX.Element; depth: number; data: { id: string; }; }' is not assignable to type 'Heading'.
      items: SECTIONS.map(id => ({
        value: (
          <>
            fs.{id}(path, callback){' '}
            <Badge size="small" data-tooltip="Deprecated" tabIndex={0}>
              D
            </Badge>
          </>
        ),
        depth: 2,
        data: { id },
      })),
    },
  },
  render: args => (
    <div className="flex">
      <main>
        {SECTIONS.map(id => (
          <h2 key={id} id={id} className="h-80">
            {id}
          </h2>
        ))}
      </main>

      <div className="w-56">
        <MetaBar {...args} />
      </div>
    </div>
  ),
};

export default { component: MetaBar } as Meta;
