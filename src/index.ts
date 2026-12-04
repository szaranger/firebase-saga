import { eventChannel, type EventChannel } from 'redux-saga';
import { call, fork, put, take } from 'redux-saga/effects';
import {
    endAt,
    equalTo,
    getDatabase,
    limitToFirst,
    limitToLast,
    onChildAdded,
    onChildChanged,
    onChildMoved,
    onChildRemoved,
    onValue,
    orderByChild,
    orderByKey,
    orderByValue,
    push as pushRef,
    get as getSnapshot,
    query,
    ref,
    remove as removeRef,
    set as setRef,
    startAt,
    update as updateRef,
    type DatabaseReference,
    type DataSnapshot,
    type Query,
    type QueryConstraint
} from 'firebase/database';

export const CHILD_ADDED = 'child_added';
export const CHILD_REMOVED = 'child_removed';
export const CHILD_CHANGED = 'child_changed';
export const CHILD_MOVED = 'child_moved';
export const VALUE = 'value';

export type FirebaseValue = string | number | boolean | null;

export type EventType =
    | typeof CHILD_ADDED
    | typeof CHILD_REMOVED
    | typeof CHILD_CHANGED
    | typeof CHILD_MOVED
    | typeof VALUE;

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

export type PayloadFactory<T> = (key: string) => T;

const EVENT_TYPES: EventType[] = [CHILD_ADDED, CHILD_REMOVED, CHILD_CHANGED, CHILD_MOVED, VALUE];

const LISTENERS: Record<EventType, typeof onValue> = {
    [CHILD_ADDED]: onChildAdded,
    [CHILD_REMOVED]: onChildRemoved,
    [CHILD_CHANGED]: onChildChanged,
    [CHILD_MOVED]: onChildMoved,
    [VALUE]: onValue
};

const dbRef = (path: string) => ref(getDatabase(), path);

const queryConstraints = (limitOrQuery?: number | SyncQuery): QueryConstraint[] => {
    if (limitOrQuery == null) {
        return [];
    }

    if (typeof limitOrQuery === 'number') {
        return [limitToLast(limitOrQuery)];
    }

    const constraints: QueryConstraint[] = [];

    if (limitOrQuery.orderByChild) {
        constraints.push(orderByChild(limitOrQuery.orderByChild));
    }
    if (limitOrQuery.orderByKey) {
        constraints.push(orderByKey());
    }
    if (limitOrQuery.orderByValue) {
        constraints.push(orderByValue());
    }
    if (limitOrQuery.equalTo !== undefined) {
        constraints.push(equalTo(limitOrQuery.equalTo));
    }
    if (limitOrQuery.startAt !== undefined) {
        constraints.push(startAt(limitOrQuery.startAt));
    }
    if (limitOrQuery.endAt !== undefined) {
        constraints.push(endAt(limitOrQuery.endAt));
    }
    if (typeof limitOrQuery.limitToFirst === 'number') {
        constraints.push(limitToFirst(limitOrQuery.limitToFirst));
    }
    if (typeof limitOrQuery.limitToLast === 'number') {
        constraints.push(limitToLast(limitOrQuery.limitToLast));
    }

    return constraints;
};

export const newKey = (path: string): string | null => pushRef(dbRef(path)).key;

/**
 * Fetches a record specified by the key from the database
 *
 * @param path
 * @param key
 * import { get } from 'firebase-saga';
 *
 * const posts = yield call(get, 'posts', '1234');
 */
export function* get(path: string, key: string) {
    const snapshot = (yield call(getSnapshot, dbRef(`${path}/${key}`))) as DataSnapshot;

    return snapshot.val();
}

/**
 * Fetches entire snapshot of the database
 *
 * @param path
 * @example
 * import { getAll } from 'firebase-saga';
 *
 * const posts = yield call(getAll, 'posts');
 */
export function* getAll(path: string) {
    const snapshot = (yield call(getSnapshot, dbRef(path))) as DataSnapshot;

    return snapshot.val();
}

/**
 * Saves new data to the database with `set()`
 *
 * @param path
 * @param fn
 * @example
 * import { create } from 'firebase-saga';
 *
 * yield call(create, 'posts', () => ({
 *              [`posts/1234`]: {
 *                   title: 'My Second Post',
 *                   body: 'Second post details',
 *                   timestamp: +new Date
 *               }
 *           })
 *);
 */
export function* create<T>(path: string, fn: PayloadFactory<T>) {
    const key = (yield call(newKey, path)) as string;
    const payload = (yield call(fn, key)) as T;

    yield call(updateRef as (target: DatabaseReference, values: T) => Promise<void>, ref(getDatabase()), payload);
}

/**
 * Updates existing data in the database with `update()`
 *
 * @param path
 * @param key
 * @param payload
 * * import { update } from 'firebase-saga';
 *
 * yield call(update, 'posts', '1234', { 'Second Post', 'My seond post details', +new Date });
 */
export function* update<T>(path: string, key: string, payload: T | (() => T)) {
    const next = typeof payload === 'function'
        ? (yield call(payload as () => T)) as T
        : payload;

    yield call(updateRef as (target: DatabaseReference, values: T) => Promise<void>, dbRef(`${path}/${key}`), next);
}

/**
 * Updates existing data in the database with `update()`
 *
 * @param path
 * @param payload
 * * import { updateAll } from 'firebase-saga';
 *
 * const postDate = { title: 'My Second Post',
 *                   body: 'Second post details',
 *                   timestamp: +new Date };
 * const updates = {};
 * updates['/posts/' + newPostKey] = postData;
 * updates['/user-posts/' + uid + '/' + newPostKey] = postData;
 * yield call(updateAll, 'posts', updates);
 */
export function* updateAll<T>(path: string, payload: T | (() => T)) {
    const next = typeof payload === 'function'
        ? (yield call(payload as () => T)) as T
        : payload;

    yield call(updateRef as (target: DatabaseReference, values: T) => Promise<void>, dbRef(path), next);
}

/**
 * Generates a new child location using a unique key
 *
 * @param path
 * @param fn
 * @param getKey
 * @example
 * import { push } from 'firebase-saga';
 *
 * yield call(push, 'posts', () => ({
 *             title: formData.title,
 *             body: formData.body,
 *             timestamp: formData.timestamp
 *       })
 *);
 */
export function* push<T>(path: string, fn: PayloadFactory<T>, getKey = false) {
    const key = (yield call(newKey, path)) as string;
    const payload = (yield call(fn, key)) as T;

    yield call(setRef as (target: DatabaseReference, values: T) => Promise<void>, dbRef(`${path}/${key}`), payload);

    if (getKey) {
        return key;
    }
}

/**
 * Deletes a given child location using a unique key
 *
 * @param path
 * @param key
 * @example
 * import { remove } from 'firebase-saga';
 *
 * yield call(remove, 'posts', '1234')
 */
export function* remove(path: string, key: string) {
    yield call(removeRef, dbRef(`${path}/${key}`));
}

interface SyncMessage {
    snapshot?: DataSnapshot;
    error?: Error;
}

function* runSync(queryRef: Query, eventType: EventType, actionCreator: SyncHandler) {
    const channel: EventChannel<SyncMessage> = eventChannel(emit => {
        return LISTENERS[eventType](queryRef, snapshot => {
            emit({ snapshot });
        }, error => {
            emit({ error });
        });
    });

    try {
        while (true) {
            const message = (yield take(channel)) as SyncMessage;

            if (message.error) {
                throw message.error;
            }

            const data = message.snapshot as DataSnapshot;
            yield put(actionCreator({ key: data.key, value: data.val() }) as { type: string });
        }
    } finally {
        channel.close();
    }
}

/**
 * Gets fired every time a child added, remove, changed, or moved
 *
 * @param path
 * @param mapEventToAction
 * @param limitOrQuery A number (limitToLast) or a query object:
 *   orderByChild, orderByKey, orderByValue, equalTo, startAt, endAt,
 *   limitToFirst, limitToLast. Range and limit filters need an orderBy*.
 * @example
 * import { sync, CHILD_ADDED, CHILD_REMOVED } from 'firebase-saga';
 *
 *function* syncPosts() {
 *   yield fork(sync, 'posts', {
 *       [CHILD_ADDED]: actions.syncPostAdded,
 *       [CHILD_REMOVED]: actions.syncPostRemoved
 *   });
 *}
 */
export function* sync(
    path: string,
    mapEventToAction: Partial<Record<EventType, SyncHandler>> = {},
    limitOrQuery?: number | SyncQuery
) {
    const base = dbRef(path);
    const constraints = queryConstraints(limitOrQuery);
    const target = constraints.length ? query(base, ...constraints) : base;

    for (const type of EVENT_TYPES) {
        const action = mapEventToAction[type];

        if (typeof action === 'function') {
            yield fork(runSync, target, type, action);
        }
    }
}
