import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { useSearchUsers, useSearchUsersHook, useSearchUsersSuspense } from './generated/users/users';
import { UsersResult, type UsersResultOutput } from './generated/schema';
import { TransportContext } from './mutator';

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends
  (<T>() => T extends B ? 1 : 2) ? true : false;
type Assert<T extends true> = T;

export function useTypeProbe() {
  return useSearchUsers({ limit: 1 }, { query: { refetchInterval: 5000 } }).data;
}
export function useSuspenseTypeProbe() {
  return useSearchUsersSuspense({ limit: 1 }).data;
}

export type HookMatchesOutput = Assert<Equal<NonNullable<ReturnType<typeof useTypeProbe>>, UsersResultOutput>>;
export type SuspenseMatchesOutput = Assert<Equal<ReturnType<typeof useSuspenseTypeProbe>, UsersResultOutput>>;
export type HookDateIsDate = Assert<Equal<UsersResultOutput['users'][number]['createdAt'], Date>>;
export type RequestMatchesOutput = Assert<Equal<Awaited<ReturnType<ReturnType<typeof useSearchUsersHook>>>, UsersResultOutput>>;

const timestamp = '2026-10-01T12:00:00.000Z';
const wire = {
  total: 1,
  users: [{
    id: '00000000-0000-4000-8000-000000000001',
    email: 'alice@example.test',
    displayName: 'Alice',
    role: 'admin',
    createdAt: timestamp,
  }],
};

let request: ReturnType<typeof useSearchUsersHook> | undefined;
function Probe() {
  request = useSearchUsersHook();
  return null;
}

let invalid = false;
const fetcher: typeof fetch = async (_input, init) => {
  assert.equal(init?.method, 'QUERY');
  assert.equal(new Headers(init?.headers).get('cookie'), 'session=fixture');
  return Response.json(invalid
    ? { ...wire, users: [{ ...wire.users[0], createdAt: 'not a date' }] }
    : wire);
};

renderToString(createElement(TransportContext.Provider, {
  value: { cloakedCookie: Buffer.from('session=fixture').toString('base64'), fetcher },
}, createElement(Probe)));

assert.ok(request);
const result = await request({ limit: 1 });
assert.ok(result.users[0].createdAt instanceof Date);
assert.equal(result.users[0].createdAt.toISOString(), timestamp);
assert.ok(UsersResult.parse(wire).users[0].createdAt instanceof Date);
invalid = true;
await assert.rejects(request({ limit: 1 }));
console.log('Single config: inferred hook types, SSR cookie transport, date coercion and invalid date rejection passed.');
