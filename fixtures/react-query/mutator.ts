import { createContext, useContext } from 'react';
import type { ZodType, output } from 'zod';

export type ErrorType<T> = T;
export type BodyType<T> = T;
export type RequestOptions<S extends ZodType = ZodType> = RequestInit & { schema?: S };

export const TransportContext = createContext<{
  cloakedCookie: string;
  fetcher: typeof fetch;
}>({ cloakedCookie: '', fetcher: fetch });

export function useCustomInstance() {
  const { cloakedCookie, fetcher } = useContext(TransportContext);

  return async <S extends ZodType>(
    url: string,
    options?: RequestOptions<S>,
  ): Promise<output<S>> => {
    const { schema, ...init } = options ?? {};
    const headers = new Headers(init.headers);
    if (typeof window === 'undefined' && cloakedCookie) {
      // Fixture only: simulate uncloak; production uses the existing uncloak helper.
      headers.set('Cookie', Buffer.from(cloakedCookie, 'base64').toString('utf8'));
    }
    const response = await fetcher(new URL(url, 'https://api.example.test'), {
      ...init, headers, credentials: 'include',
    });
    const data: unknown = await response.json();
    if (!response.ok) throw data;
    return schema ? schema.parse(data) : data as output<S>;
  };
}
