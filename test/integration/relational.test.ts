import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {PrismaMariaDb} from '@prisma/adapter-mariadb';
import {PrismaPg} from '@prisma/adapter-pg';
import type {EventMessage} from '@resilientmq/core';
import {createPrismaEventStores, type PrismaClientLike} from '../../src/index.js';

interface IntegrationPrismaClient extends PrismaClientLike {
    $disconnect(): Promise<void>;
    resilientMqInboxEvent: {deleteMany(): Promise<unknown>};
    resilientMqOutboxEvent: {
        deleteMany(): Promise<unknown>;
        findFirstOrThrow(): Promise<Record<string, unknown>>;
    };
    resilientMqMetricEvent: {deleteMany(): Promise<unknown>; findMany(): Promise<Array<Record<string, unknown>>>};
}

type PrismaClientConstructor = new (options: {adapter: unknown}) => IntegrationPrismaClient;

const provider = process.env.TEST_DATABASE_PROVIDER;
const enabled = provider === 'postgresql' || provider === 'mysql';
const integration = enabled ? describe : describe.skip;

integration(`Prisma 7 ${provider ?? 'relational'} integration`, () => {
    let prisma: IntegrationPrismaClient;
    const message: EventMessage = {messageId: 'relational-event', type: 'integration.test', payload: {valid: true}};

    beforeAll(async () => {
        const generated = provider === 'postgresql' ? 'generated-postgresql' : 'generated-mysql';
        const moduleUrl = pathToFileURL(resolve(`test/integration/${generated}/client.ts`)).href;
        const module = await import(moduleUrl) as {PrismaClient: PrismaClientConstructor};
        const url = process.env.DATABASE_URL;
        if (!url) throw new Error('DATABASE_URL is required for relational integration tests');
        const adapter = provider === 'postgresql' ? new PrismaPg(url) : new PrismaMariaDb(url);
        prisma = new module.PrismaClient({adapter});
    });

    beforeEach(async () => {
        await prisma.resilientMqInboxEvent.deleteMany();
        await prisma.resilientMqOutboxEvent.deleteMany();
        await prisma.resilientMqMetricEvent.deleteMany();
    });

    afterAll(async () => {
        await prisma.$disconnect();
    });

    it('preserves exclusive inbox and outbox ownership under contention', async () => {
        const stores = createPrismaEventStores({client: prisma, namespace: 'relational'});
        const inboxClaims = await Promise.all(Array.from({length: 24}, (_, index) => stores.consumer.claimConsumeEvent({
            event: message,
            serviceId: 'consumer',
            instanceId: `consumer-${index}`,
            attempt: 1,
            leaseDurationMs: 30_000,
            now: Date.now()
        })));
        expect(inboxClaims.filter(claim => claim.outcome === 'acquired')).toHaveLength(1);

        const messages = Array.from({length: 48}, (_, index) => ({...message, messageId: `publish-${index}`}));
        await Promise.all(messages.map(event => stores.publisher.saveEvent(event)));
        const batches = await Promise.all(Array.from({length: 6}, (_, index) => stores.publisher.claimPendingEvents({
            serviceId: 'publisher',
            instanceId: `publisher-${index}`,
            limit: 8,
            leaseDurationMs: 30_000,
            now: Date.now()
        })));
        const claimed = batches.flat().map(claim => claim.event.messageId);
        expect(claimed).toHaveLength(48);
        expect(new Set(claimed)).toHaveLength(48);
    });

    it('claims never attempted events before released ones', async () => {
        const stores = createPrismaEventStores({client: prisma, namespace: 'relational'});
        const owner = {serviceId: 'publisher', instanceId: 'one', leaseDurationMs: 30_000};
        const released: EventMessage = {messageId: 'released', payload: {}};
        await stores.publisher.saveEvent(released);
        const claim = await stores.publisher.claimPublishEvent({...owner, event: released, now: 1_000});
        await stores.publisher.releasePublishEvent({
            ...owner, event: released, fencingToken: claim!.fencingToken, now: 1_000, nextAttemptAt: 1_000
        });
        await stores.publisher.saveEvent({messageId: 'never-attempted', payload: {}});

        const claims = await stores.publisher.claimPendingEvents({...owner, limit: 1, now: 2_000});

        expect(claims.map(item => item.event.messageId)).toEqual(['never-attempted']);
    });

    it('stores native JSON payloads and buffered metric facts', async () => {
        const stores = createPrismaEventStores({client: prisma, namespace: 'relational', metrics: true});
        const directMessage: EventMessage = {
            ...message,
            payload: {valid: true, nested: {provider}},
            properties: {headers: {traceId: 'relational-trace'}}
        };
        await stores.publisher.saveEvent(directMessage);
        await expect(stores.publisher.getEvent(directMessage)).resolves.toMatchObject(directMessage);
        const row = await prisma.resilientMqOutboxEvent.findFirstOrThrow();
        expect(row.payloadJson).toEqual(directMessage.payload);
        expect(row.propertiesJson).toEqual(directMessage.properties);
        expect(row.payloadJson).not.toHaveProperty('value');
        stores.metricsSink?.emit({name: 'publish.confirmed', timestamp: 2_000, messageId: message.messageId});
        await stores.metricsSink?.flush();
        await expect(prisma.resilientMqMetricEvent.findMany()).resolves.toMatchObject([{
            namespace: 'relational',
            name: 'publish.confirmed',
            messageId: message.messageId,
            timestamp: new Date(2_000)
        }]);
    });

    it('claims an event published again with the content stored first', async () => {
        const stores = createPrismaEventStores({client: prisma, namespace: 'relational'});
        const first: EventMessage = {messageId: 'republished', routingKey: 'order.created', payload: {total: 1}};
        const second: EventMessage = {...first, routingKey: 'order.changed', payload: {total: 2}};
        await expect(stores.publisher.saveEventIfNotExists(first)).resolves.toBe(true);
        await expect(stores.publisher.saveEventIfNotExists(second)).resolves.toBe(false);

        const claim = await stores.publisher.claimPublishEvent({
            event: second, serviceId: 'publisher', instanceId: 'one', leaseDurationMs: 30_000, now: 1_000
        });

        expect(claim?.event).toMatchObject({routingKey: 'order.created', payload: {total: 1}});
    });

    it('returns string payloads that look like JSON as strings', async () => {
        const stores = createPrismaEventStores({client: prisma, namespace: 'relational'});
        const payloads = ['123', 'true', 'null', '"quoted"', '{"a":1}', '[1]', 'plain', ''];
        for (const [index, payload] of payloads.entries()) {
            const event: EventMessage = {messageId: `string-${index}`, payload};
            await stores.publisher.saveEvent(event);
            await expect(stores.publisher.getEvent(event)).resolves.toHaveProperty('payload', payload);
        }
    });

    it('round-trips a top-level JSON null payload', async () => {
        const stores = createPrismaEventStores({client: prisma, namespace: 'relational'});
        const event: EventMessage = {messageId: 'relational-json-null', payload: null};
        await stores.publisher.saveEvent(event);
        await expect(stores.publisher.getEvent(event)).resolves.toMatchObject(event);
        const row = await prisma.resilientMqOutboxEvent.findFirstOrThrow();
        expect(row.payloadJson).toBeNull();
    });
});
