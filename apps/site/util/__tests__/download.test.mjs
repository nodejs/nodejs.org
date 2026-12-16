import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  parseCompat,
  nextItem,
  OPERATING_SYSTEMS,
  INSTALL_METHODS,
  PACKAGE_MANAGERS,
  PLATFORMS,
} from '#site/util/download';

import { buildReleaseArtifacts } from '../download/archive';

describe('parseCompat', () => {
  it('should handle all OS, install methods, and package managers', () => {
    OPERATING_SYSTEMS.forEach(os => {
      INSTALL_METHODS.forEach(method => {
        PACKAGE_MANAGERS.forEach(pm => {
          const releaseContext = {
            os: os.value,
            installMethod: method.value,
            platform: 'x64',
            version: 'v16.0.0',
            release: { status: 'LTS' },
          };
          const result = parseCompat([os, pm, method], releaseContext);
          assert.ok(Array.isArray(result));
        });
      });
    });
  });

  it('should validate platform compatibility', () => {
    OPERATING_SYSTEMS.forEach(os => {
      const platforms = PLATFORMS[os.value] || [];
      platforms.forEach(platform => {
        const releaseContext = {
          os: os.value,
          installMethod: '',
          platform: platform.value,
          version: 'v16.0.0',
          release: { status: 'LTS' },
        };
        const result = parseCompat([platform], releaseContext);
        assert.equal(result.length, 1);
      });
    });
  });

  it('should enable x64 musl only for releases that publish the artifact', () => {
    const platform = PLATFORMS.LINUX.find(({ value }) => value === 'x64-musl');
    assert.ok(
      platform,
      'Linux x64 musl should be available as a manual option'
    );

    const cases = [
      ['v22.23.3', false],
      ['v22.23.2', true],
      ['v23.11.1', true],
      ['v24.20.0', false],
      ['v24.19.0', true],
      ['v25.0.0', true],
      ['v26.8.0', false],
      ['v26.7.0', true],
      ['v27.0.0', false],
      ['v27.0.0-alpha.1', false],
    ];

    for (const [version, disabled] of cases) {
      const [result] = parseCompat([platform], {
        os: 'LINUX',
        installMethod: '',
        platform: 'x64-musl',
        version,
        release: { status: 'LTS' },
      });

      assert.equal(result.disabled, disabled, `compatibility for ${version}`);
    }
  });

  describe('extended tests', () => {
    it('should disable items if OS is not supported', () => {
      const items = [
        {
          value: 'testItem',
          compatibility: { os: ['MAC'] },
        },
      ];
      const result = parseCompat(items, {
        os: 'WIN',
        installMethod: '',
        platform: '',
        version: 'v16.0.0',
        release: { status: 'LTS' },
      });
      assert.ok(result[0].disabled);
    });

    it('should disable items if installMethod is not supported', () => {
      const items = [
        {
          value: 'testItem',
          compatibility: { installMethod: ['NVM'] },
        },
      ];
      const result = parseCompat(items, {
        os: 'MAC',
        installMethod: 'FNM',
        platform: '',
        version: 'v16.0.0',
        release: { status: 'Current' },
      });
      assert.ok(result[0].disabled);
    });

    it('should disable items if platform is not supported', () => {
      const items = [
        {
          value: 'testItem',
          compatibility: { platform: ['arm64'] },
        },
      ];
      const result = parseCompat(items, {
        os: 'LINUX',
        installMethod: '',
        platform: 'x64',
        version: 'v16.0.0',
        release: { status: 'LTS' },
      });
      assert.ok(result[0].disabled);
    });

    it('should disable items if semver constraint is not satisfied', () => {
      const items = [
        {
          value: 'testItem',
          compatibility: { semver: ['>= 16.9.0'] },
        },
      ];
      const result = parseCompat(items, {
        os: 'MAC',
        installMethod: '',
        platform: 'x64',
        version: 'v16.0.0',
        release: { status: 'LTS' },
      });
      assert.ok(result[0].disabled);
    });

    it('should match semver constraints for pre-release versions', () => {
      const items = [
        {
          value: 'testItem',
          compatibility: { semver: ['>= 16.9.0'] },
        },
        {
          value: 'testItem2',
          compatibility: { semver: ['< 23.0.0'] },
        },
      ];
      const result = parseCompat(items, {
        os: 'MAC',
        installMethod: '',
        platform: 'x64',
        version: 'v27.0.0-alpha.0.0.0',
        release: { status: 'Alpha' },
      });
      assert.equal(result[0].disabled, false);
      assert.ok(result[1].disabled);
    });

    it('should disable items if release status is not supported', () => {
      const items = [
        {
          value: 'testItem',
          compatibility: { releases: ['Current'] },
        },
      ];
      const result = parseCompat(items, {
        os: 'WIN',
        installMethod: '',
        platform: 'x64',
        version: 'v18.0.0',
        release: { status: 'LTS' },
      });
      assert.ok(result[0].disabled);
    });
  });
});

describe('buildReleaseArtifacts', () => {
  it('should list only Apple Silicon binaries for macOS starting with Node.js 27', () => {
    for (const [version, architectures] of [
      ['v26.0.0', ['x64', 'arm64']],
      ['v27.0.0-alpha.0.2.0', ['arm64']],
      ['v27.0.0', ['arm64']],
    ]) {
      const { binaries } = buildReleaseArtifacts(
        { minorVersions: [] },
        version
      );

      assert.deepEqual(
        binaries
          .filter(({ os }) => os === 'MAC')
          .map(({ fileName }) => fileName),
        architectures.map(arch => `node-${version}-darwin-${arch}.tar.gz`),
        version
      );
    }
  });

  it('should list x64 musl only for versions with published artifacts', () => {
    const cases = [
      ['v22.23.3', true],
      ['v22.23.2', false],
      ['v23.11.1', false],
      ['v24.20.0', true],
      ['v24.19.0', false],
      ['v25.0.0', false],
      ['v26.8.0', true],
      ['v26.7.0', false],
      ['v27.0.0', true],
      ['v27.0.0-alpha.1', true],
    ];

    for (const [version, shouldInclude] of cases) {
      const { binaries } = buildReleaseArtifacts(
        { minorVersions: [] },
        version
      );
      const artifact = binaries.find(
        ({ fileName }) => fileName === `node-${version}-linux-x64-musl.tar.xz`
      );

      assert.equal(Boolean(artifact), shouldInclude, `artifact for ${version}`);
    }
  });
});

describe('nextItem', () => {
  it('should find the first valid item if current is invalid', () => {
    const items = [
      { value: 'invalid', disabled: true },
      { value: 'valid', disabled: false },
    ];
    assert.equal(nextItem('invalid', items), 'valid');
    assert.equal(nextItem('valid', items), 'valid');
  });
});

describe('INSTALL_METHODS', () => {
  it('should create icons only when an icon is configured', () => {
    const nvmMethod = INSTALL_METHODS.find(method => method.value === 'NVM');
    const nvmWindowsMethod = INSTALL_METHODS.find(
      method => method.value === 'NVMWINDOWS'
    );
    const asdfMethod = INSTALL_METHODS.find(method => method.value === 'ASDF');

    assert.ok(nvmMethod?.iconImage);
    assert.ok(nvmWindowsMethod?.iconImage);
    assert.equal(asdfMethod?.iconImage, undefined);
  });

  it('should disable Chocolatey for Alpha releases only', () => {
    const choco = INSTALL_METHODS.find(method => method.value === 'CHOCO');
    assert.ok(choco);

    const cases = [
      ['v27.0.0-alpha.0.1.0', 'Alpha', true],
      ['v26.13.0', 'Current', false],
      ['v24.13.0', 'LTS', false],
      ['v18.20.0', 'EOL', false],
    ];

    for (const [version, status, disabled] of cases) {
      const [method] = parseCompat([choco], {
        os: 'WIN',
        installMethod: 'CHOCO',
        platform: 'x64',
        version,
        release: { status },
      });
      assert.equal(method.disabled, disabled, `Chocolatey with ${status}`);
    }
  });
});
