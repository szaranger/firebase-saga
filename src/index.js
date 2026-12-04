import { eventChannel } from 'redux-saga';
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
    update as updateRef
} from 'firebase/database';

export const CHILD_ADDED = 'child_added';
export const CHILD_REMOVED = 'child_removed';
export const CHILD_CHANGED = 'child_changed';
export const CHILD_MOVED = 'child_moved';
export const VALUE = 'value';

const EVENT_TYPES = [CHILD_ADDED, CHILD_REMOVED, CHILD_CHANGED, CHILD_MOVED, VALUE];

const LISTENERS = {
    [CHILD_ADDED]: onChildAdded,
    [CHILD_REMOVED]: onChildRemoved,
    [CHILD_CHANGED]: onChildChanged,
    [CHILD_MOVED]: onChildMoved,
    [VALUE]: onValue
};

const dbRef = (path) => ref(getDatabase(), path);

const queryConstraints = (limitOrQuery) => {
    if (limitOrQuery == null) {
        return [];
    }

    if (typeof limitOrQuery === 'number') {
        return [limitToLast(limitOrQuery)];
    }

    const constraints = [];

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

export const newKey = (path) => pushRef(dbRef(path)).key;

/**
 * Fetches a record specified by the key from the database
 *
 * @param path
 * @param key
 * @returns {*|any}
 * import { get } from 'firebase-saga';
 *
 * const posts = yield call(get, 'posts', '1234');
 */
export function* get(path, key) {
    const snapshot = yield call(getSnapshot, dbRef(`${path}/${key}`));

    return snapshot.val();
}

/**
 * Fetches entire snapshot of the database
 *
 * @param path
 * @returns {*|any}
 * @example
 * import { getAll } from 'firebase-saga';
 *
 * const posts = yield call(getAll, 'posts');
 */
export function* getAll(path) {
    const snapshot = yield call(getSnapshot, dbRef(path));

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
export function* create(path, fn) {
    const key = yield call(newKey, path);
    const payload = yield call(fn, key);

    yield call(updateRef, ref(getDatabase()), payload);
}

/**
 * Updates existing data in the database with `update()`
 *
 * @param path
 * @param key
 * @param payload
 * @returns {*}
 * * import { update } from 'firebase-saga';
 *
 * yield call(update, 'posts', '1234', { 'Second Post', 'My seond post details', +new Date });
 */
export function* update(path, key, payload) {
    if (typeof payload === 'function') {
        payload = yield call(payload);
    }

    yield call(updateRef, dbRef(`${path}/${key}`), payload);
}

/**
 * Updates existing data in the database with `update()`
 *
 * @param path
 * @param key
 * @param payload
 * @returns {*}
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
export function* updateAll(path, payload) {
    if (typeof payload === 'function') {
        payload = yield call(payload);
    }

    yield call(updateRef, dbRef(path), payload);
}

/**
 * Generates a new child location using a unique key
 *
 * @param path
 * @param fn
 * @param getkey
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
export function* push(path, fn, getKey = false) {
    const key = yield call(newKey, path);
    const payload = yield call(fn, key);

    yield call(setRef, dbRef(`${path}/${key}`), payload);

    if (getKey) {
        return key;
    }
}

/**
 * Deletes a given child location using a unique key
 *
 * @param path
 * @param key
 * @returns {*}
 * @example
 * import { remove } from 'firebase-saga';
 *
 * yield call(remove, 'posts', '1234')
 */
export function* remove(path, key) {
    yield call(removeRef, dbRef(`${path}/${key}`));
}

function* runSync(queryRef, eventType, actionCreator) {
    const channel = eventChannel(emit => {
        return LISTENERS[eventType](queryRef, snapshot => {
            emit({ snapshot });
        }, error => {
            emit({ error });
        });
    });

    try {
        while (true) {
            const message = yield take(channel);

            if (message.error) {
                throw message.error;
            }

            const data = message.snapshot;
            yield put(actionCreator({ key: data.key, value: data.val() }));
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
export function* sync(path, mapEventToAction = {}, limitOrQuery) {
    const base = dbRef(path);
    const constraints = queryConstraints(limitOrQuery);
    const target = constraints.length ? query(base, ...constraints) : base;

    for (let type of EVENT_TYPES) {
        const action = mapEventToAction[type];

        if (typeof action === 'function') {
            yield fork(runSync, target, type, action);
        }
    }
}
