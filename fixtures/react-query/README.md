# Orval React Query output contract

One frontend generation config, pinned to Orval 8.52.0. Uses the real
NestJS OpenAPI document and a hook-based, schema-inferred mutator.

The compile-time tests assert that generated regular and Suspense hooks
and the underlying request infer the exact Zod output, including Date.
The runtime test renders the hook under a React context, verifies the
fixture cookie reaches the transport, and exercises date parsing and
invalid date rejection. Base64 in the fixture is not production encryption.

Run from the repository root:

```sh
npm ci
npm run generate
npm install --prefix fixtures/react-query --no-package-lock
npm run verify --prefix fixtures/react-query
```

The root generation config exercises independent backend/fetch contracts;
the frontend fixture uses only one generation pass. Its dependencies are
separate from the Nest server and currently do not have a lockfile.
