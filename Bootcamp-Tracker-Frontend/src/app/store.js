import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import { authApi } from '../features/auth/authServiceApi';
import { schoolApi } from '../features/api/schoolApi';

// Import injected endpoints so they register into authApi
import '../features/user/userApi';
import '../features/notifications/notificationApi';
import '../features/announcement/announcementApi';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        [authApi.reducerPath]: authApi.reducer,
        [schoolApi.reducerPath]: schoolApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(
            authApi.middleware,
            schoolApi.middleware
        ),
});
