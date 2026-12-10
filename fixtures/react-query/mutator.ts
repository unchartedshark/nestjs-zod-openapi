import type { ZodType, output } from 'zod';

export type ErrorType<T> = T;
export type BodyType<T> = T;

const wire = {
  total: 1,
  users: [{
    id: '00000000-0000-4000-8000-000000000001',
    email: 'alice@example.test',
    displayName: 'Alice',
    role: 'admin',
    createdAt: '2026-10-01T12:00:00.000Z',
  }],
};

export function useCustomInstance() {
  return async <S extends ZodType>(
    _url: string,
    options?: RequestInit & { schema?: S },
  ): Promise<output<S>> => {
    const data: unknown = options?.headers && new Headers(options.headers).has('x-invalid-date')
      ? { ...wire, users: [{ ...wire.users[0], createdAt: 'invalid' }] }
      : wire;
    return options?.schema ? options.schema.parse(data) : data as output<S>;
  };
}
