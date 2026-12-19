#!/usr/bin/env node

import process from 'node:process';
import {tryToCatch} from 'try-to-catch';
import yargsParser from 'yargs-parser';
import {help, version} from '../lib/cli.js';
import {updateVersion, readManifest} from '../lib/version.js';

const isKeyNotKnown = (key) => !known.has(key);
const {stringify} = JSON;

const args = yargsParser(process.argv.slice(2), {
    boolean: [
        'help',
        'version',
        'extended',
    ],
    alias: {
        help: 'h',
        version: 'v',
        extended: 'e',
    },
    configuration: {
        'parse-numbers': false,
        'parse-positional-numbers': false,
    },
});

const known = new Set([
    '_',
    'help',
    'h',
    'version',
    'v',
    'extended',
    'e',
]);

const [unknown] = Object
    .keys(args)
    .filter(isKeyNotKnown);

if (unknown) {
    console.error(`Unknown argument: '${unknown.length > 1 ? '--' : '-'}${unknown}'`);
    process.exit(1);
}

if (args.help) {
    console.log(help());
    process.exit();
}

if (args.version) {
    console.log(`v${version}`);
    process.exit();
}

const [arg] = args._.map(String);
const isExtended = args.extended;

if (arg) {
    const [e, data] = await tryToCatch(updateVersion, arg);
    
    if (e) {
        console.error(e.message);
        process.exit(1);
    }
    
    if (data)
        console.log(data);
    
    process.exit();
}

const [error, info] = await tryToCatch(readManifest);

if (!error) {
    if (!info)
        process.exit();
    
    if (!isExtended) {
        console.log(info.version || '<no version>');
        process.exit();
    }
    
    const {codeFrameColumns} = await import('@putout/babel');
    
    const result = stringify({
        'version': info.version,
        'requires-python': info['requires-python'],
        'engines': info.engines,
        'peerDependencies': info.peerDependencies,
    }, null, 4);
    
    console.log(codeFrameColumns(result, {}, {
        highlightCode: true,
    }));
    
    process.exit();
}

if (error.code === 'ENOENT')
    process.exit(1);

console.error(error.message);
process.exit(1);
