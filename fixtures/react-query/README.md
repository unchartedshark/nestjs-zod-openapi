# Orval React Query response output contract

This fixture uses the real NestJS OpenAPI document and Orval's generated
React Query client. It tests the type of the default hook result without casts,
then runs the generated request against an injected Fetch implementation.

The transport injection uses `override.fetch.useRuntimeFetcher`, not
`override.mutator`. This lets Orval own response parsing and output typing.
In a Next.js app the injected fetch can be obtained from the request-scoped
cookie context, then passed to the generated hook as `{ fetcher }`.

Run from the repository root after npm ci:

```sh
npm run generate
npm install --prefix fixtures/react-query --no-package-lock
npm run verify --prefix fixtures/react-query
```

The fixture dependencies are intentionally separate from the Nest server.
CI installs them separately; the fixture currently has no lockfile.
