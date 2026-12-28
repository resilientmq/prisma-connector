# @resilientmq/prisma-connector

Inbox and outbox for [`@resilientmq/core`](https://github.com/resilientmq/core) through Prisma, part of ResilientMQ. PostgreSQL, MySQL, MariaDB and SQLite with Prisma 6.19 to 7. Experimental entry point for Prisma 8. ES module only. Node.js 20.19 or later. Delivery is at least once.

```bash
npm install @resilientmq/core @resilientmq/prisma-connector @prisma/client@7
npm install -D prisma@7
node node_modules/@resilientmq/prisma-connector/dist/cli.js init
```

## Documentation

- [Documentation](docs/en/index.md) ([Spanish](docs/es/index.md))
- [First use](docs/en/getting-started/first-use.md)
- [Add the models to your schema](docs/en/guides/install-the-schema.md)
- [Choose a connector](docs/en/guides/choose-a-connector.md)
- [API](docs/en/reference/api.md), [command line](docs/en/reference/cli.md) and [models](docs/en/reference/schema.md)
- [Troubleshooting](docs/en/guides/troubleshooting.md)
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
