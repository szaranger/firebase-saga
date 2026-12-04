import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { v1 } from 'uuid';
import { useCreatePost } from '../posts';

const New = () => {
    const titleRef = useRef(null);
    const bodyRef = useRef(null);
    const navigate = useNavigate();
    const createPost = useCreatePost();

    const onSubmit = (event) => {
        event.preventDefault();
        createPost.mutate({
            id: v1(),
            title: titleRef.current.value,
            body: bodyRef.current.value,
            timestamp: Date.now()
        });
        navigate('/');
    };

    return (
        <form className="list-group-item" onSubmit={onSubmit}>
            <label>Title</label><br />
            <input type="text" ref={titleRef} /><br />
            <label>Body</label><br />
            <textarea rows="5" ref={bodyRef} /><br />
            <button type="submit" className="btn btn-primary">Submit</button>
        </form>
    );
};

export default New;
