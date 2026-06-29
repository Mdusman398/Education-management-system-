import { authApi } from '../auth/authServiceApi';

export const onboardingApi = authApi.injectEndpoints({
    endpoints: (builder) => ({
        // 1. Submit Application Form (Step 1)
        submitStep1: builder.mutation({
            query: (formData) => ({
                url: '/student-form/step1',
                method: 'POST',
                body: formData,
            }),
            invalidatesTags: ['Profile', 'Stats'],
        }),

        // 2. Submit Employment History (Step 2)
        submitStep2: builder.mutation({
            query: (formData) => ({
                url: '/student-form/step2',
                method: 'POST',
                body: formData,
            }),
            invalidatesTags: ['Profile'],
        }),

        // 3. Submit Background Verification (Step 3)
        submitStep3: builder.mutation({
            query: (formData) => ({
                url: '/student-form/step3',
                method: 'POST',
                body: formData,
            }),
            invalidatesTags: ['Profile'],
        }),

        // 4. Get Student Onboarding Status
        getOnboardingStatus: builder.query({
            query: () => '/student-form/my-status',
            providesTags: ['Profile'],
        }),
    }),
});

export const {
    useSubmitStep1Mutation,
    useSubmitStep2Mutation,
    useSubmitStep3Mutation,
    useGetOnboardingStatusQuery,
} = onboardingApi;
