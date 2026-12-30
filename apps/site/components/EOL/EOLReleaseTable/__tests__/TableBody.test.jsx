import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { render, screen } from '@testing-library/react';

import EOLReleaseTableBody from '../TableBody';

const releases = [
  { major: 20, version: '20.0.0', latestReleaseDate: '2026-03-24' },
  { major: 16, version: '16.0.0', latestReleaseDate: '2023-08-08' },
];

const vulnerabilities = {
  20: [{ cve: ['CVE-2024-36137'], vulnerable: '20.x', severity: 'low' }],
};

describe('EOLReleaseTableBody', () => {
  it('renders releases that have no vulnerability data', () => {
    render(
      <table>
        <EOLReleaseTableBody
          eolReleases={releases}
          vulnerabilities={vulnerabilities}
        />
      </table>
    );

    const [withData, withoutData] = screen.getAllByRole('row');

    assert.match(withData.textContent, /v20.*1.*low/);
    assert.match(withoutData.textContent, /v16/);
    assert.doesNotMatch(withoutData.textContent, /severity|low/);
  });
});
