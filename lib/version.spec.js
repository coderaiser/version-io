import {test, stub} from 'supertape';
import {tryToCatch} from 'try-to-catch';
import {updateVersion, readManifest} from './version.js';

test('version: readjson', async (t) => {
    const packageUp = stub().resolves('hello');
    const readjson = stub().resolves({
        version: '1.0.0',
    });
    
    const writejson = stub().resolves({
        version: 1,
    });
    
    await updateVersion('minor', {
        packageUp,
        readjson,
        writejson,
    });
    
    t.calledWith(readjson, ['hello']);
    t.end();
});

test('version: writejson', async (t) => {
    const packageUp = stub().resolves('hello');
    const readjson = stub().resolves({
        version: '1.0.0',
    });
    
    const writejson = stub().resolves({
        version: 1,
    });
    
    await updateVersion('minor', {
        packageUp,
        readjson,
        writejson,
    });
    
    const info = {
        version: '1.1.0',
    };
    
    const format = {
        space: 2,
    };
    
    t.calledWith(writejson, ['hello', info, format]);
    t.end();
});

test('version: no overrides', async (t) => {
    const [error] = await tryToCatch(updateVersion);
    
    t.equal(error.message, 'version could not be empty!');
    t.end();
});

test('version: set version: v', async (t) => {
    const packageUp = stub().resolves('hello');
    const readjson = stub().resolves({
        version: '1.0.0',
    });
    
    const writejson = stub().resolves({
        version: 1,
    });
    
    await updateVersion('v1.1.1', {
        packageUp,
        readjson,
        writejson,
    });
    
    const info = {
        version: '1.1.1',
    };
    
    const format = {
        space: 2,
    };
    
    t.calledWith(writejson, ['hello', info, format]);
    t.end();
});

const notValid = async (version) => {
    const packageUp = stub().resolves('hello');
    const readjson = stub().resolves({
        version: '1.0.0',
    });
    
    const writejson = stub();
    
    const [error] = await tryToCatch(updateVersion, version, {
        packageUp,
        readjson,
        writejson,
    });
    
    return [error, writejson];
};

test('version: not valid version: no write', async (t) => {
    const [, writejson] = await notValid('e');
    
    t.notCalled(writejson);
    t.end();
});

test('version: not valid version: message', async (t) => {
    const [error] = await notValid('e');
    
    t.equal(error.message, `Not valid version: 'e'`);
    t.end();
});

test('version: not valid version: word: no write', async (t) => {
    const [, writejson] = await notValid('extended');
    
    t.notCalled(writejson);
    t.end();
});

test('version: not valid version: contains major: no write', async (t) => {
    const [, writejson] = await notValid('majority');
    
    t.notCalled(writejson);
    t.end();
});

test('version: set version: prerelease', async (t) => {
    const packageUp = stub().resolves('hello');
    const readjson = stub().resolves({
        version: '1.0.0',
    });
    
    const writejson = stub();
    
    await updateVersion('v2.0.0-beta.1', {
        packageUp,
        readjson,
        writejson,
    });
    
    const info = {
        version: '2.0.0-beta.1',
    };
    
    const args = ['hello', info, {
        space: 2,
    }];
    
    t.calledWith(writejson, args);
    t.end();
});

test('version: not valid version: minus: no write', async (t) => {
    const [, writejson] = await notValid('-');
    
    t.notCalled(writejson);
    t.end();
});

test('version: not valid version: minus: message', async (t) => {
    const [error] = await notValid('-');
    
    t.equal(error.message, `Not valid version: '-'`);
    t.end();
});

test('version: not valid version: flag: no write', async (t) => {
    const [, writejson] = await notValid('-e');
    
    t.notCalled(writejson);
    t.end();
});

test('version: not valid version: leading zero: no write', async (t) => {
    const [, writejson] = await notValid('01.0.0');
    
    t.notCalled(writejson);
    t.end();
});

test('version: not valid version: numeric prerelease with leading zero: no write', async (t) => {
    const [, writejson] = await notValid('1.0.0-01');
    
    t.notCalled(writejson);
    t.end();
});

test('version: not valid version: two parts: no write', async (t) => {
    const [, writejson] = await notValid('1.0');
    
    t.notCalled(writejson);
    t.end();
});

test('version: set version: build metadata', async (t) => {
    const packageUp = stub().resolves('hello');
    const readjson = stub().resolves({
        version: '1.0.0',
    });
    
    const writejson = stub();
    
    await updateVersion('1.0.0-rc.1+build.5', {
        packageUp,
        readjson,
        writejson,
    });
    
    const args = ['hello', {
        version: '1.0.0-rc.1+build.5',
    }, {
        space: 2,
    }];
    
    t.calledWith(writejson, args);
    t.end();
});

const createPyproject = (version) => `[project]
name = "x"
version = "${version}"
requires-python = ">=3.11"
`;

const pyproject = createPyproject('1.0.0');

const toml = '/hello/pyproject.toml';

test('version: pyproject: minor', async (t) => {
    const packageUp = stub().resolves(toml);
    const readFile = stub().resolves(pyproject);
    const writeFile = stub();
    
    await updateVersion('minor', {
        packageUp,
        readFile,
        writeFile,
    });
    
    t.calledWith(writeFile, [toml, createPyproject('1.1.0')]);
    t.end();
});

test('version: pyproject: read file', async (t) => {
    const packageUp = stub().resolves(toml);
    const readFile = stub().resolves(pyproject);
    const writeFile = stub();
    
    await updateVersion('v2.0.0', {
        packageUp,
        readFile,
        writeFile,
    });
    
    t.calledWith(readFile, [toml, 'utf8']);
    t.end();
});

test('version: pyproject: set version: v', async (t) => {
    const packageUp = stub().resolves(toml);
    const readFile = stub().resolves(pyproject);
    const writeFile = stub();
    
    await updateVersion('v2.0.0', {
        packageUp,
        readFile,
        writeFile,
    });
    
    t.calledWith(writeFile, [toml, createPyproject('2.0.0')]);
    t.end();
});

test('version: pyproject: not valid version: message', async (t) => {
    const packageUp = stub().resolves(toml);
    const readFile = stub().resolves(pyproject);
    const writeFile = stub();
    
    const [error] = await tryToCatch(updateVersion, 'e', {
        packageUp,
        readFile,
        writeFile,
    });
    
    t.equal(error.message, `Not valid version: 'e'`);
    t.end();
});

test('version: pyproject: not valid version: no write', async (t) => {
    const packageUp = stub().resolves(toml);
    const readFile = stub().resolves(pyproject);
    const writeFile = stub();
    
    await tryToCatch(updateVersion, 'e', {
        packageUp,
        readFile,
        writeFile,
    });
    
    t.notCalled(writeFile);
    t.end();
});

test('version: pyproject: no version', async (t) => {
    const packageUp = stub().resolves(toml);
    const readFile = stub().resolves('[project]\nname = "x"\n');
    const writeFile = stub();
    
    const [error] = await tryToCatch(updateVersion, 'minor', {
        packageUp,
        readFile,
        writeFile,
    });
    
    t.equal(error.message, `'project.version' not found`);
    t.end();
});

test('version: no manifest: readjson', async (t) => {
    const packageUp = stub().resolves();
    const readjson = stub().resolves({
        version: '1.0.0',
    });
    
    const writejson = stub();
    
    await updateVersion('minor', {
        packageUp,
        readjson,
        writejson,
    });
    
    t.calledWith(readjson, [undefined]);
    t.end();
});

test('version: readManifest: pyproject', async (t) => {
    const packageUp = stub().resolves(toml);
    const readFile = stub().resolves(pyproject);
    
    const result = await readManifest({
        packageUp,
        readFile,
    });
    
    const expected = {
        'version': '1.0.0',
        'requires-python': '>=3.11',
    };
    
    t.deepEqual(result, expected);
    t.end();
});

test('version: readManifest: package.json', async (t) => {
    const packageUp = stub().resolves('hello');
    const info = {
        version: '3.0.0',
        engines: {
            node: '>=22',
        },
    };
    
    const readjson = stub().resolves(info);
    
    const result = await readManifest({
        packageUp,
        readjson,
    });
    
    t.deepEqual(result, info);
    t.end();
});

test('version: readManifest: no manifest', async (t) => {
    const packageUp = stub().resolves();
    const result = await readManifest({
        packageUp,
    });
    
    t.notOk(result);
    t.end();
});

test('version: readManifest: find up', async (t) => {
    const {name} = await readManifest();
    
    t.equal(name, 'version-io');
    t.end();
});

test('version: readManifest: package.json: message contains file name', async (t) => {
    const packageUp = stub().resolves('/hello/package.json');
    const readjson = stub().rejects(Error('Unexpected token'));
    
    const [error] = await tryToCatch(readManifest, {
        packageUp,
        readjson,
    });
    
    t.equal(error.message, 'package.json: Unexpected token');
    t.end();
});

test('version: readManifest: package.json: keep code', async (t) => {
    const packageUp = stub().resolves('/hello/package.json');
    const error = Error('not found');
    
    error.code = 'ENOENT';
    
    const readjson = stub().rejects(error);
    const [result] = await tryToCatch(readManifest, {
        packageUp,
        readjson,
    });
    
    t.equal(result.code, 'ENOENT');
    t.end();
});

test('version: readManifest: pyproject: not valid', async (t) => {
    const packageUp = stub().resolves(toml);
    const readFile = stub().resolves('[project');
    
    const [error] = await tryToCatch(readManifest, {
        packageUp,
        readFile,
    });
    
    t.match(error.message, /^Not valid pyproject.toml/);
    t.end();
});
