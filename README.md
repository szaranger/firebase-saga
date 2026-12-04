# firebase-saga

A library for connecting `redux-saga` middleware to <a href="https://firebase.google.com/">Firebase</a>.

[![version](https://img.shields.io/npm/v/firebase-saga.svg?style=flat-square)](https://www.npmjs.com/package/firebase-saga)
[![version](https://img.shields.io/npm/dt/firebase-saga.svg?style=flat-square)](https://www.npmjs.com/package/firebase-saga)

## Getting started

### Install

```
$ npm install firebase-saga --save
```

### API

Following functions are supported:

| Function                                             | Description                                                    |
|------------------------------------------------------|----------------------------------------------------------------|
| * create(path: *, fn: *): *                          | Saves new data to the database with set()                      |
| * get(path: *, key: *): *                            | Fetches a record specified by the key from the database        |
| * getAll(path: *): *                                 | Fetches entire snapshot of the database                        |
| * push(path: *, fn: *, getkey: *): *                 | Generates a new child location using a unique key              |
| * remove(path: *, key: *): *                         | Deletes a given child location using a unique key              |
| * update(path: *, key: *, payload: *): *             | Updates existing data in the database with update()            |
| * updateAll(path: *, payload: *): *             | Bulk updating existing data in the database with updateAll()            |
| * sync(path, mapEventToAction, limitOrQuery)        | Listens for child and value events. A number means `limitToLast`. An object may set `orderByChild`, `orderByKey`, `orderByValue`, `equalTo`, `startAt`, `endAt`, `limitToFirst`, and `limitToLast`. | |

### Integrate Firebase with Sagas

The saga can be written like the following:

```js
import { all, call, put, fork, takeEvery } from 'redux-saga/effects';
import * as actions from '../actions';
import { getAll, get, create } from 'firebase-saga';

function* fetchPosts() {
    try {
        const posts = yield call(getAll, 'posts');
        yield put(actions.postsReceived(posts));
    }
    catch (error) {
        yield put(actions.fetchPostsFailed(error));
    }
}

function* fetchPost() {
    try {
        const posts = yield call(get, 'posts', '1');
        yield put(actions.postReceived(posts));
    }
    catch (error) {
        yield put(actions.fetchPostFailed(error));
    }
}

function* createPost() {
    try {
        const formData = yield select(getFormData);
        yield call(create, 'posts', () => ({
                [`posts/${formData.id}`]: {
                    title: formData.title,
                    body: formData.body,
                    timestamp: formData.timestamp
                }
            })
        );
        yield put(actions.postCreated());
    }
    catch (error) {
        yield put(actions.postCreationFailed(error));
    }
}

function* watchFetchPosts() {
    yield takeEvery(actions.FETCH_POSTS, fetchPosts);
}

function* watchFetchPost() {
    yield takeEvery(actions.FETCH_POST, fetchPost);
}

export default function* root() {
    yield all([
        fork(watchFetchPosts),
        fork(watchFetchPost)
    ])
}
```

### Add Firebase to your web app

If you are using CDN only, add the URL to the `index.html` file, and specify the **Firebase** config:

```html
<!doctype html>
<html lang="en">
	<head>
		<meta charset="UTF-8">
	</head>
	<body>
		<main id="root"></main>
    <script type="module">
			import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
			import { getDatabase } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js';

			const app = initializeApp({
				apiKey: '<YOUR API KEY>',
				authDomain: '<YOUR APP NAME>.firebaseapp.com',
				databaseURL: 'https://<YOUR APP NAME>.firebaseio.com',
				storageBucket: '<YOUR APP NAME>.appspot.com'
			});
			getDatabase(app);
		</script>
		<script src="build.js"></script>
	</body>
</html>
```

If you are using **Webpack** or **Browserify**, you can install the **firebase** node module and then import it into the root components.

```js
import 'babel-polyfill';
import React from 'react';
import ReactDOM from 'react-dom';
import { Provider } from 'react-redux';
import { createStore, applyMiddleware } from 'redux';
import createSagaMiddleware from 'redux-saga';
import createLogger from 'redux-logger';
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import Blog from './containers/Blog';
import rootReducer from './reducers';
import rootSaga from './sagas';

const sagaMiddleware = createSagaMiddleware();
const store = createStore(
    rootReducer,
    window.devToolsExtension ? window.devToolsExtension() : f => f,
    applyMiddleware(sagaMiddleware)
);
sagaMiddleware.run(rootSaga);

const app = initializeApp({
    apiKey: '<YOUR API KEY>',
    authDomain: '<YOUR APP NAME>.firebaseapp.com',
    databaseURL: 'https://<YOUR APP NAME>.firebaseio.com',
    storageBucket: '<YOUR APP NAME>.appspot.com'
});
getDatabase(app);

ReactDOM.render(
    <Provider store={store}>
        <Blog />
    </Provider>,
    document.getElementById('root')
);
```

## Example

* [Classic Redux](https://github.com/szaranger/firebase-saga/tree/master/examples/blog) — `createStore`, `redux-saga` middleware, and `firebase-saga`
* [Redux Toolkit](https://github.com/szaranger/firebase-saga/tree/master/examples/blog-redux-toolkit) — `configureStore` and the same sagas
* [Zustand](https://github.com/szaranger/firebase-saga/tree/master/examples/blog-zustand) — `runSaga` with a Zustand `dispatch` and `getState`, still calling `firebase-saga`
* [TanStack Query](https://github.com/szaranger/firebase-saga/tree/master/examples/blog-query) — Firebase Realtime Database SDK only, no sagas

## Documentation

This README is the API reference. See [CHANGELOG.md](CHANGELOG.md) for release history.

`firebase` and `redux-saga` are peer dependencies. Initialize the default Realtime Database app with `initializeApp` and `getDatabase` before calling any helper. If Firebase cancels a `sync` listener, that saga fails with the error.
