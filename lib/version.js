import assert from 'node:assert';
import _readjson from 'readjson';
import _writejson from 'writejson';
import minor from 'minor';
import {parse} from 'semver';
import {packageUp as _packageUp} from 'package-up';

export const updateVersion = async (version, overrides = {}) => {
    const {
        packageUp = _packageUp,
        readjson = _readjson,
        writejson = _writejson,
    } = overrides;
    
    assert(version, 'version could not be empty!');
    
    const name = await packageUp();
    const json = await readjson(name);
    
    await update(name, version, json, {
        writejson,
    });
};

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
