import { Visibility, VisibilityOff } from '@mui/icons-material';
import {
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { FormEvent, useState } from 'react';
import toast from 'react-hot-toast';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi';
import { ApiRequestError } from '../api/makeRequest';
import { AuthLayout } from '../components/AuthLayout';
import { useAuthStore } from '../store/authStore';
import {
  LoginFormErrors,
  loginSchema,
  validateWithZod,
} from '../validations';

export const LoginPage = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateWithZod(loginSchema, { email, password });
    setErrors(validation.errors);
    if (!validation.success) return;

    setIsSubmitting(true);
    try {
      const response = await authApi.login(validation.data);

      if (response.data) {
        setAuth(response.data.user, response.data.accessToken);
        toast.success('Welcome back!');
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      const message =
        error instanceof ApiRequestError
          ? error.message
          : 'Failed to sign in. Please try again.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in to track and manage support tickets"
    >
      <form onSubmit={handleSubmit} noValidate>
        <Stack spacing={2.5}>
          <TextField
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            error={Boolean(errors.email)}
            helperText={errors.email}
            autoComplete="email"
            autoFocus
          />

          <TextField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password)
                setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            error={Boolean(errors.password)}
            helperText={errors.password}
            autoComplete="current-password"
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={isSubmitting}
            fullWidth
          >
            {isSubmitting ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              'Sign In'
            )}
          </Button>

          <Typography variant="body2" textAlign="center" color="text.secondary">
            Don&apos;t have an account?{' '}
            <Link
              component={RouterLink}
              to="/signup"
              underline="hover"
              fontWeight={600}
            >
              Sign Up
            </Link>
          </Typography>
        </Stack>
      </form>
    </AuthLayout>
  );
};
