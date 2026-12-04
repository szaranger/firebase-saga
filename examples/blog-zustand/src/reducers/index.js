import * as constants from '../actions';

export const initialPostsState = { posts: [] };

export const postsReducer = (state = initialPostsState, action) => {
    switch (action.type) {
        case constants.FETCH_POST:
            return {
                ...state,
                id: action.id
            };
        case constants.POSTS_RECEIVED: {
            const posts = action.posts || {};
            return {
                ...state,
                posts: Object.keys(posts).map(
                    (key) => Object.assign({}, { id: key }, posts[key])
                ),
                isSinglePost: false,
                isSyncing: false
            };
        }
        case constants.SYNC_POST_ADDED: {
            const post = { ...action.post.value, id: action.post.key };
            return {
                ...state,
                posts: state.isSyncing ? state.posts.concat(post) : [post],
                isSinglePost: false,
                isSyncing: true
            };
        }
        case constants.SYNC_POST_REMOVED:
            return {
                ...state,
                posts: state.posts.filter((post) => post.id !== action.post.key)
            };
        case constants.POST_RECEIVED:
            return {
                ...state,
                posts: [Object.assign({}, action.post, { isSingle: true })]
            };
        case constants.CREATE_POST:
            return {
                ...state,
                formData: action.formData
            };
        case constants.POST_CREATION_FAILED:
            return {
                ...state,
                error: action.error
            };
        case constants.DELETE_POST:
            return {
                ...state,
                id: action.id
            };
        case constants.POST_DELETION_FAILED:
            return {
                ...state,
                error: action.error
            };
        case constants.EDIT_POST:
            return {
                ...state,
                posts: state.posts.map((post) => Object.assign({}, post, { isEditing: true }))
            };
        case constants.UPDATE_POST:
            return {
                ...state,
                formData: action.formData
            };
        case constants.POST_UPDATING_FAILED:
            return {
                ...state,
                error: action.error
            };
        default:
            return state;
    }
};

export const getFormData = (state) => state.posts.formData;

export const getId = (state) => state.posts.id;
