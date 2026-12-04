import React, { useRef } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import * as actions from '../actions';

const Edit = ({ post }) => {
    const titleRef = useRef(null);
    const bodyRef = useRef(null);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id, title, body } = post;

    const onSubmit = (event) => {
        event.preventDefault();
        dispatch(actions.updatePost({
            id,
            title: titleRef.current.value,
            body: bodyRef.current.value,
            timestamp: Date.now()
        }));
    };

    return (
        <form className="list-group-item" onSubmit={onSubmit}>
            <label>Title</label><br />
            <input type="text" ref={titleRef} defaultValue={title} /><br />
            <label>Body</label><br />
            <textarea rows="5" ref={bodyRef} defaultValue={body} /><br />
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/')}>Cancel</button>
            <button type="submit" className="btn btn-primary">Update</button>
        </form>
    );
};

export default Edit;
