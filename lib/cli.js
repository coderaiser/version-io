import {readFileSync} from 'node:fs';

const {parse} = JSON;
const pkgUrl = new URL('../package.json', import.meta.url);

export const {version} = parse(readFileSync(pkgUrl, 'utf8'));

export const help = () => `Usage: version [version|major|minor|patch] [options]

Options:
  -h, --help       display this help and exit
  -v, --version    output version of version-io and exit
  -e, --extended   show extended view of manifest

Examples:
  version          show current version
  version v1.0.1   set new version
  version minor    bump minor version`;
