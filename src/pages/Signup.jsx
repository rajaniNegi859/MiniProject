import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import InputField from "../components/InputField";
import Button from "../components/Button";
import useAuth from "../hooks/useAuth";
import useUI from "../hooks/useUI";

const Signup = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const { addToast } = useUI();

  const [formValues, setFormValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const formValid = useMemo(() => {
    return (
      formValues.name.trim().length >= 2 &&
      formValues.email.trim().includes("@") &&
      formValues.password.trim().length >= 6 &&
      formValues.password === formValues.confirmPassword
    );
  }, [formValues]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!formValues.name || formValues.name.trim().length < 2) {
      nextErrors.name = "Please enter your full name.";
    }
    if (!formValues.email || !formValues.email.includes("@")) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!formValues.password || formValues.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }
    if (formValues.password !== formValues.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const result = await signup({
      name: formValues.name,
      email: formValues.email,
      password: formValues.password,
    });

    if (!result.success) {
      setSubmitting(false);
      addToast(result.message, "error");
      return;
    }

    addToast("Account created! Welcome to VoteSphere.", "success");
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
            Create your account
          </span>
          <h1 className="text-4xl font-semibold text-slate-900 dark:text-white">
            Join VoteSphere today
          </h1>
          <p className="text-slate-600 dark:text-slate-300">
            Sign up to participate in elections, track your votes, and access
            secure governance tools.
          </p>

          <div className="card space-y-4 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase text-slate-400">
                  Already registered?
                </p>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Sign in to continue voting
                </p>
              </div>
              <Link
                to="/login"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                Login
              </Link>
            </div>
          </div>
        </div>

        <div className="card p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
              Create account
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Start voting and stay informed on election outcomes.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <InputField
              label="Full name"
              name="name"
              value={formValues.name}
              onChange={handleChange}
              placeholder="Your name"
              error={errors.name}
              required
            />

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
              placeholder="Create a password"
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

            <InputField
              label="Confirm password"
              name="confirmPassword"
              type={showConfirm ? "text" : "password"}
              value={formValues.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
              error={errors.confirmPassword}
              required
              rightElement={
                <button
                  type="button"
                  className="text-xs font-semibold text-slate-500 hover:text-primary-600 dark:text-slate-300"
                  onClick={() => setShowConfirm((prev) => !prev)}
                >
                  {showConfirm ? "Hide" : "Show"}
                </button>
              }
            />

            <label className="inline-flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                required
              />
              I agree to the Terms of Service and Privacy Policy.
            </label>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              isLoading={submitting}
              disabled={!formValid}
            >
              Create account
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            By creating an account, you’ll receive important election updates.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
