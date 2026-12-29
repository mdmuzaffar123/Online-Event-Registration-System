import { useForm } from "react-hook-form";
import { Link, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import AuthShell from "./AuthShell.jsx";
import { Input } from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const from = location.state?.from?.pathname || "/dashboard";

  async function onSubmit(values) {
    try {
      const user = await login(values);
      toast.success("Welcome back!");
      navigate(user?.role === "admin" ? "/admin" : from, { replace: true });
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to manage your events and registrations."
      footer={<>Don't have an account? <Link to="/register" className="font-semibold text-brand-600 hover:underline">Register</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email"
          type="email"
          placeholder="you@college.edu"
          error={errors.email?.message}
          {...register("email", { required: "Email is required" })}
        />
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register("password", { required: "Password is required" })}
        />
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <input type="checkbox" className="rounded border-slate-300" {...register("remember")} /> Remember me
          </label>
          <Link to="/forgot-password" className="font-medium text-brand-600 hover:underline">Forgot password?</Link>
        </div>
        <Button type="submit" loading={isSubmitting} className="w-full">Log In</Button>
      </form>
    </AuthShell>
  );
}
