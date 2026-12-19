#!/usr/bin/env node

import process from 'node:process';
import {tryToCatch} from 'try-to-catch';
import {updateVersion, readManifest} from '../lib/version.js';

const {stringify} = JSON;

const [arg] = process.argv.slice(2);

const isExtended = arg && arg === '-e';

if (/^(-v|--version)$/.test(arg))
    process.exit();

if (arg && !isExtended) {
    if (arg.startsWith('-')) {
        console.error(`Unknown argument: '${arg}'`);
        process.exit(1);
    }
    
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
