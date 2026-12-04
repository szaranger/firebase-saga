# Blog - A demo app for firebase-saga

A library for connecting `redux-saga` middleware to <a href="https://firebase.google.com/">Firebase</a>.

## Getting started

### Install

```
$ npm install
```

## Example JSON to import into Firebase

You can import a JSON file similar to following into **Firebase**.

```
{
  "6c84fb90-12c4-11e1-840d-7b25c5ee775a" : {
    "body" : "Hi there! this is my first post!",
    "timestamp" : 1469938836249,
    "title" : "First Post"
  },
  "76b64b4b-9578-484f-b691-543da755dab2" : {
    "body" : "This is my second post",
    "timestamp" : 1469939258836,
    "title" : "Second Post"
  }
}
```

### Running

Copy `.env.example` to `.env` and fill in the Firebase web config, then:

```
$ npm start
```

Vite prints the local URL. This example depends on the library in this repo (`file:../..`), not the copy published to npm.
