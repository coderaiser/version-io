# Version-io [![License][LicenseIMGURL]][LicenseURL] [![NPM version][NPMIMGURL]][NPMURL] [![Build Status][BuildStatusIMGURL]][BuildStatusURL] [![Coverage Status][CoverageIMGURL]][CoverageURL]

[NPMIMGURL]: https://img.shields.io/npm/v/version-io.svg?style=flat
[BuildStatusURL]: https://github.com/coderaiser/version-io/actions?query=workflow%3A%22Node+CI%22 "Build Status"
[BuildStatusIMGURL]: https://github.com/coderaiser/version-io/workflows/Node%20CI/badge.svg
[LicenseIMGURL]: https://img.shields.io/badge/license-MIT-317BF9.svg?style=flat
[NPMURL]: https://npmjs.org/package/version-io "npm"
[LicenseURL]: https://tldrlegal.com/license/mit-license "MIT License"
[CoverageURL]: https://coveralls.io/github/coderaiser/version-io?branch=master
[CoverageIMGURL]: https://coveralls.io/repos/coderaiser/version-io/badge.svg?branch=master&service=github

Semantic versioning tool. Apply `major`, `minor`, `patch` and version to `package.json` or `pyproject.toml` (the nearest one is used).

## Install

`npm i version-io -g`

## How to use?

Show current version:

```
# version
v1.0.0
```

Set new version:

```
# version v1.0.1
# version
v1.0.1
```

Apply minor, major or patch:

```
# version minor
v1.1.0
```

Extended view:

```
# version -e

  1 | {
  2 |     "version": "5.0.0",
  3 |     "engines": {
  4 |         "node": ">=22"
  5 |     }
  6 | }
```

Show help:

```
# version -h
Usage: version [version|major|minor|patch] [options]

Options:
  -h, --help       display this help and exit
  -v, --version    output version of version-io and exit
  -e, --extended   show extended view of manifest
```

Show version of `version-io`:

```
# version -v
v6.4.0
```

Unknown flags exit with code `1` and never touch `package.json` or `pyproject.toml`.

## Use as module

Install `version-io` with:

```
npm i version-io -g
```

## API

### `updateVersion(number: VersionNumber)`

- `VersionNumber` could be new version number or `minor|major|patch`

```js
import {updateVersion} from 'version-io';

await updateVersion('patch');
```

## License

MIT
