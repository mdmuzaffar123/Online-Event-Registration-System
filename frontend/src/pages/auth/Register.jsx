import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthShell from "./AuthShell.jsx";
import { Input } from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const password = watch("password");

  async function onSubmit(values) {
    // eslint-disable-next-line no-unused-vars
    const { confirmPassword, terms, ...payload } = values;
    try {
      await registerUser(payload);
      toast.success("Account created! Please log in.");
      navigate("/login");
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join EventHub to register for events and get digital tickets."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Log in</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Full name" placeholder="Your name" error={errors.name?.message}
          {...register("name", { required: "Name is required" })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Email" type="email" placeholder="you@college.edu" error={errors.email?.message}
            {...register("email", { required: "Email is required", pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email" } })} />
          <Input label="Phone" placeholder="98765 43210" error={errors.phone?.message}
            {...register("phone", { required: "Phone is required", minLength: { value: 10, message: "Enter a valid phone" } })} />
        </div>
        <Input label="College / Organization" placeholder="Your college" error={errors.college?.message}
          {...register("college", { required: "College is required" })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Password" type="password" placeholder="••••••••" error={errors.password?.message}
            {...register("password", { required: "Password is required", minLength: { value: 6, message: "At least 6 characters" } })} />
          <Input label="Confirm password" type="password" placeholder="••••••••" error={errors.confirmPassword?.message}
            {...register("confirmPassword", { required: "Please confirm", validate: (v) => v === password || "Passwords do not match" })} />
        </div>
        <label className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
          <input type="checkbox" className="mt-0.5 rounded border-slate-300"
            {...register("terms", { required: "You must accept the terms" })} />
          <span>I agree to the <a href="#" className="text-brand-600 hover:underline">Terms & Conditions</a></span>
        </label>
        {errors.terms && <p className="text-xs text-red-500">{errors.terms.message}</p>}
        <Button type="submit" loading={isSubmitting} className="w-full">Create Account</Button>
      </form>
    </AuthShell>
  );
}
