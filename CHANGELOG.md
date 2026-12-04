1.4.0 / 2026-12-05
==================

* Published the library as ESM from `src/index.js` with TypeScript types. The Babel 6 and Webpack 1 build is gone.
* The library source is TypeScript. `tsc` emits `dist/index.js` and `dist/index.d.ts`.
* `sync` accepts query constraints (`orderByChild`, `orderByKey`, `orderByValue`, `equalTo`, `startAt`, `endAt`, `limitToFirst`, `limitToLast`) and fails the saga when Firebase cancels the listener.
* A number passed as the third argument to `sync` still means `limitToLast`.

1.3.0 / 2026-12-05
==================

* Updated the library for the modular Firebase SDK (`firebase` >= 9) and redux-saga 1. Writes now use promises, and `sync` subscribes with `onChildAdded` / `onValue` and related listeners.

1.2.0 / 2017-04-02
==================

* Added **updateAll** helper for making bulk updates

1.1.2 / 2017-01-25
==================

* Updated **push** to pass **getKey** as an option for retrieving the key

1.1.1 / 2016-09-24
==================

* Updated **sync** to remove default limit and pass **limit** as an option

1.1.0 / 2016-07-10
==================

* Updated **sync** to return more descriptive data


1.0.20 / 2016-07-04
==================

* Added **sync** helper for updating existing child nodes


1.0.19 / 2016-07-04
==================

* Added **update** helper for updating existing child nodes


1.0.18 / 2016-07-02
==================

* Added **remove** helper for removing child nodes
