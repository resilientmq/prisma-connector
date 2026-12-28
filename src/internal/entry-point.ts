import {realpathSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

/**
 * Tells whether the executed script is the given module, following symbolic links on both sides.
 * Returns `false` when there is no executed script or either file cannot be resolved.
 */
export function isEntryPoint(executedPath: string | undefined, moduleUrl: string): boolean {
    if (!executedPath) return false;
    try {
        return realpathSync(resolve(executedPath)) === realpathSync(fileURLToPath(moduleUrl));
    } catch {
        return false;
    }
}
