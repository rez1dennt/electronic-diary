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
// const ModeratorPage = lazy(() => import('../../pages/ModeratorPage.jsx'));
// const StudentsPage = lazy(() => import('../../pages/StudentsPage.jsx'));
// const GradesPage = lazy(() => import('../../pages/GradesPage.jsx'));
import ModeratorPage from '../../pages/ModeratorPage.jsx';
import { StudentsPage } from '../../pages/StudentsPage.jsx';
import GradesPage from '../../pages/GradesPage.jsx';


const Router = memo(() => {
    return (
        <Suspense fallback={<div>Загрузка...</div>}>
            <Routes>
                {/* Public */}
                <Route path="/" element={<div>main</div>} />
                <Route path="/login" element={<LoginPage />} />

                {/* Account (protected) */}
                <Route path="/account" element={
                    <ProtectedRoute>
                        <AccountPage />
                    </ProtectedRoute>
                } />

                <Route path="/settings" element={
                    <ProtectedRoute>
                        <SettingsPage />
                    </ProtectedRoute>
                } />

                {/* Group public (protected) */}
                <Route path="/group/:groupId/" element={
                    <ProtectedRoute>
                        <Home />
                    </ProtectedRoute>
                } />

                <Route path="/group/:groupId/timetable" element={
                    <ProtectedRoute>
                        <TimeTable />
                    </ProtectedRoute>
                } />

                {/* Group moderator (protected) */}
                <Route path="/group/:groupId/students" element={
                    <ProtectedRoute>
                        <StudentsPage />
                    </ProtectedRoute>
                } />

                <Route path="/group/:groupId/journal" element={
                    <ProtectedRoute>
                        <ModeratorPage />
                    </ProtectedRoute>
                } />

                <Route path="/group/:groupId/grades" element={
                    <ProtectedRoute>
                        <GradesPage />
                    </ProtectedRoute>
                } />
	            
	            <Route path="/group/:groupId/MyGroup" element={
		            <ProtectedRoute>
			            <GroupPage/>
		            </ProtectedRoute>
	            } />

                {/* 404 */}
                <Route path="*" element={<div> 404 </div>} />
            </Routes>
        </Suspense>
    );
});

export default Router;