import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import InputField from "../components/InputField";
import Button from "../components/Button";
import useAuth from "../hooks/useAuth";
import useUI from "../hooks/useUI";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { addToast } = useUI();

  const [formValues, setFormValues] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const formValid = useMemo(() => {
    return formValues.email.trim() && formValues.password.trim().length >= 6;
  }, [formValues.email, formValues.password]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!formValues.email || !formValues.email.includes("@")) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!formValues.password || formValues.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const result = await login(formValues);

    if (!result.success) {
      setSubmitting(false);
      addToast(result.message, "error");
      return;
    }

    addToast("Welcome back! You are signed in.", "success");
    setTimeout(() => {
      setSubmitting(false);
      navigate("/dashboard");
    }, 500);
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-slate-50 py-16 dark:bg-slate-950">
      <div className="container-app grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-primary-700 shadow-sm dark:bg-slate-900 dark:text-primary-200">
            Secure access
          </span>
          <h1 className="text-4xl font-semibold text-slate-900 dark:text-white">
            Welcome back to VoteSphere
          </h1>
          <p className="text-slate-600 dark:text-slate-300">
            Sign in to vote in active elections, review your participation, and
            manage your dashboard.
          </p>

          <div className="card space-y-4 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase text-slate-400">
                  Need an account?
                </p>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Create your profile in seconds
                </p>
              </div>
              <Link
                to="/signup"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                Sign up
              </Link>
            </div>
          </div>
        </div>

        <div className="card p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
              Sign in
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Use your email and password to continue.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <InputField
              label="Email address"
              name="email"
              type="email"
              value={formValues.email}
              onChange={handleChange}
              placeholder="you@example.com"
              error={errors.email}
              required
            />

            <InputField
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={formValues.password}
              onChange={handleChange}
              placeholder="Enter your password"
              error={errors.password}
              required
              rightElement={
                <button
                  type="button"
                  className="text-xs font-semibold text-slate-500 hover:text-primary-600 dark:text-slate-300"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              }
            />

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                Remember me
              </label>
              <button
                type="button"
                className="font-semibold text-primary-600 hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              isLoading={submitting}
              disabled={!formValid}
            >
              Sign in
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            By signing in, you agree to VoteSphere’s privacy policy and terms.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
