import {mkdirSync, mkdtempSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {isEntryPoint} from '../src/internal/entry-point.js';

describe('CLI entry-point detection', () => {
    function fixture(): {module: string; directory: string} {
        const directory = mkdtempSync(join(tmpdir(), 'resilientmq-bin-'));
        const target = join(directory, 'package');
        mkdirSync(target);
        const module = join(target, 'cli.js');
        writeFileSync(module, '');
        return {module, directory};
    }

    it('recognizes a module executed through a link, as npm bin shims do on POSIX', () => {
        const {module, directory} = fixture();
        const link = join(directory, 'linked');
        symlinkSync(join(directory, 'package'), link, 'junction');

        expect(isEntryPoint(join(link, 'cli.js'), pathToFileURL(module).href)).toBe(true);
    });

    it('recognizes a direct execution and ignores imports', () => {
        const {module, directory} = fixture();
        const other = join(directory, 'other.js');
        writeFileSync(other, '');

        expect(isEntryPoint(module, pathToFileURL(module).href)).toBe(true);
        expect(isEntryPoint(other, pathToFileURL(module).href)).toBe(false);
        expect(isEntryPoint(undefined, pathToFileURL(module).href)).toBe(false);
        expect(isEntryPoint(join(directory, 'missing.js'), pathToFileURL(module).href)).toBe(false);
    });
});
