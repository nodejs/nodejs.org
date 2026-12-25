import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { create, insertMultiple, search } from '@orama/orama';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Search from '../index';

describe('Search', () => {
  it('keeps partial matches and the query when selecting a facet', async () => {
    const db = create({
      schema: {
        title: 'string',
        href: 'string',
        siteSection: 'string',
      },
    });

    await insertMultiple(db, [
      {
        title: 'Getting Started',
        href: '/learn/getting-started',
        siteSection: 'Learn',
      },
      {
        title: 'Getting Secure',
        href: '/learn/security',
        siteSection: 'Security Best Practices',
      },
    ]);
    db.search = async params => search(db, params);

    const placeholder = 'Search the docs';
    const query = 'getting started';

    render(<Search client={db} placeholder={placeholder} />);

    await userEvent.click(
      screen.getByRole('button', { name: /Search the docs/ })
    );
    const input = screen.getByPlaceholderText(placeholder);
    // Apply Orama's dialog display style, which is absent in the test DOM.
    input.closest('dialog').style.display = 'flex';
    await userEvent.type(input, query);

    const securityFacet = await screen.findByRole('button', {
      name: /Security Best Practices\s*\(1\)/,
    });
    assert.ok(screen.getByRole('link', { name: 'Getting Started' }));

    await userEvent.click(securityFacet);

    await waitFor(() => {
      assert.equal(
        screen.queryByRole('link', { name: 'Getting Started' }),
        null
      );
      assert.ok(screen.getByRole('link', { name: 'Getting Secure' }));
      assert.equal(screen.getByRole('searchbox').value, query);
    });
  });
});
