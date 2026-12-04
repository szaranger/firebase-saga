import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Post from '../components/Post';
import { firebaseReady } from '../config/firebase';
import { toPostList, usePostsQuery, usePostsSync } from '../posts';

const Blog = () => {
    const navigate = useNavigate();
    const [syncEnabled, setSyncEnabled] = useState(false);
    const { data, isLoading } = usePostsQuery(firebaseReady);
    usePostsSync(syncEnabled && firebaseReady);

    const posts = !firebaseReady ? [] : (isLoading ? null : toPostList(data));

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
            <button type="button" onClick={() => setSyncEnabled(true)} className="btn btn-primary">Enable Sync</button>
        </div>
    );
};

export default Blog;
