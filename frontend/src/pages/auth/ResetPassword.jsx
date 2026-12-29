import { useForm } from "react-hook-form";
import { Link, useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthShell from "./AuthShell.jsx";
import { Input } from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import { authService } from "../../services/authService.js";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const password = watch("password");

  async function onSubmit({ password }) {
    try {
      await authService.resetPassword({ token, password });
      toast.success("Password reset! You can now log in.");
      navigate("/login");
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <AuthShell
      title="Reset password"
      subtitle="Choose a new password for your account."
      footer={<Link to="/login" className="font-semibold text-brand-600 hover:underline">Back to login</Link>}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="New password" type="password" placeholder="••••••••" error={errors.password?.message}
          {...register("password", { required: "Password is required", minLength: { value: 6, message: "At least 6 characters" } })} />
        <Input label="Confirm password" type="password" placeholder="••••••••" error={errors.confirmPassword?.message}
          {...register("confirmPassword", { required: "Please confirm", validate: (v) => v === password || "Passwords do not match" })} />
        <Button type="submit" loading={isSubmitting} className="w-full">Reset Password</Button>
      </form>
    </AuthShell>
  );
}
