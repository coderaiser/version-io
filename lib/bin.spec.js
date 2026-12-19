import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdtemp, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'supertape';
import {tryToCatch} from 'try-to-catch';

const run = promisify(execFile);
const bin = new URL('../bin/version.js', import.meta.url).pathname;

const create = async (name, content) => {
    const cwd = await mkdtemp(join(tmpdir(), 'version-io-'));
    
    await writeFile(join(cwd, name), content);
    
    return cwd;
};

test('version: bin: not valid pyproject.toml: exit code', async (t) => {
    const cwd = await create('pyproject.toml', '[project');
    const [error] = await tryToCatch(run, 'node', [bin], {
        cwd,
    });
    
    t.equal(error.code, 1);
    t.end();
});

test('version: bin: not valid pyproject.toml: message', async (t) => {
    const cwd = await create('pyproject.toml', '[project');
    const [error] = await tryToCatch(run, 'node', [bin], {
        cwd,
    });
    
    t.match(error.stderr, /Not valid pyproject.toml \(1:9\)/);
    t.end();
});

test('version: bin: not valid package.json: exit code', async (t) => {
    const cwd = await create('package.json', '{bad');
    const [error] = await tryToCatch(run, 'node', [bin], {
        cwd,
    });
    
    t.equal(error.code, 1);
    t.end();
});

test('version: bin: pyproject.toml: version', async (t) => {
    const cwd = await create('pyproject.toml', '[project]\nversion = "1.2.3"\n');
    const {stdout} = await run('node', [bin], {
        cwd,
    });
    
    t.equal(stdout, '1.2.3\n');
    t.end();
});
