// router/index.jsx
import { lazy, Suspense, memo } from 'react';
import { Routes, Route } from 'react-router-dom';
import GroupPage from "../../pages/GroupPage.jsx";

import ProtectedRoute from './protectRouter.jsx';


// Ленивая загрузка
const Home = lazy(() => import('../../pages/Home.jsx'));
const LoginPage = lazy(() => import('../../pages/LoginPage.jsx'));
const AccountPage = lazy(() => import('../../pages/AccountPage.jsx'));
const SettingsPage = lazy(() => import('../../pages/SettingsPage.jsx'));
const TimeTable = lazy(() => import('../../pages/TimeTable.jsx'));
const NewGradesPage = lazy(() => import('../../pages/NewGradesPage.jsx'));
const AdminPage = lazy(() => import('../../pages/AdminPage.jsx'));
const ActivitiesPage = lazy(() => import('../../pages/ActivitiesPage.jsx'));
const DocumentsPage = lazy(() => import('../../pages/DocumentsPage.jsx'));
const ServicesPage = lazy(() => import('../../pages/ServicesPage.jsx'));


import ModeratorPage from '../../pages/ModeratorPage.jsx';
import { StudentsPage } from '../../pages/StudentsPage.jsx';
import GradesPage from '../../pages/GradesPage.jsx';
import InvitePage from '../../pages/InvitePage.jsx';


const Router = memo(() => {
    return (
        <Suspense fallback={<span className="loader"></span>}>
            <Routes>
                {/* Public */}
                <Route path="/" element={<div>
                    main
                </div>} />
                <Route path="/login" element={
                    <LoginPage>

                    </LoginPage>
                } />

                <Route path="/invite/:inviteId/" element={
                    <InvitePage />
                } />

                {/* Account (protected) */}
                <Route path="/account" element={
                    <ProtectedRoute requireAuth={true}>

                        <AccountPage />
                    </ProtectedRoute>
                } />

                <Route path="/settings" element={
                    <ProtectedRoute requireAuth={true}>

                        <SettingsPage />
                    </ProtectedRoute>
                } />

                {/* Group public (protected) */}
                <Route path="/group/:groupId/" element={
                    <ProtectedRoute requireAuth={true}>
                        {/* <GroupProvider> */}
                        <Home />
                        {/* </GroupProvider> */}
                    </ProtectedRoute>
                } />

                <Route path="/group/:groupId/timetable" element={
                    <ProtectedRoute requireAuth={true}>

                        <TimeTable />
                    </ProtectedRoute>
                } />

                {/* Group moderator (protected) */}
                <Route path="/group/:groupId/students" element={
                    <ProtectedRoute requireAuth={true}>

                        <StudentsPage />
                    </ProtectedRoute>
                } />

                <Route path="/group/:groupId/journal" element={
                    <ProtectedRoute requireAuth={true}>

                        <ModeratorPage />
                    </ProtectedRoute>
                } />

                <Route path="/group/:groupId/grades" element={
                    <ProtectedRoute requireAuth={true}>

                        <NewGradesPage />
                    </ProtectedRoute>
                } />

                <Route path="/group/:groupId/MyGroup" element={
                    <ProtectedRoute requireAuth={true}>
                        <GroupPage />
                    </ProtectedRoute>
                } />
                <Route
                    path="/group/:groupId/moderators"
                    element={
                        <ProtectedRoute requireAuth={true}>
                            <AdminPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/group/:groupId/activities"
                    element={
                        <ProtectedRoute requireAuth={true}>
                            <ActivitiesPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/group/:groupId/documents"
                    element={
                        <ProtectedRoute requireAuth={true}>
                            <DocumentsPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/group/:groupId/services"
                    element={
                        <ProtectedRoute requireAuth={true}>
                            <ServicesPage />
                        </ProtectedRoute>
                    }
                />

                {/* 404 */}
                <Route path="*" element={<div> 404 </div>} />
            </Routes>
        </Suspense>
    );
});

export default Router;