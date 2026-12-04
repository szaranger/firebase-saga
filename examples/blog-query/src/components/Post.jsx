import React, { useState } from 'react';
import Edit from './Edit';
import { useDeletePost } from '../posts';

const Post = ({ post }) => {
    const [single, setSingle] = useState(false);
    const [editing, setEditing] = useState(false);
    const deletePost = useDeletePost();

    if (editing) {
        return <Edit post={post} onCancel={() => setEditing(false)} />;
    }

    const actionButton = single ? (
        <button type="button" onClick={() => setEditing(true)} className="btn btn-success">Edit</button>
    ) : (
        <button type="button" onClick={() => setSingle(true)} className="btn btn-outline-secondary">Read more</button>
    );

    return (
        <li className="list-group-item">
            <h3>{post.title}</h3>
            <p>{post.date}</p>
            <section className="body">{post.body}</section>
            {actionButton}
            <button type="button" className="btn btn-danger" onClick={() => deletePost.mutate(post.id)}>Delete</button>
        </li>
    );
};

export default Post;
