import React, { useRef } from 'react';
import { useUpdatePost } from '../posts';

const Edit = ({ post, onCancel }) => {
    const titleRef = useRef(null);
    const bodyRef = useRef(null);
    const updatePost = useUpdatePost();
    const { id, title, body } = post;

    const onSubmit = (event) => {
        event.preventDefault();
        updatePost.mutate({
            id,
            title: titleRef.current.value,
            body: bodyRef.current.value,
            timestamp: Date.now()
        });
        onCancel();
    };

    return (
        <form className="list-group-item" onSubmit={onSubmit}>
            <label>Title</label><br />
            <input type="text" ref={titleRef} defaultValue={title} /><br />
            <label>Body</label><br />
            <textarea rows="5" ref={bodyRef} defaultValue={body} /><br />
            <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancel</button>
            <button type="submit" className="btn btn-primary">Update</button>
        </form>
    );
};

export default Edit;
