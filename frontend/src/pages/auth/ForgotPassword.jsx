import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { MailCheck } from "lucide-react";
import AuthShell from "./AuthShell.jsx";
import { Input } from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import { authService } from "../../services/authService.js";

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const [sent, setSent] = useState(false);

  async function onSubmit({ email }) {
    try {
      await authService.forgotPassword(email);
      setSent(true);
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <AuthShell
      title="Forgot password?"
      subtitle="Enter your email and we'll send you a reset link."
      footer={<Link to="/login" className="font-semibold text-brand-600 hover:underline">Back to login</Link>}
    >
      {sent ? (
        <div className="rounded-xl border border-green-200 dark:border-green-900/50 bg-green-50 dark:bg-green-900/20 p-6 text-center">
          <MailCheck className="mx-auto h-10 w-10 text-green-600" />
          <h3 className="mt-3 font-semibold text-slate-800 dark:text-white">Check your inbox</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            If an account exists for that email, a password reset link is on its way.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Email" type="email" placeholder="you@college.edu" error={errors.email?.message}
            {...register("email", { required: "Email is required" })} />
          <Button type="submit" loading={isSubmitting} className="w-full">Send Reset Link</Button>
        </form>
      )}
    </AuthShell>
  );
}
