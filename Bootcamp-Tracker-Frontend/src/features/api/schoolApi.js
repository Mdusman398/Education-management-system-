import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { BASE_URL } from '../../utils/constants';

export const schoolApi = createApi({
  reducerPath: 'schoolApi',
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
    'Class', 'Subject', 'Student', 'Teacher',
    'Fee', 'Exam', 'Result', 'Timetable',
    'Attendance', 'Assignment',
  ],
  endpoints: (builder) => ({

    // ── Classes ───────────────────────────────────────────────────────────
    getClasses: builder.query({
      query: () => '/classes',
      providesTags: ['Class'],
    }),
    createClass: builder.mutation({
      query: (body) => ({ url: '/classes', method: 'POST', body }),
      invalidatesTags: ['Class'],
    }),
    updateClass: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/classes/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Class'],
    }),
    deleteClass: builder.mutation({
      query: (id) => ({ url: `/classes/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Class'],
    }),

    // ── Subjects ─────────────────────────────────────────────────────────
    getSubjects: builder.query({
      query: (classId) => `/subjects${classId ? `?classId=${classId}` : ''}`,
      providesTags: ['Subject'],
    }),    createSubject: builder.mutation({
      query: (body) => ({ url: '/subjects', method: 'POST', body }),
      invalidatesTags: ['Subject'],
    }),
    updateSubject: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/subjects/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Subject'],
    }),
    deleteSubject: builder.mutation({
      query: (id) => ({ url: `/subjects/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Subject'],
    }),

    // ── School Users ──────────────────────────────────────────────────────
    getStudents: builder.query({
      query: (params = {}) => {
        const { classId, sectionId, search, page, limit } = params;
        const qs = new URLSearchParams();
        if (classId)   qs.append('classId', classId);
        if (sectionId) qs.append('sectionId', sectionId);
        if (search)    qs.append('search', search);
        if (page)      qs.append('page', page);
        if (limit)     qs.append('limit', limit);
        return `/schoolUsers/students?${qs.toString()}`;
      },
      providesTags: ['Student'],
    }),
    getTeachers: builder.query({
      query: (params = {}) => {
        const { search, page, limit } = params;
        const qs = new URLSearchParams();
        if (search) qs.append('search', search);
        if (page)   qs.append('page', page);
        if (limit)  qs.append('limit', limit);
        return `/schoolUsers/teachers?${qs.toString()}`;
      },
      providesTags: ['Teacher'],
    }),

    // ── Attendance ────────────────────────────────────────────────────────
    getAttendance: builder.query({
      query: (params = {}) => {
        const qs = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => { if (v) qs.append(k, v); });
        return `/attendance?${qs.toString()}`;
      },
      providesTags: ['Attendance'],
    }),
    getAttendanceSummary: builder.query({
      query: (params = {}) => {
        const qs = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => { if (v) qs.append(k, v); });
        return `/attendance/summary?${qs.toString()}`;
      },
      providesTags: ['Attendance'],
    }),
    markAttendance: builder.mutation({
      query: (body) => ({ url: '/attendance', method: 'POST', body }),
      invalidatesTags: ['Attendance'],
    }),
    bulkMarkAttendance: builder.mutation({
      query: (body) => ({ url: '/attendance/bulk', method: 'POST', body }),
      invalidatesTags: ['Attendance'],
    }),

    // ── Fees ──────────────────────────────────────────────────────────────
    getFees: builder.query({
      query: (params = {}) => {
        const qs = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => { if (v) qs.append(k, v); });
        return `/fees?${qs.toString()}`;
      },
      providesTags: ['Fee'],
    }),
    createFee: builder.mutation({
      query: (body) => ({ url: '/fees', method: 'POST', body }),
      invalidatesTags: ['Fee'],
    }),
    updateFee: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/fees/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Fee'],
    }),
    deleteFee: builder.mutation({
      query: (id) => ({ url: `/fees/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Fee'],
    }),
    generateMonthlyFees: builder.mutation({
      query: (body) => ({ url: '/fees/generate-monthly', method: 'POST', body }),
      invalidatesTags: ['Fee'],
    }),

    // ── Exams ─────────────────────────────────────────────────────────────
    getExams: builder.query({
      query: (params = {}) => {
        const qs = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => { if (v) qs.append(k, v); });
        return `/exams?${qs.toString()}`;
      },
      providesTags: ['Exam'],
    }),
    createExam: builder.mutation({
      query: (body) => ({ url: '/exams', method: 'POST', body }),
      invalidatesTags: ['Exam'],
    }),
    updateExam: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/exams/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Exam'],
    }),
    deleteExam: builder.mutation({
      query: (id) => ({ url: `/exams/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Exam'],
    }),

    // ── Results ───────────────────────────────────────────────────────────
    getResults: builder.query({
      query: (params = {}) => {
        const qs = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => { if (v) qs.append(k, v); });
        return `/results?${qs.toString()}`;
      },
      providesTags: ['Result'],
    }),
    getResultCard: builder.query({
      query: ({ studentId, examId, classId }) => {
        const qs = new URLSearchParams();
        if (examId)  qs.append('examId', examId);
        if (classId) qs.append('classId', classId);
        return `/results/report-card/${studentId}?${qs.toString()}`;
      },
      providesTags: ['Result'],
    }),
    enterMarks: builder.mutation({
      query: (body) => ({ url: '/results', method: 'POST', body }),
      invalidatesTags: ['Result'],
    }),

    // ── Timetables ────────────────────────────────────────────────────────
    getTimetables: builder.query({
      query: (params = {}) => {
        const qs = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => { if (v) qs.append(k, v); });
        return `/timetables?${qs.toString()}`;
      },
      providesTags: ['Timetable'],
    }),
    createTimetable: builder.mutation({
      query: (body) => ({ url: '/timetables', method: 'POST', body }),
      invalidatesTags: ['Timetable'],
    }),

    // ── Assignments ───────────────────────────────────────────────────────
    getAssignments: builder.query({
      query: (params = {}) => {
        const qs = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => { if (v) qs.append(k, v); });
        return `/assignments?${qs.toString()}`;
      },
      providesTags: ['Assignment'],
    }),
    createAssignment: builder.mutation({
      query: (body) => ({ url: '/assignments', method: 'POST', body }),
      invalidatesTags: ['Assignment'],
    }),
    updateAssignment: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/assignments/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Assignment'],
    }),
    deleteAssignment: builder.mutation({
      query: (id) => ({ url: `/assignments/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Assignment'],
    }),

    // ── Admin Dashboard ───────────────────────────────────────────────────
    getAdminKpis: builder.query({
      query: () => '/admin-dashboard/kpis',
    }),
  }),
});

export const {
  // Classes
  useGetClassesQuery, useCreateClassMutation, useUpdateClassMutation, useDeleteClassMutation,
  // Subjects
  useGetSubjectsQuery, useCreateSubjectMutation, useUpdateSubjectMutation, useDeleteSubjectMutation,
  // Users
  useGetStudentsQuery, useGetTeachersQuery,
  // Attendance
  useGetAttendanceQuery, useGetAttendanceSummaryQuery,
  useMarkAttendanceMutation, useBulkMarkAttendanceMutation,
  // Fees
  useGetFeesQuery, useCreateFeeMutation, useUpdateFeeMutation,
  useDeleteFeeMutation, useGenerateMonthlyFeesMutation,
  // Exams
  useGetExamsQuery, useCreateExamMutation, useUpdateExamMutation, useDeleteExamMutation,
  // Results
  useGetResultsQuery, useGetResultCardQuery, useEnterMarksMutation,
  // Timetables
  useGetTimetablesQuery, useCreateTimetableMutation,
  // Assignments
  useGetAssignmentsQuery, useCreateAssignmentMutation,
  useUpdateAssignmentMutation, useDeleteAssignmentMutation,
  // Dashboard
  useGetAdminKpisQuery,
} = schoolApi;
