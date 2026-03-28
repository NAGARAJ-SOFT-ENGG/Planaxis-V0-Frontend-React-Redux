import { lazy } from 'react';
import { Spinner } from '@components';

const SignUp = lazy(() => import('@screens/signup'));
const LoginPage1 = lazy(() => import('@screens/signinphone'))
const LoginPage2 = lazy(() => import('@screens/signinmpin'))
const CreateMPin = lazy(() => import('@screens/creatempin'))
const Dashboard = lazy(() => import('@screens/dashboard'))
const Associate1 = lazy(() => import('@screens/associates'))
const Associate2 = lazy(() => import('@screens/associateinfo'))
const Clients = lazy(() => import('@screens/client'))
const Projects = lazy(() => import('@screens/project'))
const Task = lazy(() => import('@screens/task'))
const LoginPage = lazy(() => import('@screens/loginpage'))




const routes = [
    {
        path: '/login',
        element: <LoginPage1 />,
    },
    {
        path: '/signin-mpin',
        element: <LoginPage2 />,
    },
    {
        path: '/signup',
        element: <SignUp />,
    },

    {
        path: '/creatempin',
        element: <CreateMPin />,
    },
    {
        path: '/dashboard',
        element: <Dashboard />,
    },
    {
        path: '/spinner',
        element: <Spinner />,
    },
    {
        path: '/associate',
        element: <Associate1 />,
    },
    {
        path: '/associateinfo/:associateId',
        element: <Associate2 />,
    },
    {
        path: '/clients',
        element: <Clients />,
    },
    {
        path: '/projects',
        element: <Projects />,
    },
    {
        path: '/task',
        element: <Task />,
    },
    {
        path:'/',
        element:<LoginPage/>
    },

];

export default routes;
