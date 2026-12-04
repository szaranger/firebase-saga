import React from 'react';
import { useDispatch } from 'react-redux';
import Edit from './Edit';
import * as actions from '../actions';

const Post = ({ post }) => {
    const dispatch = useDispatch();

    const actionButton = post.isSingle ? (
        <button type="button" onClick={() => dispatch(actions.editPost(post.id))} className="btn btn-success">Edit</button>
    ) : (
        <button type="button" onClick={() => dispatch(actions.fetchPost(post.id))} className="btn btn-outline-secondary">Read more</button>
    );

    if (post.isEditing) {
        return <Edit post={post} />;
    }

    return (
        <li className="list-group-item">
            <h3>{post.title}</h3>
            <p>{post.date}</p>
            <section className="body">{post.body}</section>
            {actionButton}
            <button type="button" className="btn btn-danger" onClick={() => dispatch(actions.deletePost(post.id))}>Delete</button>
        </li>
    );
};

export default Post;
