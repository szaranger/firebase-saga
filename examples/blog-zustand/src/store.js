import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { stdChannel } from 'redux-saga';
import { initialPostsState, postsReducer } from './reducers';

export const channel = stdChannel();

export const postsStore = createStore(() => initialPostsState);

export function dispatch(action) {
    postsStore.setState((state) => postsReducer(state, action));
    channel.put(action);
}

export function getState() {
    return { posts: postsStore.getState() };
}

export function useDispatch() {
    return dispatch;
}

export function useSelector(selector) {
    return useStore(postsStore, (state) => selector({ posts: state }));
}
