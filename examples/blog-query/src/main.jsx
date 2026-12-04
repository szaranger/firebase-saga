import React from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import App from './containers/App';
import Blog from './containers/Blog';
import New from './containers/New';
import firebaseConfig, { firebaseReady } from './config/firebase';

if (firebaseReady) {
    getDatabase(initializeApp(firebaseConfig));
}

const queryClient = new QueryClient();

createRoot(document.getElementById('root')).render(
    <QueryClientProvider client={queryClient}>
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<App />}>
                    <Route index element={<Blog />} />
                    <Route path="new" element={<New />} />
                </Route>
            </Routes>
        </BrowserRouter>
    </QueryClientProvider>
);
