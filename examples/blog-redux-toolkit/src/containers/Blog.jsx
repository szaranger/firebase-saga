import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Post from '../components/Post';
import * as actions from '../actions';
import { firebaseReady } from '../config/firebase';

const Blog = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { posts } = useSelector(state => state.posts);

    useEffect(() => {
        if (firebaseReady) {
            dispatch(actions.fetchPosts());
        }
    }, [dispatch]);

    const content = posts ? (
        posts.map((post) => (
            <Post key={post.timestamp || post.id} post={post} />
        ))
    ) : (
        <p>Loading posts..</p>
    );

    return (
        <div>
            <h2>Blog Posts</h2>
            <ul className="blog list-group">
                {content}
            </ul>
            <button type="button" onClick={() => navigate('/new')} className="btn btn-primary">New</button>
            <button type="button" onClick={() => dispatch(actions.syncPosts())} className="btn btn-primary">Enable Sync</button>
        </div>
    );
};

export default Blog;
