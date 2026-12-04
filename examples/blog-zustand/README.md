# Blog — Zustand and runSaga

Same screens and the same `firebase-saga` generators as `examples/blog`. There is no Redux store. `runSaga` receives a Zustand-backed `dispatch` and `getState`. `put` updates the store and publishes on a `stdChannel`, which is what `takeEvery` listens to. Selectors still read `state.posts`, matching the classic example.

## Getting started

```
$ npm install
```

Copy `.env.example` to `.env` and fill in the Firebase web config, then:

```
$ npm start
```

This example depends on the library in this repo (`file:../..`), not the copy published to npm.
