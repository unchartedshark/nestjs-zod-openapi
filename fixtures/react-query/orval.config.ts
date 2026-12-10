import { defineConfig } from 'orval';

export default defineConfig({
  api: {
    input: { target: '../../openapi.json', filters: { tags: ['Users'] } },
    output: {
      target: './generated/api.ts',
      schemas: { path: './generated/schema', type: 'zod' },
      client: 'react-query',
      httpClient: 'fetch',
      mode: 'single',
      override: {
        useDates: true,
        zod: {
          coerce: { body: ['date'], response: ['date'] },
          generateReusableSchemas: true,
        },
        fetch: {
          includeHttpResponseReturnType: false,
          forceSuccessResponse: true,
          runtimeValidation: true,
          useRuntimeFetcher: true,
        },
        operations: {
          searchUsers: {
            query: {
              useQuery: true,
              useMutation: false,
              useSuspenseQuery: true,
            },
          },
        },
        query: {
          version: 5,
          useSuspenseQuery: true,
        },
      },
    },
  },
});
