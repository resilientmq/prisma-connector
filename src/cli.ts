#!/usr/bin/env node
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {
    RESILIENTMQ_PRISMA_MODELS,
    PrismaSchemaManager,
    getResilientMqPrismaModels,
    type PrismaSchemaInstallOptions,
    type SupportedPrismaProvider
} from './schema/index.js';
import {isEntryPoint} from './internal/entry-point.js';

interface CliOptions {
    command: 'init' | 'check' | 'print' | 'help';
    schema?: string;
    migrate: boolean;
    migrationName: string;
    provider?: SupportedPrismaProvider;
    metrics: boolean;
    inboxTable?: string;
    outboxTable?: string;
    metricsTable?: string;
}

/** Writable stream surface used by the command-line interface. */
export interface PrismaCliWriter {
    /** Writes one user-facing message. */
    write(message: string): unknown;
}

/** Executes application-local Prisma commands. */
export interface PrismaCommandExecutor {
    /** Runs Prisma with the supplied arguments or throws when it fails. */
    execute(args: string[]): void;
}

/** Dependencies accepted by the command-line interface. */
export interface PrismaConnectorCliOptions {
    /** Application directory used for schema and binary discovery. */
    cwd?: string;

    /** Standard output writer. */
    stdout?: PrismaCliWriter;

    /** Standard error writer. */
    stderr?: PrismaCliWriter;

    /** Prisma command executor. */
    commandExecutor?: PrismaCommandExecutor;
}

/** Executes the Prisma binary installed by the consuming application. */
export class LocalPrismaCommandExecutor implements PrismaCommandExecutor {
    /** Creates an executor rooted at the supplied application directory. */
    constructor(private readonly cwd = process.cwd()) {}

    /** Runs an application-local Prisma command synchronously with the current Node.js executable. */
    execute(args: string[]): void {
        const result = spawnSync(process.execPath, [this.resolveEntry(), ...args], {cwd: this.cwd, stdio: 'inherit'});
        if (result.error) throw result.error;
        if (result.status !== 0) throw new Error(`Prisma ${args[0]} failed with exit code ${result.status ?? 'unknown'}`);
    }

    private resolveEntry(): string {
        const directory = resolve(this.cwd, 'node_modules', 'prisma');
        const manifest = resolve(directory, 'package.json');
        if (existsSync(manifest)) {
            const {bin} = JSON.parse(readFileSync(manifest, 'utf8')) as {bin?: string | Record<string, string>};
            const entry = typeof bin === 'string' ? bin : bin?.prisma;
            if (entry && existsSync(resolve(directory, entry))) return resolve(directory, entry);
        }
        throw new Error('Prisma CLI is not installed in the application');
    }
}

/** Object-oriented command-line facade with injectable I/O and process execution. */
export class PrismaConnectorCli {
    private readonly cwd: string;
    private readonly stdout: PrismaCliWriter;
    private readonly stderr: PrismaCliWriter;
    private readonly schemaManager: PrismaSchemaManager;
    private readonly commandExecutor: PrismaCommandExecutor;

    /** Creates a command-line facade for one application directory. */
    constructor(options: PrismaConnectorCliOptions = {}) {
        this.cwd = resolve(options.cwd ?? process.cwd());
        this.stdout = options.stdout ?? process.stdout;
        this.stderr = options.stderr ?? process.stderr;
        this.schemaManager = new PrismaSchemaManager({cwd: this.cwd});
        this.commandExecutor = options.commandExecutor ?? new LocalPrismaCommandExecutor(this.cwd);
    }

    /** Executes one CLI invocation and returns its process exit code. */
    run(argv = process.argv.slice(2)): number {
        try {
            const options = parseArguments(argv);
            if (options.command === 'help') {
                this.stdout.write(helpText());
                return 0;
            }
            if (options.command === 'print') {
                const schemaOptions = toSchemaOptions(options);
                this.stdout.write(`${options.provider
                    ? getResilientMqPrismaModels({...schemaOptions, provider: options.provider})
                    : hasSchemaFeatures(options) ? getResilientMqPrismaModels(schemaOptions) : RESILIENTMQ_PRISMA_MODELS}\n`);
                return 0;
            }

            const schemaPath = this.schemaManager.resolveSchemaPath(options.schema);
            const schemaOptions = toSchemaOptions(options);
            if (options.command === 'check') return this.checkSchema(schemaPath, schemaOptions);

            const update = this.schemaManager.update(schemaPath, schemaOptions);
            this.stdout.write(update.changed
                ? `Added ${update.addedModels.join(', ')} to ${update.path}\n`
                : `ResilientMQ Prisma models are already current in ${update.path}\n`);
            const prismaSchemaTarget = resolvePrismaCommandTarget(update.path);
            this.commandExecutor.execute(['format', '--schema', prismaSchemaTarget]);
            if (options.migrate) {
                this.commandExecutor.execute(['migrate', 'dev', '--schema', prismaSchemaTarget, '--name', options.migrationName]);
            }
            return 0;
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.stderr.write(`resilientmq-prisma: ${message}\n`);
            return 1;
        }
    }

    private checkSchema(schemaPath: string, options: PrismaSchemaInstallOptions): number {
        const update = this.schemaManager.prepareUpdate(schemaPath, options);
        if (update.changed) {
            this.stderr.write(`ResilientMQ Prisma models are missing from ${update.path}\n`);
            return 1;
        }
        this.stdout.write(`ResilientMQ Prisma models are current in ${update.path}\n`);
        return 0;
    }
}

/** Executes the ResilientMQ Prisma schema CLI. */
export function runCli(argv = process.argv.slice(2)): number {
    return new PrismaConnectorCli().run(argv);
}

function parseArguments(argv: string[]): CliOptions {
    const first = argv[0] ?? 'help';
    const command = first === 'schema' ? argv[1] ?? 'help' : first;
    const offset = first === 'schema' ? 2 : 1;
    if (!['init', 'check', 'print', 'help', '--help', '-h'].includes(command)) {
        throw new Error(`Unknown command "${command}"`);
    }
    const normalized = command === '--help' || command === '-h' ? 'help' : command as CliOptions['command'];
    const options: CliOptions = {
        command: normalized,
        migrate: false,
        metrics: false,
        migrationName: 'add_resilientmq_event_store'
    };
    for (let index = offset; index < argv.length; index += 1) {
        const argument = argv[index];
        if (argument === '--migrate') options.migrate = true;
        else if (argument === '--metrics') options.metrics = true;
        else if (argument === '--schema') options.schema = requireValue(argv, ++index, argument);
        else if (argument === '--migration-name') options.migrationName = requireValue(argv, ++index, argument);
        else if (argument === '--provider') options.provider = parseProvider(requireValue(argv, ++index, argument));
        else if (argument === '--inbox-table') options.inboxTable = requireValue(argv, ++index, argument);
        else if (argument === '--outbox-table') options.outboxTable = requireValue(argv, ++index, argument);
        else if (argument === '--metrics-table') options.metricsTable = requireValue(argv, ++index, argument);
        else throw new Error(`Unknown option "${argument}"`);
    }
    return options;
}

function parseProvider(value: string): SupportedPrismaProvider {
    if (value === 'postgresql' || value === 'mysql' || value === 'sqlite') return value;
    throw new Error(`Unsupported Prisma provider "${value}"`);
}

function requireValue(argv: string[], index: number, option: string): string {
    const value = argv[index];
    if (!value) throw new Error(`${option} requires a value`);
    return value;
}

function toSchemaOptions(options: CliOptions): PrismaSchemaInstallOptions {
    const tables = Object.fromEntries([
        ['inbox', options.inboxTable],
        ['outbox', options.outboxTable],
        ['metrics', options.metricsTable]
    ].filter((entry): entry is [string, string] => entry[1] !== undefined));
    return {
        metrics: options.metrics || options.metricsTable !== undefined,
        ...(Object.keys(tables).length > 0 ? {tables} : {})
    };
}

function hasSchemaFeatures(options: CliOptions): boolean {
    return options.metrics || options.inboxTable !== undefined
        || options.outboxTable !== undefined || options.metricsTable !== undefined;
}

function resolvePrismaCommandTarget(schemaPath: string): string {
    const directory = dirname(schemaPath);
    if (!existsSync(directory) || !statSync(directory).isDirectory()) return schemaPath;
    const schemaFiles = readdirSync(directory).filter(name => name.endsWith('.prisma'));
    return schemaFiles.length > 1 ? directory : schemaPath;
}

function helpText(): string {
    return `Usage: resilientmq-prisma <command> [options]

Commands:
  init           Add the ResilientMQ models and run prisma format
  schema check   Fail when the ResilientMQ models are missing
  schema print   Print the models without modifying a file

Options:
  --schema <path>          Prisma schema file or multi-file schema directory
  --migrate                Run prisma migrate dev after updating the schema
  --migration-name <name>  Migration name used with --migrate
  --provider <provider>    Provider used by schema print: postgresql, mysql, sqlite
  --metrics                Add the optional event-oriented metrics model
  --inbox-table <name>     Physical inbox table name used by @@map
  --outbox-table <name>    Physical outbox table name used by @@map
  --metrics-table <name>   Physical metrics table name used by @@map
`;
}

if (isEntryPoint(process.argv[1], import.meta.url)) {
    process.exitCode = runCli();
}
