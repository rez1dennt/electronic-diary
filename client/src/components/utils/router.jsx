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

// import InvitePage from '../../pages/InvitePage.jsx';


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

                {/* <Route path="/invite/:inviteId/" element={
                    <InvitePage />
                } /> */}

                {/* Account (protected) */}
                <Route path="/account" element={
                    <ProtectedRoute requireUnlock>

                        <AccountPage />
                    </ProtectedRoute>
                } />

                <Route path="/settings" element={
                    <ProtectedRoute requireUnlock>

                        <SettingsPage />
                    </ProtectedRoute>
                } />

                {/* Group public (protected) */}
                <Route path="/group/:groupId/" element={
                    <ProtectedRoute requireUnlock>
                        {/* <GroupProvider> */}
                        <Home />
                        {/* </GroupProvider> */}
                    </ProtectedRoute>
                } />

                <Route path="/group/:groupId/timetable" element={
                    <ProtectedRoute requireUnlock>

                        <TimeTable />
                    </ProtectedRoute>
                } />

                <Route path="/group/:groupId/group/grades" element={
                    <ProtectedRoute requireUnlock={true}>

                        <NewGradesPage />
                    </ProtectedRoute>
                } />

                <Route path="/group/:groupId/group/" element={
                    <ProtectedRoute requireUnlock={true}>
                        <GroupPage />
                    </ProtectedRoute>
                } />
                <Route
                    path="/group/:groupId/group/moderators"
                    element={
                        <ProtectedRoute requireUnlock={true}>
                            <AdminPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/group/:groupId/group/activities"
                    element={
                        <ProtectedRoute requireUnlock={true}>
                            <ActivitiesPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/group/:groupId/group/documents"
                    element={
                        <ProtectedRoute requireUnlock={true}>
                            <DocumentsPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/group/:groupId/group/services"
                    element={
                        <ProtectedRoute requireUnlock={true}>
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