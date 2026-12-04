# Blog — TanStack Query

Same screens as `examples/blog`, without `firebase-saga` or `redux-saga`. Reads and writes go through the Firebase Realtime Database SDK:

- `useQuery` loads `posts` once with `get()`
- `useMutation` creates, updates, and deletes a post
- **Enable Sync** subscribes with `onValue` and writes the snapshot into the query cache

## Getting started

```
$ npm install
```

Copy `.env.example` to `.env` and fill in the Firebase web config, then:

```
$ npm start
```
