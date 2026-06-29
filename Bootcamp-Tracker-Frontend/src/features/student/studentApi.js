import { authApi } from '../auth/authServiceApi';

export const studentApi = authApi.injectEndpoints({
    endpoints: (builder) => ({
        // 1. Get Student Stats
        getStudentStats: builder.query({
            query: () => '/student-dashboard/stats',
            providesTags: ['Stats'],
        }),

        // 2. Get Student Assignments
        getStudentAssignments: builder.query({
            query: () => '/student-dashboard/assignments',
            providesTags: ['Assignment'],
        }),

        // 3. Get Available Quizzes for Student
        getAvailableQuizzes: builder.query({
            query: () => '/teacherQuezes/student/available',
            providesTags: ['Quiz'],
        }),

        // 4. Get Quiz by ID (for taking the quiz)
        getQuizById: builder.query({
            query: (quizId) => `/teacherQuezes/${quizId}`,
            providesTags: (result, error, id) => [{ type: 'Quiz', id }],
        }),

        // 5. Submit Application Form (Step 1)
        submitStep1: builder.mutation({
            query: (formData) => ({
                url: '/student-form/step1',
                method: 'POST',
                body: formData, // multipart/form-data
            }),
            invalidatesTags: ['Stats'],
        }),

        // 6. Submit Employment Form (Step 2)
        submitStep2: builder.mutation({
            query: (formData) => ({
                url: '/student-form/step2',
                method: 'POST',
                body: formData,
            }),
            invalidatesTags: ['Stats'],
        }),

        // 7. Submit Background Form (Step 3)
        submitStep3: builder.mutation({
            query: (formData) => ({
                url: '/student-form/step3',
                method: 'POST',
                body: formData,
            }),
            invalidatesTags: ['Stats'],
        }),
    }),
});

export const {
    useGetStudentStatsQuery,
    useGetStudentAssignmentsQuery,
    useGetAvailableQuizzesQuery,
    useGetQuizByIdQuery,
    useSubmitStep1Mutation,
    useSubmitStep2Mutation,
    useSubmitStep3Mutation,
} = studentApi;

