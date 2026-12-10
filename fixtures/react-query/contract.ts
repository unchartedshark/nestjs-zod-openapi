import assert from 'node:assert/strict';
import { searchUsers, useSearchUsers } from './generated/api';
import type { UsersResultOutput } from './generated/schema';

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

// The injected fetcher returns a Response, not already-parsed data.
// A production implementation can add request-scoped SSR cookie headers here.
const fetcher: typeof fetch = async (_input, init) => {
  assert.equal(init?.method, 'QUERY');
  return Response.json(wire);
};

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends
  (<T>() => T extends B ? 1 : 2) ? true : false;
type Assert<T extends true> = T;

// This function is typechecked but not invoked outside React.
export function useSearchTypeProbe() {
  const { data } = useSearchUsers({ limit: 1 }, { fetcher });
  return data;
}

export type HookMatchesOutput = Assert<Equal<
  NonNullable<ReturnType<typeof useSearchTypeProbe>>,
  UsersResultOutput
>>;
export type HookDateIsDate = Assert<Equal<
  NonNullable<ReturnType<typeof useSearchTypeProbe>>['users'][number]['createdAt'],
  Date
>>;

// Check the actual generated request function and Zod conversion at runtime.
const result = await searchUsers({ limit: 1 }, undefined, fetcher);
const output: UsersResultOutput = result;
assert.ok(output.users[0].createdAt instanceof Date);
assert.equal(output.users[0].createdAt.toISOString(), timestamp);

await assert.rejects(
  searchUsers({ limit: 1 }, undefined, async () => Response.json({
    ...wire,
    users: [{ ...wire.users[0], createdAt: 'not a date' }],
  })),
);

console.log('Generated HTTP QUERY hook has Date output types; actual response coercion and invalid date rejection passed.');

import { useSearchUsers as useMutatorSearchUsers, useSearchUsersSuspense as useMutatorSearchUsersSuspense } from './generated-mutator/users/users';
import type { UsersResultOutput as MutatorUsersResultOutput } from './generated-mutator/schema';

export function useMutatorTypeProbe() {
  return useMutatorSearchUsers({ limit: 1 }).data;
}

export type MutatorDateIsDate = Assert<Equal<
  NonNullable<ReturnType<typeof useMutatorTypeProbe>>['users'][number]['createdAt'],
  Date
>>;

export type MutatorMatchesOutput = Assert<Equal<
  NonNullable<ReturnType<typeof useMutatorTypeProbe>>,
  MutatorUsersResultOutput
>>;
export function useMutatorSuspenseTypeProbe() {
  return useMutatorSearchUsersSuspense({ limit: 1 }).data;
}
export type MutatorSuspenseMatchesOutput = Assert<Equal<
  ReturnType<typeof useMutatorSuspenseTypeProbe>,
  MutatorUsersResultOutput
>>;
