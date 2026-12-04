import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { firebaseReady } from '../config/firebase';

const App = () => {
    return (
        <div>
            <nav className="navbar navbar-expand navbar-light bg-light">
                <div className="container-fluid">
                    <span className="navbar-brand">Blog</span>
                    <ul className="navbar-nav">
                        <li className="nav-item"><Link className="nav-link" to="/">Home</Link></li>
                        <li className="nav-item"><Link className="nav-link" to="/new">New</Link></li>
                    </ul>
                </div>
            </nav>
            <section className="container py-3">
                {firebaseReady ? null : (
                    <p className="alert alert-warning">
                        Copy <code>.env.example</code> to <code>.env</code> and set <code>VITE_FIREBASE_DATABASE_URL</code> before loading posts.
                    </p>
                )}
                <Outlet />
            </section>
        </div>
    );
};

export default App;
