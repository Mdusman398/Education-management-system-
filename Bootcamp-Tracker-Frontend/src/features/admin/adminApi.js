import { authApi } from '../auth/authServiceApi';

export const adminApi = authApi.injectEndpoints({
    endpoints: (builder) => ({
        // Get KPIs (Total Bootcamps, Students, Teachers, Active Assignments)
        getKpis: builder.query({
            query: () => '/admin-dashboard/kpis',
            providesTags: ['Stats'],
        }),

        //  Get Enrollment by Domains
        getEnrollmentByDomains: builder.query({
            query: () => '/admin-dashboard/enrollment-by-domains',
            providesTags: ['Domain'],
        }),

        // 3. Get Inactive Students
        getInactiveUsers: builder.query({
            query: () => '/admin-dashboard/inactive-users',
            providesTags: ['Students'],
        }),

        // 4. Get Student Onboarding Profiles (Academic Review)
        getOnboardingProfiles: builder.query({
            query: () => '/admin-dashboard/profiles',
            providesTags: ['User'],
        }),

        // 5. Update Student Onboarding Status (Approve/Reject)
        updateOnboardingStatus: builder.mutation({
            query: ({ userId, status, remarks }) => ({
                url: `/admin-dashboard/profile/approve/${userId}`,
                method: 'PUT',
                body: { status, remarks },
            }),
            invalidatesTags: ['User', 'Stats', 'Profile'],
        }),

        // 6. Get All Placement Records
        getAllPlacements: builder.query({
            query: () => '/admin-dashboard/placements',
            providesTags: ['Stats'],
        }),

        // 7. Update Placement Status (Verify/Reject)
        updatePlacementStatus: builder.mutation({
            query: ({ id, status }) => ({
                url: `/admin-dashboard/placement/status/${id}`,
                method: 'PUT',
                body: { status },
            }),
            invalidatesTags: ['Stats'],
        }),
    }),
});

export const {
    useGetKpisQuery,
    useGetEnrollmentByDomainsQuery,
    useGetInactiveUsersQuery,
    useGetOnboardingProfilesQuery,
    useUpdateOnboardingStatusMutation,
    useGetAllPlacementsQuery,
    useUpdatePlacementStatusMutation,
} = adminApi;
