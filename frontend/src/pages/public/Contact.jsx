import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { Input, Textarea } from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import { contactService } from "../../services/index.js";

export default function Contact() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  async function onSubmit(values) {
    try {
      await contactService.send(values);
      toast.success("Message sent! We'll get back to you soon.");
      reset();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Get in Touch</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Have a question or feedback? We'd love to hear from you.</p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        {/* Info */}
        <div className="space-y-6">
          {[
            { icon: Mail, label: "Email", value: "support@eventhub.dev" },
            { icon: Phone, label: "Phone", value: "+91 98765 43210" },
            { icon: MapPin, label: "Address", value: "College Campus, India" },
          ].map((c) => (
            <div key={c.label} className="flex items-start gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
                <c.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm text-slate-400">{c.label}</p>
                <p className="font-medium text-slate-700 dark:text-slate-200">{c.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Name"
              placeholder="Your name"
              error={errors.name?.message}
              {...register("name", { required: "Name is required" })}
            />
            <Input
              label="Email"
              type="email"
              placeholder="you@email.com"
              error={errors.email?.message}
              {...register("email", {
                required: "Email is required",
                pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email" },
              })}
            />
          </div>
          <div className="mt-4">
            <Input
              label="Subject"
              placeholder="How can we help?"
              error={errors.subject?.message}
              {...register("subject", { required: "Subject is required" })}
            />
          </div>
          <div className="mt-4">
            <Textarea
              label="Message"
              rows={5}
              placeholder="Write your message..."
              error={errors.message?.message}
              {...register("message", { required: "Message is required", minLength: { value: 10, message: "At least 10 characters" } })}
            />
          </div>
          <Button type="submit" loading={isSubmitting} className="mt-5 w-full sm:w-auto">
            <Send className="h-4 w-4" /> Send Message
          </Button>
        </form>
      </div>
    </div>
  );
}
