import { render, screen } from '@testing-library/react';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import SearchBox from '#ui/Common/Search';

describe('SearchBox', () => {
  it('renders the shortcut badge when a label is given', () => {
    render(<SearchBox client={null} openShortcutLabel="Ctrl K" />);

    assert.ok(screen.getByText('Ctrl K'));
  });

  it('renders no shortcut badge without a label', () => {
    render(<SearchBox client={null} placeholder="Search" />);

    assert.equal(screen.queryByText(/(⌘|Ctrl) K/), null);
  });
});
