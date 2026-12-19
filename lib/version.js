import assert from 'node:assert';
import {basename} from 'node:path';
import {
    readFile as _readFile,
    writeFile as _writeFile,
} from 'node:fs/promises';
import _readjson from 'readjson';
import _writejson from 'writejson';
import minor from 'minor';
import {parse} from 'semver';
import {findUp} from 'find-up';
import {
    getVersion,
    getRequiresPython,
    setVersion,
} from 'pyproject';
import {tryToCatch} from 'try-to-catch';

const _packageUp = () => findUp(['package.json', 'pyproject.toml']);

const isPyproject = (name) => name?.endsWith('pyproject.toml');

export const readManifest = async (overrides = {}) => {
    const {
        packageUp = _packageUp,
        readjson = _readjson,
        readFile = _readFile,
    } = overrides;
    
    const name = await packageUp();
    
    if (!name)
        return null;
    
    if (isPyproject(name)) {
        const text = await readFile(name, 'utf8');
        
        return {
            'version': getVersion(text),
            'requires-python': getRequiresPython(text),
        };
    }
    
    const [error, info] = await tryToCatch(readjson, name);
    
    if (error) {
        error.message = `${basename(name)}: ${error.message}`;
        throw error;
    }
    
    return info;
};

export const updateVersion = async (version, overrides = {}) => {
    const {
        packageUp = _packageUp,
        readjson = _readjson,
        writejson = _writejson,
        readFile = _readFile,
        writeFile = _writeFile,
    } = overrides;
    
    assert(version, 'version could not be empty!');
    
    const name = await packageUp();
    
    if (isPyproject(name))
        return await updatePyproject(name, version, {
            readFile,
            writeFile,
        });
    
    const json = await readjson(name);
    
    await update(name, version, json, {
        writejson,
    });
};

async function updatePyproject(name, version, {readFile, writeFile}) {
    const text = await readFile(name, 'utf8');
    
    await writeFile(name, setVersion(text, version));
}

const mmpRegExp = /^(major|minor|patch)$/;

async function update(name, version, info, {writejson}) {
    const semver = parse(version);
    
    if (mmpRegExp.test(version))
        version = minor(version, info.version);
    else if (semver)
        version = semver.raw.replace(/^v/, '');
    else
        throw Error(`Not valid version: '${version}'`);
    
    info.version = version;
    
    await writejson(name, info, {
        space: 2,
    });
}
