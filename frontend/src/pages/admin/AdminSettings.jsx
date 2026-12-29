import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Settings as SettingsIcon, Moon, Sun } from "lucide-react";
import { PageHeader } from "../../components/ui/StatCard.jsx";
import { Card } from "../../components/ui/Misc.jsx";
import { Input } from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { userService } from "../../services/index.js";

export default function AdminSettings() {
  const { user, setUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({ defaultValues: user || {} });

  async function save(values) {
    try {
      const updated = await userService.updateProfile(values);
      setUser((u) => ({ ...u, ...updated }));
      toast.success("Settings saved.");
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" subtitle="Manage your admin account and preferences." />

      <Card className="p-6">
        <h2 className="mb-4 flex items-center gap-2 font-semibold text-slate-800 dark:text-white">
          <SettingsIcon className="h-4 w-4" /> Admin Profile
        </h2>
        <form onSubmit={handleSubmit(save)} className="grid gap-4 sm:grid-cols-2">
          <Input label="Name" {...register("name")} />
          <Input label="Email" type="email" disabled {...register("email")} />
          <Input label="Phone" {...register("phone")} />
          <div className="sm:col-span-2">
            <Button type="submit" loading={isSubmitting}>Save</Button>
          </div>
        </form>
      </Card>

      <Card className="mt-6 flex items-center justify-between p-6">
        <div>
          <h2 className="font-semibold text-slate-800 dark:text-white">Appearance</h2>
          <p className="text-sm text-slate-400">Toggle between light and dark mode.</p>
        </div>
        <Button variant="outline" onClick={toggleTheme}>
          {theme === "dark" ? <><Sun className="h-4 w-4" /> Light</> : <><Moon className="h-4 w-4" /> Dark</>}
        </Button>
      </Card>
    </div>
  );
}
