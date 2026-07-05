import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FiCamera, FiCheckCircle } from "react-icons/fi";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(user.avatar?.url || "");
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({ defaultValues: { name: user.name, bio: user.bio } });

  useEffect(
    () => () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const chooseAvatar = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Choose an image smaller than 5 MB");
      return;
    }
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const submit = async (values) => {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("bio", values.bio || "");
    if (avatar) formData.append("avatar", avatar);
    try {
      await updateProfile(formData);
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="container-page py-12">
      <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[300px_1fr]">
        <aside className="h-fit rounded-[28px] bg-ink p-7 text-white">
          <div className="relative mx-auto h-36 w-36">
            {preview ? (
              <img src={preview} alt="" className="h-full w-full rounded-full object-cover" />
            ) : (
              <span className="grid h-full w-full place-items-center rounded-full bg-white/10 font-display text-5xl font-extrabold">
                {user.name[0]}
              </span>
            )}
            <label className="absolute bottom-1 right-1 grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-coral shadow-lg">
              <FiCamera />
              <input type="file" accept="image/*" onChange={chooseAvatar} className="hidden" />
            </label>
          </div>
          <h2 className="mt-6 text-center font-display text-2xl font-bold">{user.name}</h2>
          <p className="mt-1 text-center text-sm text-white/50">{user.email}</p>
          <p className="mt-6 flex items-center justify-center gap-2 border-t border-white/10 pt-5 text-sm text-white/60">
            <FiCheckCircle className="text-coral" /> Identity protected
          </p>
        </aside>

        <section>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-coral">Your account</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-[-0.045em]">
            Personal details
          </h1>
          <p className="mt-3 text-ink/55">Keep your host and guest profile feeling like you.</p>
          <form onSubmit={handleSubmit(submit)} className="mt-9 space-y-6">
            <label className="block">
              <span className="label">Full name</span>
              <input className="field" {...register("name", { required: true })} />
            </label>
            <label className="block">
              <span className="label">About you</span>
              <textarea
                rows="6"
                maxLength="240"
                className="field resize-none"
                placeholder="A few words about yourself…"
                {...register("bio")}
              />
            </label>
            <label className="block">
              <span className="label">Email</span>
              <input value={user.email} disabled className="field bg-cream text-ink/45" />
              <span className="mt-2 block text-xs text-ink/40">Email changes require verification and are currently disabled.</span>
            </label>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? "Saving…" : "Save changes"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

