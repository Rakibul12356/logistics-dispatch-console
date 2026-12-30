import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { useAppDispatch } from '@/app/hooks';
import { auth } from '@/config/firebase';
import { setAuthUser } from '@/features/auth/slice/authSlice';
import { resolveRoleFromEmail } from '@/features/auth/utils/roleMapper';
import { ToastProvider } from '@/components/common/ToastProvider';
import { AppRouter } from '@/routes/AppRouter';

export default function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        dispatch(setAuthUser(null));
        return;
      }

      const role = resolveRoleFromEmail(firebaseUser.email);
      dispatch(
        setAuthUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email ?? '',
          role,
          displayName:
            firebaseUser.displayName ??
            (role === 'admin' ? 'Dispatch Manager' : 'Delivery Driver'),
        }),
      );
    });

    return () => unsubscribe();
  }, [dispatch]);

  return (
    <ToastProvider>
      <AppRouter />
    </ToastProvider>
  );
}
