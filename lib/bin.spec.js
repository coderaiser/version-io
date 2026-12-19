import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {
    mkdtemp,
    readFile,
    writeFile,
} from 'node:fs/promises';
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

const pkg = '{\n  "name": "a",\n  "version": "1.0.0"\n}\n';

test('version: bin: -h: does not write to package.json', async (t) => {
    const cwd = await create('package.json', pkg);
    
    await tryToCatch(run, 'node', [bin, '-h'], {
        cwd,
    });
    
    const content = await readFile(join(cwd, 'package.json'), 'utf8');
    
    t.equal(content, pkg);
    t.end();
});

test('version: bin: --help: does not write to package.json', async (t) => {
    const cwd = await create('package.json', pkg);
    
    await tryToCatch(run, 'node', [bin, '--help'], {
        cwd,
    });
    
    const content = await readFile(join(cwd, 'package.json'), 'utf8');
    
    t.equal(content, pkg);
    t.end();
});

test('version: bin: -h: usage', async (t) => {
    const cwd = await create('package.json', pkg);
    const {stdout} = await run('node', [bin, '-h'], {
        cwd,
    });
    
    t.match(stdout, 'Usage: version');
    t.end();
});

test('version: bin: --help: usage', async (t) => {
    const cwd = await create('package.json', pkg);
    const {stdout} = await run('node', [bin, '--help'], {
        cwd,
    });
    
    t.match(stdout, 'Usage: version');
    t.end();
});

test('version: bin: -v: version of version-io', async (t) => {
    const cwd = await create('package.json', pkg);
    const {stdout} = await run('node', [bin, '-v'], {
        cwd,
    });
    
    t.match(stdout, /^v\d+\.\d+\.\d+\n$/);
    t.end();
});

test('version: bin: --version: version of version-io', async (t) => {
    const cwd = await create('package.json', pkg);
    const {stdout} = await run('node', [bin, '--version'], {
        cwd,
    });
    
    t.match(stdout, /^v\d+\.\d+\.\d+\n$/);
    t.end();
});

test('version: bin: -v: does not write to package.json', async (t) => {
    const cwd = await create('package.json', pkg);
    
    await run('node', [bin, '-v'], {
        cwd,
    });
    
    const content = await readFile(join(cwd, 'package.json'), 'utf8');
    
    t.equal(content, pkg);
    t.end();
});

test('version: bin: unknown flag: exit code', async (t) => {
    const cwd = await create('package.json', pkg);
    const [error] = await tryToCatch(run, 'node', [bin, '--hlep'], {
        cwd,
    });
    
    t.equal(error.code, 1);
    t.end();
});

test('version: bin: unknown flag: no write', async (t) => {
    const cwd = await create('package.json', pkg);
    
    await tryToCatch(run, 'node', [bin, '--hlep'], {
        cwd,
    });
    
    const content = await readFile(join(cwd, 'package.json'), 'utf8');
    
    t.equal(content, pkg);
    t.end();
});

test('version: bin: version still applied', async (t) => {
    const cwd = await create('package.json', pkg);
    
    await run('node', [bin, 'v1.0.1'], {
        cwd,
    });
    
    const content = await readFile(join(cwd, 'package.json'), 'utf8');
    
    t.match(content, /"version": "1.0.1"/);
    t.end();
});
