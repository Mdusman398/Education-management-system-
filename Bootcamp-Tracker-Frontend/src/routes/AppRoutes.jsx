import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AnimatePresence } from 'framer-motion';
import { selectUserRole } from '../features/auth/authSelectors';

// Layouts
import DashboardLayout from '../components/layout/DashboardLayout';
import TeacherLayout   from '../components/layout/TeacherLayout';
import StudentLayout   from '../components/layout/StudentLayout';

// Auth
import LoginPage        from '../pages/auth/Login';
import ForgotPasswordPage from '../pages/auth/ForgotPassword';
import SetPasswordPage  from '../pages/auth/SetPassword';

// ── Admin Pages ──────────────────────────────────────────────────────────────
import Dashboard        from '../pages/admin/dashboard/Dashboard';
import StudentDirectory from '../pages/admin/students/StudentDirectory';
import TeacherDirectory from '../pages/admin/teachers/TeacherDirectory';
import Classes          from '../pages/admin/classes/Classes';
import Subjects         from '../pages/admin/subjects/Subjects';
import Attendance       from '../pages/admin/attendance/Attendance';
import Fees             from '../pages/admin/fees/Fees';
import Exams            from '../pages/admin/exams/Exams';
import Results          from '../pages/admin/results/Results';
import Timetable        from '../pages/admin/timetable/Timetable';
import Announcements    from '../pages/admin/announcements/Announcements';
import Reports          from '../pages/admin/reports/Reports';
import Assignments      from '../pages/admin/assignments/Assignments';

// ── Teacher Pages ────────────────────────────────────────────────────────────
import TeacherDashboard          from '../pages/teacher/dashboard/TeacherDashboard';
import TeacherStudentAttendance  from '../pages/teacher/attendance/TeacherStudentAttendance';
import TeacherMarksEntry         from '../pages/teacher/marks/TeacherMarksEntry';
import TeacherTimetable          from '../pages/teacher/timetable/TeacherTimetable';
import TeacherNotices            from '../pages/teacher/notices/TeacherNotices';

// ── Student Pages ────────────────────────────────────────────────────────────
import StudentDashboard    from '../pages/student/dashboard/StudentDashboard';
import StudentMyAttendance from '../pages/student/attendance/StudentMyAttendance';
import StudentResults      from '../pages/student/results/StudentResults';
import StudentTimetable    from '../pages/student/timetable/StudentTimetable';
import StudentNotices      from '../pages/student/notices/StudentNotices';
import StudentFees         from '../pages/student/fees/StudentFees';
import StudentAssignments  from '../pages/student/assignments/StudentAssignments';

const AppRoutes = () => {
    const userRole = useSelector(selectUserRole);
    const location = useLocation();

    const adminHome   = '/';
    const teacherHome = '/teacher';
    const studentHome = '/student';

    const roleHome = userRole === 'admin' ? adminHome
                   : userRole === 'teacher' ? teacherHome
                   : studentHome;

    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                {!userRole ? (
                    <>
                        <Route path="/login"          element={<LoginPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/set-password"   element={<SetPasswordPage />} />
                        <Route path="*"               element={<Navigate to="/login" replace />} />
                    </>
                ) : (
                    <>
                        {/* ── Admin ─────────────────────────────────────────── */}
                        {userRole === 'admin' && (
                            <Route element={<DashboardLayout />}>
                                <Route path="/"                   element={<Dashboard />} />
                                <Route path="/admin/students"     element={<StudentDirectory />} />
                                <Route path="/admin/teachers"     element={<TeacherDirectory />} />
                                <Route path="/admin/classes"      element={<Classes />} />
                                <Route path="/admin/subjects"     element={<Subjects />} />
                                <Route path="/admin/attendance"   element={<Attendance />} />
                                <Route path="/admin/fees"         element={<Fees />} />
                                <Route path="/admin/exams"        element={<Exams />} />
                                <Route path="/admin/results"      element={<Results />} />
                                <Route path="/admin/timetable"    element={<Timetable />} />
                                <Route path="/admin/notices"      element={<Announcements />} />
                                <Route path="/admin/assignments"  element={<Assignments />} />
                                <Route path="/admin/reports"      element={<Reports />} />
                                <Route path="*"                   element={<Navigate to="/" replace />} />
                            </Route>
                        )}

                        {/* ── Teacher ───────────────────────────────────────── */}
                        {userRole === 'teacher' && (
                            <Route path="/teacher" element={<TeacherLayout />}>
                                <Route index                 element={<TeacherDashboard />} />
                                <Route path="attendance"     element={<TeacherStudentAttendance />} />
                                <Route path="marks"          element={<TeacherMarksEntry />} />
                                <Route path="timetable"      element={<TeacherTimetable />} />
                                <Route path="notices"        element={<TeacherNotices />} />
                                <Route path="*"              element={<Navigate to="/teacher" replace />} />
                            </Route>
                        )}

                        {/* ── Student ───────────────────────────────────────── */}
                        {userRole === 'student' && (
                            <Route path="/student" element={<StudentLayout />}>
                                <Route index                  element={<StudentDashboard />} />
                                <Route path="attendance"      element={<StudentMyAttendance />} />
                                <Route path="results"         element={<StudentResults />} />
                                <Route path="timetable"       element={<StudentTimetable />} />
                                <Route path="notices"         element={<StudentNotices />} />
                                <Route path="fees"            element={<StudentFees />} />
                                <Route path="assignments"     element={<StudentAssignments />} />
                                <Route path="*"               element={<Navigate to="/student" replace />} />
                            </Route>
                        )}

                        {/* Redirect /login → home */}
                        <Route path="/login" element={<Navigate to={roleHome} replace />} />
                        <Route path="*"      element={<Navigate to={roleHome} replace />} />
                    </>
                )}
            </Routes>
        </AnimatePresence>
    );
};

export default AppRoutes;
