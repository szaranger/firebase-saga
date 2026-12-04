export const CHILD_ADDED: 'child_added';
export const CHILD_REMOVED: 'child_removed';
export const CHILD_CHANGED: 'child_changed';
export const CHILD_MOVED: 'child_moved';
export const VALUE: 'value';

export type FirebaseValue = string | number | boolean | null;

export interface SyncQuery {
    orderByChild?: string;
    orderByKey?: boolean;
    orderByValue?: boolean;
    equalTo?: FirebaseValue;
    startAt?: FirebaseValue;
    endAt?: FirebaseValue;
    limitToFirst?: number;
    limitToLast?: number;
}

export interface SyncSnapshot<T = unknown> {
    key: string | null;
    value: T | null;
}

export type SyncHandler<T = unknown> = (snapshot: SyncSnapshot<T>) => unknown;

export function newKey(path: string): string;

export function get(path: string, key: string): Generator;

export function getAll(path: string): Generator;

export function create(path: string, fn: (key: string) => unknown): Generator;

export function update(path: string, key: string, payload: unknown | (() => unknown)): Generator;

export function updateAll(path: string, payload: unknown | (() => unknown)): Generator;

export function push(path: string, fn: (key: string) => unknown, getKey?: boolean): Generator;

export function remove(path: string, key: string): Generator;

export function sync(
    path: string,
    mapEventToAction?: Partial<Record<
        typeof CHILD_ADDED | typeof CHILD_REMOVED | typeof CHILD_CHANGED | typeof CHILD_MOVED | typeof VALUE,
        SyncHandler
    >>,
    limitOrQuery?: number | SyncQuery
): Generator;
