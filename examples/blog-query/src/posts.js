import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { get, getDatabase, onValue, ref, remove, set, update } from 'firebase/database';

export const postsKey = ['posts'];

const postsRef = () => ref(getDatabase(), 'posts');

export const toPostList = (value) => {
    if (!value) {
        return [];
    }
    return Object.keys(value).map((id) => Object.assign({ id }, value[id]));
};

export function usePostsQuery(enabled) {
    return useQuery({
        queryKey: postsKey,
        enabled,
        queryFn: async () => {
            const snapshot = await get(postsRef());
            return snapshot.val() || {};
        }
    });
}

export function usePostsSync(enabled) {
    const queryClient = useQueryClient();

    useEffect(() => {
        if (!enabled) {
            return undefined;
        }
        return onValue(postsRef(), (snapshot) => {
            queryClient.setQueryData(postsKey, snapshot.val() || {});
        });
    }, [queryClient, enabled]);
}

export function useCreatePost() {
    return useMutation({
        mutationFn: ({ id, title, body, timestamp }) => set(ref(getDatabase(), `posts/${id}`), { title, body, timestamp })
    });
}

export function useUpdatePost() {
    return useMutation({
        mutationFn: ({ id, title, body, timestamp }) => update(ref(getDatabase(), `posts/${id}`), { title, body, timestamp })
    });
}

export function useDeletePost() {
    return useMutation({
        mutationFn: (id) => remove(ref(getDatabase(), `posts/${id}`))
    });
}
