import { authApi } from '../auth/authServiceApi';

export const userApi = authApi.injectEndpoints({
    endpoints: (builder) => ({
        // Profile
        getProfile: builder.query({
            query: () => '/auth/get-profile',
            providesTags: ['Profile'],
        }),
        updateProfile: builder.mutation({
            query: (userData) => ({
                url: '/user/update-profile',
                method: 'PUT',
                body: userData,
            }),
            invalidatesTags: ['Profile', 'User'],
        }),

        // User lists
        getAllUsers: builder.query({
            query: (params) => ({ url: '/user/all', params }),
            providesTags: ['User'],
        }),
        getUsersByRole: builder.query({
            query: ({ role, search }) => `/user/role-users?role=${role}${search ? `&search=${encodeURIComponent(search)}` : ''}`,
            providesTags: ['User'],
        }),
        getUserById: builder.query({
            query: (id) => `/user/${id}`,
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),

        // Admin CRUD
        updateUser: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/user/${id}`, method: 'PUT', body }),
            invalidatesTags: ['User'],
        }),
        deleteUser: builder.mutation({
            query: (id) => ({ url: `/user/${id}`, method: 'DELETE' }),
            invalidatesTags: ['User'],
        }),

        // Save push token
        savePushToken: builder.mutation({
            query: (token) => ({
                url: '/user/save-push-token',
                method: 'POST',
                body: { expoPushToken: token },
            }),
        }),
    }),
    overrideExisting: false,
});

export const {
    useGetProfileQuery,
    useUpdateProfileMutation,
    useGetAllUsersQuery,
    useGetUsersByRoleQuery,
    useGetUserByIdQuery,
    useUpdateUserMutation,
    useDeleteUserMutation,
    useSavePushTokenMutation,
} = userApi;
