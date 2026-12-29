import { useEffect } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { User, Lock } from "lucide-react";
import { PageHeader } from "../../components/ui/StatCard.jsx";
import { Card } from "../../components/ui/Misc.jsx";
import { Input, Select } from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import { userService } from "../../services/index.js";
import { useAuth } from "../../context/AuthContext.jsx";

export default function ProfileSettings() {
  const { user, setUser } = useAuth();

  const profileForm = useForm({ defaultValues: user || {} });
  const passwordForm = useForm();

  useEffect(() => {
    if (user) profileForm.reset(user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function saveProfile(values) {
    try {
      const updated = await userService.updateProfile(values);
      setUser((u) => ({ ...u, ...updated }));
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function changePassword(values) {
    if (values.newPassword !== values.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    try {
      await userService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success("Password changed.");
      passwordForm.reset();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title="Profile Settings" subtitle="Manage your personal information and password." />

      <Card className="p-6">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-accent-600 text-xl font-bold text-white">
            {(user?.name || "U").charAt(0).toUpperCase()}
          </span>
          <div>
            <h2 className="flex items-center gap-2 font-semibold text-slate-800 dark:text-white"><User className="h-4 w-4" /> Personal Information</h2>
            <p className="text-sm text-slate-400">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={profileForm.handleSubmit(saveProfile)} className="grid gap-4 sm:grid-cols-2">
          <Input label="Full name" {...profileForm.register("name", { required: true })} />
          <Input label="Email" type="email" disabled {...profileForm.register("email")} />
          <Input label="Phone" {...profileForm.register("phone")} />
          <Input label="College" {...profileForm.register("college")} />
          <Input label="Department" {...profileForm.register("department")} />
          <Select label="Year of study" {...profileForm.register("year")}>
            <option value="">Select year</option>
            {["1st", "2nd", "3rd", "4th", "Postgraduate"].map((y) => <option key={y} value={y}>{y}</option>)}
          </Select>
          <div className="sm:col-span-2">
            <Button type="submit" loading={profileForm.formState.isSubmitting}>Save Changes</Button>
          </div>
        </form>
      </Card>

      <Card className="mt-6 p-6">
        <h2 className="mb-5 flex items-center gap-2 font-semibold text-slate-800 dark:text-white"><Lock className="h-4 w-4" /> Change Password</h2>
        <form onSubmit={passwordForm.handleSubmit(changePassword)} className="grid gap-4 sm:grid-cols-2">
          <Input label="Current password" type="password" className="sm:col-span-2"
            {...passwordForm.register("currentPassword", { required: true })} />
          <Input label="New password" type="password" {...passwordForm.register("newPassword", { required: true, minLength: 6 })} />
          <Input label="Confirm new password" type="password" {...passwordForm.register("confirmPassword", { required: true })} />
          <div className="sm:col-span-2">
            <Button type="submit" variant="secondary" loading={passwordForm.formState.isSubmitting}>Update Password</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
