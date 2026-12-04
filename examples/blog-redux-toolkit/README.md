# Blog — Redux Toolkit

Same screens as `examples/blog`, with the store created by Redux Toolkit. Sagas still call `firebase-saga`. Redux DevTools replace `redux-logger`.

## Getting started

```
$ npm install
```

Copy `.env.example` to `.env` and fill in the Firebase web config, then:

```
$ npm start
```

This example depends on the library in this repo (`file:../..`), not the copy published to npm.

Import posts at the `posts` path in the Realtime Database. Each child is `{ title, body, timestamp }`.
