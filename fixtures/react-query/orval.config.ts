import { defineConfig } from 'orval';

export default defineConfig({
  api: {
    input: { target: '../../openapi.json', filters: { tags: ['Users'] } },
    output: {
      target: './generated/api.ts',
      schemas: { path: './generated/schema', type: 'zod' },
      client: 'react-query',
      httpClient: 'fetch',
      mode: 'tags-split',
      clean: true,
      override: {
        useDates: true,
        includeSchemaInArguments: true,
        mutator: { path: './mutator.ts', name: 'useCustomInstance', inferred: true },
        zod: {
          coerce: { body: ['date'], response: ['date'] },
          generateReusableSchemas: true,
        },
        fetch: {
          includeHttpResponseReturnType: false,
          runtimeValidation: true,
          asyncInferredMutator: true,
        },
        operations: {
          searchUsers: {
            query: { useQuery: true, useMutation: false, useSuspenseQuery: true },
          },
        },
        query: {
          version: 5,
          useSuspenseQuery: true,
          useInvalidate: true,
          useSetQueryData: true,
          useGetQueryData: true,
          useOperationIdAsQueryKey: true,
          shouldFilterQueryKey: true,
        },
      },
    },
  },
});
