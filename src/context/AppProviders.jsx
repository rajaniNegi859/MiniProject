import { AuthProvider } from './AuthContext';
import { ElectionProvider } from './ElectionContext';
import { UIProvider } from './UIContext';

const AppProviders = ({ children }) => {
  return (
    <UIProvider>
      <AuthProvider>
        <ElectionProvider>{children}</ElectionProvider>
      </AuthProvider>
    </UIProvider>
  );
};

export default AppProviders;
