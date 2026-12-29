import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Tags } from "lucide-react";
import { PageHeader } from "../../components/ui/StatCard.jsx";
import { Card, Spinner, Badge, EmptyState, ErrorState } from "../../components/ui/Misc.jsx";
import { Input, Textarea } from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { categoryService } from "../../services/index.js";

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {..} = edit
  const [delTarget, setDelTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  async function load() {
    setLoading(true);
    setError("");
    try {
      setCategories(await categoryService.list());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function openForm(cat) {
    setEditing(cat || {});
    reset(cat || { name: "", description: "", status: "active" });
  }

  async function onSubmit(values) {
    setBusy(true);
    try {
      if (editing && (editing._id || editing.id)) {
        await categoryService.update(editing._id || editing.id, values);
        toast.success("Category updated.");
      } else {
        await categoryService.create(values);
        toast.success("Category created.");
      }
      setEditing(null);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    setBusy(true);
    try {
      await categoryService.remove(delTarget._id || delTarget.id);
      toast.success("Category deleted.");
      setDelTarget(null);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Event Categories"
        subtitle="Organize events into categories."
        action={<Button onClick={() => openForm(null)}><Plus className="h-4 w-4" /> Add Category</Button>}
      />

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <Spinner />
      ) : categories.length === 0 ? (
        <EmptyState icon={Tags} title="No categories yet" message="Create categories to classify events."
          action={<Button onClick={() => openForm(null)}><Plus className="h-4 w-4" /> Add Category</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Card key={c._id || c.id} className="p-5">
              <div className="flex items-start justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
                  <Tags className="h-5 w-5" />
                </span>
                <Badge tone={c.status === "inactive" ? "gray" : "green"}>{c.status || "active"}</Badge>
              </div>
              <h3 className="mt-3 font-semibold text-slate-800 dark:text-white">{c.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{c.description || "No description"}</p>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openForm(c)}><Pencil className="h-4 w-4" /> Edit</Button>
                <Button size="sm" variant="ghost" className="!text-red-600" onClick={() => setDelTarget(c)}><Trash2 className="h-4 w-4" /> Delete</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing && (editing._id || editing.id) ? "Edit Category" : "Add Category"}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={handleSubmit(onSubmit)} loading={busy}>Save</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Name *" error={errors.name?.message} {...register("name", { required: "Name is required" })} />
          <Textarea label="Description" rows={3} {...register("description")} />
        </form>
      </Modal>

      <Modal
        open={!!delTarget}
        onClose={() => setDelTarget(null)}
        title="Delete category?"
        footer={
          <>
            <Button variant="outline" onClick={() => setDelTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmDelete} loading={busy}>Delete</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">Delete <strong>{delTarget?.name}</strong>?</p>
      </Modal>
    </div>
  );
}
