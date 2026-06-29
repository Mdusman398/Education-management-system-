import { authApi } from '../auth/authServiceApi';

export const notificationApi = authApi.injectEndpoints({
    endpoints: (builder) => ({
        getNotifications: builder.query({
            query: (params) => {
                const { page = 1, limit = 15 } = params || {};
                return `/notifications?page=${page}&limit=${limit}`;
            },
            providesTags: ['Notification'],
        }),
        markNotificationsRead: builder.mutation({
            query: () => ({
                url: '/notifications/mark-read',
                method: 'PUT',
            }),
            invalidatesTags: ['Notification'],
            async onQueryStarted(arg, { dispatch, queryFulfilled }) {
                // Update the cache optimistically — key must match how useGetNotificationsQuery is called (null)
                const patchResult = dispatch(
                    notificationApi.util.updateQueryData('getNotifications', null, (draft) => {
                        if (draft?.data) {
                            draft.data.forEach(n => { n.unread = false; });
                        }
                        if (draft) {
                            draft.unreadCount = 0;
                        }
                    })
                );
                try {
                    await queryFulfilled;
                } catch {
                    patchResult.undo();
                }
            },
        }),
    }),
});

export const {
    useGetNotificationsQuery,
    useMarkNotificationsReadMutation,
} = notificationApi;
