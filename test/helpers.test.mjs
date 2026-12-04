import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { runSaga } from 'redux-saga';

const writes = [];
const listeners = [];
const values = new Map();
let nextKey = 0;

function snapshot(value, key) {
    return { key, val: () => value };
}

function listen(type) {
    return (target, callback, cancelCallback) => {
        const entry = { type, target, callback, cancelCallback, unsubscribed: false };
        listeners.push(entry);
        return () => {
            entry.unsubscribed = true;
        };
    };
}

mock.module('firebase/database', {
    namedExports: {
        getDatabase: () => ({ name: 'default' }),
        ref: (_db, path) => ({ path: path ?? null }),
        push: (target) => ({ key: `key-${++nextKey}`, path: target.path }),
        get: async (target) => snapshot(values.has(target.path) ? values.get(target.path) : null, target.path),
        update: async (target, payload) => {
            writes.push({ op: 'update', path: target.path, payload });
        },
        set: async (target, payload) => {
            writes.push({ op: 'set', path: target.path, payload });
        },
        remove: async (target) => {
            writes.push({ op: 'remove', path: target.path });
        },
        query: (target, ...constraints) => ({ ...target, constraints }),
        limitToLast: (limit) => ({ type: 'limitToLast', limit }),
        limitToFirst: (limit) => ({ type: 'limitToFirst', limit }),
        orderByChild: (child) => ({ type: 'orderByChild', child }),
        orderByKey: () => ({ type: 'orderByKey' }),
        orderByValue: () => ({ type: 'orderByValue' }),
        equalTo: (value) => ({ type: 'equalTo', value }),
        startAt: (value) => ({ type: 'startAt', value }),
        endAt: (value) => ({ type: 'endAt', value }),
        onChildAdded: listen('child_added'),
        onChildRemoved: listen('child_removed'),
        onChildChanged: listen('child_changed'),
        onChildMoved: listen('child_moved'),
        onValue: listen('value')
    }
});

const {
    CHILD_ADDED,
    CHILD_CHANGED,
    CHILD_MOVED,
    CHILD_REMOVED,
    VALUE,
    create,
    get,
    getAll,
    newKey,
    push,
    remove,
    sync,
    update,
    updateAll
} = await import('../dist/index.js');

function reset() {
    writes.length = 0;
    listeners.length = 0;
    values.clear();
    nextKey = 0;
}

async function run(saga, ...args) {
    return runSaga({
        dispatch: () => {},
        getState: () => ({})
    }, saga, ...args).toPromise();
}

test('reads one record and a whole path', async () => {
    reset();
    values.set('posts/1', { title: 'One' });
    values.set('posts', { 1: { title: 'One' } });

    assert.deepEqual(await run(get, 'posts', '1'), { title: 'One' });
    assert.deepEqual(await run(getAll, 'posts'), { 1: { title: 'One' } });
    assert.equal(await run(get, 'posts', 'missing'), null);
});

test('create writes the payload returned by the factory at the database root', async () => {
    reset();

    await run(create, 'posts', (key) => ({ [`posts/${key}`]: { title: 'New', key } }));

    assert.deepEqual(writes, [{
        op: 'update',
        path: null,
        payload: { 'posts/key-1': { title: 'New', key: 'key-1' } }
    }]);
});

test('update and updateAll accept a payload or a function', async () => {
    reset();

    await run(update, 'posts', '1', { title: 'Edited' });
    await run(update, 'posts', '2', () => ({ title: 'From factory' }));
    await run(updateAll, 'posts', { '/posts/1': { title: 'Bulk' } });

    assert.deepEqual(writes, [
        { op: 'update', path: 'posts/1', payload: { title: 'Edited' } },
        { op: 'update', path: 'posts/2', payload: { title: 'From factory' } },
        { op: 'update', path: 'posts', payload: { '/posts/1': { title: 'Bulk' } } }
    ]);
});

test('push stores the payload at the generated key and can return it', async () => {
    reset();

    const key = await run(push, 'posts', (id) => ({ title: 'Pushed', id }), true);
    const omitted = await run(push, 'posts', () => ({ title: 'No key' }));

    assert.equal(key, 'key-1');
    assert.equal(omitted, undefined);
    assert.deepEqual(writes, [
        { op: 'set', path: 'posts/key-1', payload: { title: 'Pushed', id: 'key-1' } },
        { op: 'set', path: 'posts/key-2', payload: { title: 'No key' } }
    ]);
});

test('newKey returns a unique child key', () => {
    reset();
    assert.equal(newKey('posts'), 'key-1');
    assert.equal(newKey('posts'), 'key-2');
});

test('remove deletes the child path', async () => {
    reset();
    await run(remove, 'posts', '9');
    assert.deepEqual(writes, [{ op: 'remove', path: 'posts/9' }]);
});

test('sync subscribes only to mapped events and dispatches snapshots', async () => {
    reset();
    const dispatched = [];
    const task = runSaga({
        dispatch: (action) => { dispatched.push(action); },
        getState: () => ({})
    }, sync, 'posts', {
        [CHILD_ADDED]: (data) => ({ type: 'ADDED', data }),
        [CHILD_REMOVED]: (data) => ({ type: 'REMOVED', data })
    }, 5);

    await new Promise((resolve) => setImmediate(resolve));

    assert.deepEqual(listeners.map((entry) => entry.type), [CHILD_ADDED, CHILD_REMOVED]);
    assert.deepEqual(listeners[0].target, {
        path: 'posts',
        constraints: [{ type: 'limitToLast', limit: 5 }]
    });

    listeners[0].callback(snapshot({ title: 'Live' }, 'abc'));
    await new Promise((resolve) => setImmediate(resolve));

    assert.deepEqual(dispatched, [{
        type: 'ADDED',
        data: { key: 'abc', value: { title: 'Live' } }
    }]);

    task.cancel();
    await task.toPromise();
    assert.equal(listeners[0].unsubscribed, true);
});

test('sync without a limit listens on the plain ref and ignores unknown events', async () => {
    reset();
    const task = runSaga({
        dispatch: () => {},
        getState: () => ({})
    }, sync, 'posts', {
        [VALUE]: (data) => ({ type: 'VALUE', data }),
        [CHILD_CHANGED]: 'not-a-function',
        [CHILD_MOVED]: null
    });

    await new Promise((resolve) => setImmediate(resolve));

    assert.deepEqual(listeners.map((entry) => entry.type), [VALUE]);
    assert.deepEqual(listeners[0].target, { path: 'posts' });

    task.cancel();
    await task.toPromise();
});

test('sync applies query constraints and fails when the listener is cancelled', async () => {
    reset();
    const task = runSaga({
        dispatch: () => {},
        getState: () => ({})
    }, sync, 'posts', {
        [CHILD_ADDED]: (data) => ({ type: 'ADDED', data })
    }, {
        orderByChild: 'timestamp',
        startAt: 10,
        equalTo: 'published',
        endAt: 20,
        limitToFirst: 2,
        orderByKey: true
    });

    await new Promise((resolve) => setImmediate(resolve));

    assert.deepEqual(listeners[0].target.constraints, [
        { type: 'orderByChild', child: 'timestamp' },
        { type: 'orderByKey' },
        { type: 'equalTo', value: 'published' },
        { type: 'startAt', value: 10 },
        { type: 'endAt', value: 20 },
        { type: 'limitToFirst', limit: 2 }
    ]);

    listeners[0].cancelCallback(new Error('permission-denied'));

    await assert.rejects(task.toPromise(), { message: 'permission-denied' });
});
