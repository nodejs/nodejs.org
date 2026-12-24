import { render } from '@testing-library/react';
import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';

let os;
let searchBoxProps;

mock.module('#site/hooks/useDetectOS', {
  defaultExport: () => ({ os }),
});

mock.module('@node-core/ui-components/Common/Search', {
  defaultExport: props => {
    searchBoxProps = props;
    return null;
  },
});

describe('Search', () => {
  let Search;

  before(async () => {
    Search = (await import('#site/components/Search')).default;
  });

  beforeEach(() => {
    searchBoxProps = undefined;
  });

  for (const [detected, expected] of [
    ['MAC', '⌘ K'],
    ['WIN', 'Ctrl K'],
    ['LINUX', 'Ctrl K'],
    ['LOADING', undefined],
  ]) {
    it(`passes ${expected ?? 'no'} shortcut label for ${detected}`, () => {
      os = detected;
      render(<Search />);

      assert.equal(searchBoxProps.openShortcutLabel, expected);
    });
  }
});
