import { createSlice } from '@reduxjs/toolkit';
import * as constants from '../actions';

const initialState = { posts: [] };

const postsSlice = createSlice({
    name: 'posts',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(constants.FETCH_POST, (state, action) => {
                state.id = action.id;
            })
            .addCase(constants.POSTS_RECEIVED, (state, action) => {
                const posts = action.posts || {};
                state.posts = Object.keys(posts).map(
                    (key) => Object.assign({}, { id: key }, posts[key])
                );
                state.isSinglePost = false;
                state.isSyncing = false;
            })
            .addCase(constants.SYNC_POST_ADDED, (state, action) => {
                const post = { ...action.post.value, id: action.post.key };
                state.posts = state.isSyncing ? state.posts.concat(post) : [post];
                state.isSinglePost = false;
                state.isSyncing = true;
            })
            .addCase(constants.SYNC_POST_REMOVED, (state, action) => {
                const removedId = action.post.key;
                state.posts = state.posts.filter((post) => post.id !== removedId);
            })
            .addCase(constants.POST_RECEIVED, (state, action) => {
                state.posts = [Object.assign({}, action.post, { isSingle: true })];
            })
            .addCase(constants.CREATE_POST, (state, action) => {
                state.formData = action.formData;
            })
            .addCase(constants.POST_CREATION_FAILED, (state, action) => {
                state.error = action.error;
            })
            .addCase(constants.DELETE_POST, (state, action) => {
                state.id = action.id;
            })
            .addCase(constants.POST_DELETION_FAILED, (state, action) => {
                state.error = action.error;
            })
            .addCase(constants.EDIT_POST, (state) => {
                state.posts = state.posts.map((post) => Object.assign({}, post, { isEditing: true }));
            })
            .addCase(constants.UPDATE_POST, (state, action) => {
                state.formData = action.formData;
            })
            .addCase(constants.POST_UPDATING_FAILED, (state, action) => {
                state.error = action.error;
            });
    }
});

export const getFormData = (state) => state.posts.formData;

export const getId = (state) => state.posts.id;

export default postsSlice.reducer;
