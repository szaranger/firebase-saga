import React from 'react';
import { createRoot } from 'react-dom/client';
import { runSaga } from 'redux-saga';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import App from './containers/App';
import Blog from './containers/Blog';
import New from './containers/New';
import rootSaga from './sagas';
import { channel, dispatch, getState } from './store';
import firebaseConfig, { firebaseReady } from './config/firebase';

runSaga({ channel, dispatch, getState }, rootSaga);

if (firebaseReady) {
    getDatabase(initializeApp(firebaseConfig));
}

createRoot(document.getElementById('root')).render(
    <BrowserRouter>
        <Routes>
            <Route path="/" element={<App />}>
                <Route index element={<Blog />} />
                <Route path="new" element={<New />} />
            </Route>
        </Routes>
    </BrowserRouter>
);
