import { useDispatch, useSelector } from 'react-redux';
import { useGetProfileQuery } from '../../features/auth/authServiceApi';
import { loginSuccess, logout } from '../../features/auth/authSlice';
import { selectCurrentUser } from '../../features/auth/authSelectors';
import ForcePasswordModal from './ForcePasswordModal';
import { useEffect } from 'react';
import LoadingScreen from '../common/LoadingScreen';

const AuthWrapper = ({ children }) => {
    const dispatch  = useDispatch();
    const userFromState = useSelector(selectCurrentUser);

    const { data: profileResponse, isLoading, isError } = useGetProfileQuery(undefined, {
        refetchOnMountOrArgChange: true,
    });

    useEffect(() => {
        if (profileResponse?.success && profileResponse?.data) {
            dispatch(loginSuccess(profileResponse.data));
            // Persist token if returned
            if (profileResponse.token) {
                localStorage.setItem('authToken', profileResponse.token);
            }
        } else if (isError && !userFromState) {
            dispatch(logout());
        }
    }, [profileResponse, isError, userFromState, dispatch]);

    const user = userFromState || profileResponse?.data;
    const isFirstLogin = user?.isFirstLogin;
    const isReady = !!userFromState || (!isLoading && (isError || !profileResponse?.data));

    if (!isReady) return <LoadingScreen />;

    return (
        <>
            {user && isFirstLogin && <ForcePasswordModal />}
            {children}
        </>
    );
};

export default AuthWrapper;
