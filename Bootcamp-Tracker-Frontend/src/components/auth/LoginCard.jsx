import React, { useState } from 'react';
import { Mail, Lock } from 'lucide-react';
import AuthInput from './AuthInput';
import { useLoginMutation } from '../../features/auth/authServiceApi';
import { useNavigate } from 'react-router-dom';
import Button from '../common/Button';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../../features/auth/authSlice';
import { toast } from 'react-hot-toast';

const LoginCard = () => {
    const [email, setEmail]       = useState('');
    const [password, setPassword] = useState('');
    const [login, { isLoading }]  = useLoginMutation();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await login({ email, password }).unwrap();
            const user = response.data;
            if (response.token) {
                localStorage.setItem('authToken', response.token);
            }
            dispatch(loginSuccess(user));
            toast.success(`Welcome, ${user.name || user.role}!`);
            if (user.role === 'admin')        navigate('/');
            else if (user.role === 'teacher') navigate('/teacher');
            else if (user.role === 'student') navigate('/student');
            else navigate('/');
        } catch (err) {
            toast.error(err?.data?.message || 'Login failed. Check your credentials.');
        }
    };

    return (
        <div className="w-full max-w-sm sm:max-w-md p-6 sm:p-8 md:p-10 bg-white/85 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/60 mx-auto">

            <h1 className="text-xl font-bold text-slate-800 mb-6 text-center">Sign in to your account</h1>

            <form onSubmit={handleLogin} className="space-y-1">
                <AuthInput
                    label="Email Address"
                    icon={Mail}
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <AuthInput
                    label="Password"
                    icon={Lock}
                    type="password"
                    placeholder="Enter your password"
                    hasViewIcon={true}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <div className="text-right pb-2 px-1">
                    <button
                        type="button"
                        onClick={() => navigate('/forgot-password')}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                        Forgot password?
                    </button>
                </div>

                <Button
                    type="submit"
                    variant="solid"
                    isLoading={isLoading}
                    className="w-full py-3.5"
                >
                    Log In
                </Button>
            </form>
        </div>
    );
};

export default LoginCard;
