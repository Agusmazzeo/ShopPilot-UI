import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { router } from './router';
import { Toast } from './components/shared/Toast';

function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <Toast />
    </AuthProvider>
  );
}

export default App;
