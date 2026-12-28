# @resilientmq/prisma-connector

Inbox and outbox for [`@resilientmq/core`](https://github.com/resilientmq/core) through Prisma, part of ResilientMQ. PostgreSQL, MySQL, MariaDB and SQLite with Prisma 6.19 to 7. Experimental entry point for Prisma 8. ES module only. Node.js 20.19 or later. Delivery is at least once.

```bash
npm install @resilientmq/core @resilientmq/prisma-connector @prisma/client@7
npm install -D prisma@7
node node_modules/@resilientmq/prisma-connector/dist/cli.js init
```

## Documentation

- [Documentation](https://docs.didactika.org/en/packages/resilientmq-prisma-connector/) ([Spanish](https://docs.didactika.org/es/packages/resilientmq-prisma-connector/))
- [First use](https://docs.didactika.org/en/packages/resilientmq-prisma-connector/getting-started/first-use/)
- [Add the models to your schema](https://docs.didactika.org/en/packages/resilientmq-prisma-connector/guides/install-the-schema/)
- [Choose a connector](https://docs.didactika.org/en/packages/resilientmq-prisma-connector/guides/choose-a-connector/)
- [API](https://docs.didactika.org/en/packages/resilientmq-prisma-connector/reference/api/), [command line](https://docs.didactika.org/en/packages/resilientmq-prisma-connector/reference/cli/) and [models](https://docs.didactika.org/en/packages/resilientmq-prisma-connector/reference/schema/)
- [Troubleshooting](https://docs.didactika.org/en/packages/resilientmq-prisma-connector/guides/troubleshooting/)
- [Technical documentation](https://docs.didactika.org/en/packages/resilientmq-prisma-connector/technical/)
- [Changelog](CHANGELOG.md), [contributing](CONTRIBUTING.md), [security](SECURITY.md), [CI and publishing](.github/workflows/README.md)

## Development

```bash
npm ci
npm run typecheck
npm run test:unit
npm run test:integration
```

## License

[MIT](LICENSE)
