import { useRoutes } from 'react-router-dom';
import { Suspense } from 'react';
import routes from './routes/routing';
import { Spinner } from './components';
import { AuthProvider } from '@contexts';

function App() {
  const routing = useRoutes(routes);

  return (
    <Suspense fallback={<Spinner />}>
      <AuthProvider>
      {routing}
      </AuthProvider>
    </Suspense>
  );
};
export default App
