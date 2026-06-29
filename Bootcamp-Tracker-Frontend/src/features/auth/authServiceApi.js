import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { BASE_URL } from '../../utils/constants';

export const authApi = createApi({
    reducerPath: 'authApi',
    baseQuery: fetchBaseQuery({
        baseUrl: BASE_URL,
        credentials: 'include',
        prepareHeaders: (headers) => {
            const token = localStorage.getItem('authToken');
            if (token) headers.set('Authorization', `Bearer ${token}`);
            return headers;
        },
    }),
    tagTypes: [
        'Auth', 'Profile', 'User',
        'Notification', 'Announcement',
        'Attendance', 'Stats',
    ],
    keepUnusedDataFor: 0,
    endpoints: (builder) => ({
        // ── Auth ──────────────────────────────────────────────────────────
        login: builder.mutation({
            query: (credentials) => ({ url: '/auth/login', method: 'POST', body: credentials }),
            invalidatesTags: ['Profile', 'Auth'],
        }),
        logoutUser: builder.mutation({
            query: () => ({ url: '/auth/logout', method: 'POST' }),
            invalidatesTags: ['Profile', 'Auth', 'User'],
        }),
        getProfile: builder.query({
            query: () => '/auth/get-profile',
            providesTags: ['Profile'],
        }),
        register: builder.mutation({
            query: (userData) => ({ url: '/auth/register', method: 'POST', body: userData }),
            invalidatesTags: ['User'],
        }),
        forgotPassword: builder.mutation({
            query: (email) => ({
                url: '/auth/getVerificationEmailForForgetPassword',
                method: 'POST',
                body: { email },
            }),
        }),
        verifyOtp: builder.mutation({
            query: (data) => ({ url: '/auth/verifyOtp', method: 'POST', body: data }),
        }),
        changePassword: builder.mutation({
            query: (data) => ({ url: '/auth/change-password', method: 'PUT', body: data }),
            invalidatesTags: ['Profile'],
        }),
    }),
});

export const {
    useLoginMutation,
    useLogoutUserMutation,
    useGetProfileQuery,
    useRegisterMutation,
    useForgotPasswordMutation,
    useVerifyOtpMutation,
    useChangePasswordMutation,
} = authApi;
