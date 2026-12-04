import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import App from './containers/App';
import Blog from './containers/Blog';
import New from './containers/New';
import postsReducer from './reducers';
import rootSaga from './sagas';
import firebaseConfig, { firebaseReady } from './config/firebase';

const sagaMiddleware = createSagaMiddleware();

const store = configureStore({
    reducer: { posts: postsReducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: false }).concat(sagaMiddleware)
});

sagaMiddleware.run(rootSaga);

if (firebaseReady) {
    getDatabase(initializeApp(firebaseConfig));
}

createRoot(document.getElementById('root')).render(
    <Provider store={store}>
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<App />}>
                    <Route index element={<Blog />} />
                    <Route path="new" element={<New />} />
                </Route>
            </Routes>
        </BrowserRouter>
    </Provider>
);
