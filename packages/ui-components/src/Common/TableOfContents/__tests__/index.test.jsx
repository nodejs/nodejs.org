import { render } from '@testing-library/react';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import TableOfContents from '..';

describe('TableOfContents', () => {
  it('renders nothing when there are no headings to list', () => {
    const { container } = render(
      <TableOfContents headings={[]} summaryTitle="On this page" />
    );

    assert.equal(container.querySelector('details'), null);
  });
});
