import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Save, ArrowLeft } from "lucide-react";
import { PageHeader } from "../../components/ui/StatCard.jsx";
import { Card, Spinner } from "../../components/ui/Misc.jsx";
import { Input, Textarea, Select } from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import { eventService } from "../../services/index.js";
import { EVENT_CATEGORIES, EVENT_TYPES } from "../../utils/constants.js";

// Format an ISO date for <input type="datetime-local">
function toLocalInput(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

export default function EventForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);
  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { eventType: "Offline", status: "draft", capacity: 100, price: 0 },
  });

  const eventType = watch("eventType");

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      try {
        const ev = await eventService.get(id);
        reset({
          ...ev,
          startDate: toLocalInput(ev.startDate),
          endDate: toLocalInput(ev.endDate),
          registrationStart: toLocalInput(ev.registrationStart),
          registrationDeadline: toLocalInput(ev.registrationDeadline),
        });
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function onSubmit(values) {
    const payload = {
      ...values,
      capacity: Number(values.capacity),
      price: Number(values.price),
    };
    try {
      if (isEdit) {
        await eventService.update(id, payload);
        toast.success("Event updated.");
      } else {
        await eventService.create(payload);
        toast.success("Event created.");
      }
      navigate("/admin/events");
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (loading) return <Spinner className="min-h-[60vh]" />;

  return (
    <div className="max-w-3xl">
      <button onClick={() => navigate("/admin/events")} className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600">
        <ArrowLeft className="h-4 w-4" /> Back to events
      </button>
      <PageHeader title={isEdit ? "Edit Event" : "Add New Event"} subtitle="Fill in the event details below." />

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="space-y-4 p-6">
          <Input label="Title *" placeholder="e.g. National Level Hackathon" error={errors.title?.message}
            {...register("title", { required: "Title is required" })} />
          <Textarea label="Description" rows={4} placeholder="Describe the event..." {...register("description")} />

          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Category *" error={errors.category?.message} {...register("category", { required: "Category is required" })}>
              <option value="">Select category</option>
              {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Select label="Event type *" {...register("eventType", { required: true })}>
              {EVENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </div>

          <Input label="Organizer" placeholder="Organizing body / department" {...register("organizer")} />

          {eventType !== "Online" && (
            <Input label="Venue / Location" placeholder="Auditorium, Block A..." {...register("location")} />
          )}
          {eventType !== "Offline" && (
            <Input label="Online meeting link" placeholder="https://meet..." {...register("onlineMeetingLink")} />
          )}

          <Input label="Event banner URL" placeholder="https://...image.jpg" {...register("banner")} />
        </Card>

        <Card className="mt-6 space-y-4 p-6">
          <h3 className="font-semibold text-slate-800 dark:text-white">Schedule & Capacity</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Start date & time *" type="datetime-local" error={errors.startDate?.message}
              {...register("startDate", { required: "Start date is required" })} />
            <Input label="End date & time" type="datetime-local" {...register("endDate")} />
            <Input label="Registration start" type="datetime-local" {...register("registrationStart")} />
            <Input label="Registration deadline" type="datetime-local" {...register("registrationDeadline")} />
            <Input label="Capacity *" type="number" min={1} error={errors.capacity?.message}
              {...register("capacity", { required: "Capacity is required", min: { value: 1, message: "Min 1" } })} />
            <Input label="Price (₹)" type="number" min={0} {...register("price")} />
          </div>
          <Textarea label="Rules & Requirements" rows={3} placeholder="Any rules, eligibility, or requirements..." {...register("requirements")} />
          <Select label="Status" {...register("status")}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </Select>
        </Card>

        <div className="mt-6 flex gap-3">
          <Button type="submit" loading={isSubmitting}><Save className="h-4 w-4" /> {isEdit ? "Update Event" : "Create Event"}</Button>
          <Button type="button" variant="outline" onClick={() => navigate("/admin/events")}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
