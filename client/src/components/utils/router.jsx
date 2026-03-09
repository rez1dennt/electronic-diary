// router/index.jsx
import { lazy, Suspense, memo } from 'react';
import { Routes, Route, Outlet, Navigate, useParams } from 'react-router-dom';
import ProtectedRoute from './protectRouter.jsx';
import { GroupProvider } from '../../context/GroupContext.jsx';
import { useGroup } from '../../context/GroupContext.jsx';

// 🔹 Layout для всех /group/:groupId/*
const GroupLayout = () => {
    return (
        <GroupProvider>
            <Outlet />
        </GroupProvider>
    );
};

const GroupReadyRoute = () => {
    const { groupId } = useParams();
    const { loading, isReady, isModerator, error } = useGroup();

    if (error) {
        return <Navigate to={`/group/${groupId}/`} replace />;
    }

    if (loading || !isReady) {
        return <span className="loader"></span>;
    }

    if (!isModerator) {
        return <Navigate to={`/group/${groupId}/`} replace />;
    }

    return <Outlet />;
};

// Ленивая загрузка
const Home = lazy(() => import('../../pages/Home.jsx'));
const LoginPage = lazy(() => import('../../pages/LoginPage.jsx'));
const AccountPage = lazy(() => import('../../pages/AccountPage.jsx'));
const SettingsPage = lazy(() => import('../../pages/SettingsPage.jsx'));
const TimeTable = lazy(() => import('../../pages/TimeTable.jsx'));
const NewGradesPage = lazy(() => import('../../pages/NewGradesPage.jsx'));
const GroupPage = lazy(() => import('../../pages/GroupPage.jsx'));
const AdminPage = lazy(() => import('../../pages/AdminPage.jsx'));
const ActivitiesPage = lazy(() => import('../../pages/ActivitiesPage.jsx'));
const DocumentsPage = lazy(() => import('../../pages/DocumentsPage.jsx'));
const ServicesPage = lazy(() => import('../../pages/ServicesPage.jsx'));
const StudentsPage = lazy(() => import('../../pages/StudentsPage.jsx'));
const DisciplinePage = lazy(() => import('../../pages/DisciplinePage.jsx'));
const InvitePage = lazy(() => import('../../pages/InvitePage.jsx'));

const Router = memo(() => {
    return (
        <Suspense fallback={<span className="loader"></span>}>
            <Routes>
                {/* Public */}
                <Route path="/" element={<div>main</div>} />
                <Route path="/login" element={<LoginPage />} />

                {/* Account */}
                <Route
                    path="/account"
                    element={
                        <ProtectedRoute>
                            <AccountPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/invite"
                    element={
                        <ProtectedRoute requireUnlock>
                            <InvitePage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/settings"
                    element={
                        <ProtectedRoute requireUnlock>
                            <SettingsPage />
                        </ProtectedRoute>
                    }
                />

                {/* 🔥 GROUP ROUTES (вложенные) */}
                <Route
                    path="/group/:groupId"
                    element={
                        <ProtectedRoute requireUnlock>
                            <GroupLayout />
                        </ProtectedRoute>
                    }
                >
                    {/* /group/:groupId */}
                    <Route index element={<Home />} />

                    {/* /group/:groupId/timetable */}
                    <Route path="timetable" element={<TimeTable />} />

                    {/* /group/:groupId/group */}
                    <Route element={<GroupReadyRoute />}>
                        <Route path="group" element={<GroupPage />} />

                        {/* /group/:groupId/group/grades */}
                        <Route path="group/grades" element={<NewGradesPage />} />

                        <Route path="group/moderators" element={<AdminPage />} />
                        <Route path="group/activities" element={<ActivitiesPage />} />
                        <Route path="group/documents" element={<DocumentsPage />} />
                        <Route path="group/services" element={<ServicesPage />} />
                        <Route path="group/students" element={<StudentsPage />} />
                        <Route path="group/disciplines" element={<DisciplinePage />} />
                    </Route>
                </Route>

                {/* 404 */}
                <Route path="*" element={<div>404</div>} />
            </Routes>
        </Suspense>
    );
});

export default Router;
