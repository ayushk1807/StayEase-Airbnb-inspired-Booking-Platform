import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiImage, FiPlus, FiX } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";

const fields = [
  ["price", "Price per night", "number", "4500"],
  ["guests", "Maximum guests", "number", "4"],
  ["bedrooms", "Bedrooms", "number", "2"],
  ["bathrooms", "Bathrooms", "number", "2"],
];

export default function ListingFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(editing);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    if (!editing) return;
    api
      .get(`/listings/${id}`)
      .then(({ data }) => {
        const listing = data.listing;
        reset({
          ...listing,
          amenities: listing.amenities?.join(", "),
        });
        setExistingImages(listing.images || []);
      })
      .catch((error) => {
        toast.error(error.message);
        navigate("/host");
      })
      .finally(() => setLoading(false));
  }, [editing, id, navigate, reset]);

  useEffect(
    () => () => previews.forEach((preview) => URL.revokeObjectURL(preview)),
    [previews],
  );

  const selectFiles = (event) => {
    const chosen = Array.from(event.target.files || []);
    if (chosen.some((file) => file.size > 5 * 1024 * 1024)) {
      toast.error("Each image must be smaller than 5 MB");
      return;
    }
    setFiles((current) => [...current, ...chosen].slice(0, 8));
    setPreviews((current) => [
      ...current,
      ...chosen.map((file) => URL.createObjectURL(file)),
    ].slice(0, 8));
  };

  const removeNewImage = (index) => {
    URL.revokeObjectURL(previews[index]);
    setFiles((items) => items.filter((_, itemIndex) => itemIndex !== index));
    setPreviews((items) => items.filter((_, itemIndex) => itemIndex !== index));
  };

  const submit = async (values) => {
    if (!editing && !files.length && !existingImages.length) {
      toast.error("Add at least one property image");
      return;
    }
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => formData.append(key, value));
    formData.set("images", JSON.stringify(existingImages));
    files.forEach((file) => formData.append("images", file));

    try {
      if (editing) {
        await api.patch(`/listings/${id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await api.post("/listings", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      toast.success(editing ? "Property updated" : "Your property is live");
      navigate("/host");
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (loading) {
    return <div className="container-page py-12"><div className="image-shimmer h-[600px] rounded-3xl" /></div>;
  }

  return (
    <div className="container-page py-10">
      <button type="button" onClick={() => navigate(-1)} className="mb-7 flex items-center gap-2 text-sm font-bold text-ink/55 hover:text-ink">
        <FiArrowLeft /> Back
      </button>
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-coral">Hosting</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-[-0.045em] md:text-5xl">
          {editing ? "Edit your property" : "Share your place"}
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-ink/55">
          Specific, honest details help guests choose with confidence—and make for better stays.
        </p>

        <form onSubmit={handleSubmit(submit)} className="mt-10 space-y-10">
          <FormSection number="01" title="The essentials">
            <label className="sm:col-span-2">
              <span className="label">Property title</span>
              <input
                className="field"
                placeholder="A short, memorable title"
                {...register("title", { required: "A title is required" })}
              />
              {errors.title && <ErrorText>{errors.title.message}</ErrorText>}
            </label>
            <label className="sm:col-span-2">
              <span className="label">Description</span>
              <textarea
                rows="6"
                className="field resize-none"
                placeholder="What makes staying here special?"
                {...register("description", { required: "A description is required" })}
              />
              {errors.description && <ErrorText>{errors.description.message}</ErrorText>}
            </label>
          </FormSection>

          <FormSection number="02" title="Where guests will stay">
            <label>
              <span className="label">City</span>
              <input className="field" placeholder="Goa" {...register("city", { required: true })} />
            </label>
            <label>
              <span className="label">Country</span>
              <input className="field" placeholder="India" {...register("country", { required: true })} />
            </label>
            <label className="sm:col-span-2">
              <span className="label">Address</span>
              <input className="field" placeholder="Full property address" {...register("address", { required: true })} />
            </label>
          </FormSection>

          <FormSection number="03" title="Capacity and pricing">
            {fields.map(([name, label, type, placeholder]) => (
              <label key={name}>
                <span className="label">{label}</span>
                <input
                  type={type}
                  min="1"
                  step={name === "price" ? "100" : "1"}
                  className="field"
                  placeholder={placeholder}
                  {...register(name, { required: true, valueAsNumber: true, min: 1 })}
                />
              </label>
            ))}
          </FormSection>

          <FormSection number="04" title="Comforts and character">
            <label className="sm:col-span-2">
              <span className="label">Amenities</span>
              <input
                className="field"
                placeholder="Wi-Fi, Pool, Kitchen, Mountain view"
                {...register("amenities")}
              />
              <span className="mt-2 block text-xs text-ink/40">Separate amenities with commas.</span>
            </label>
          </FormSection>

          <section className="border-t border-ink/10 pt-8">
            <div className="mb-6 flex items-baseline gap-4">
              <span className="text-xs font-bold tracking-[0.2em] text-coral">05</span>
              <h2 className="font-display text-2xl font-bold">Show the place at its best</h2>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {existingImages.map((image, index) => (
                <ImagePreview
                  key={image.url}
                  src={image.url}
                  onRemove={() => setExistingImages((items) => items.filter((_, itemIndex) => itemIndex !== index))}
                />
              ))}
              {previews.map((preview, index) => (
                <ImagePreview key={preview} src={preview} onRemove={() => removeNewImage(index)} />
              ))}
              {existingImages.length + previews.length < 8 && (
                <label className="grid aspect-square cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-ink/20 bg-cream text-center transition hover:border-coral">
                  <span>
                    <FiImage className="mx-auto text-2xl text-coral" />
                    <span className="mt-2 block text-sm font-bold">Add photos</span>
                    <span className="mt-1 block text-xs text-ink/40">Up to 8</span>
                  </span>
                  <input type="file" multiple accept="image/*" onChange={selectFiles} className="hidden" />
                </label>
              )}
            </div>
          </section>

          <div className="flex justify-end border-t border-ink/10 pt-7">
            <button type="submit" disabled={isSubmitting} className="btn-primary !px-8">
              {isSubmitting ? "Saving…" : editing ? "Save changes" : "Publish property"}
              {!isSubmitting && <FiPlus />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormSection({ number, title, children }) {
  return (
    <section className="border-t border-ink/10 pt-8">
      <div className="mb-6 flex items-baseline gap-4">
        <span className="text-xs font-bold tracking-[0.2em] text-coral">{number}</span>
        <h2 className="font-display text-2xl font-bold">{title}</h2>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function ImagePreview({ src, onRemove }) {
  return (
    <div className="group relative aspect-square overflow-hidden rounded-2xl bg-sage">
      <img src={src} alt="" className="h-full w-full object-cover" />
      <button type="button" onClick={onRemove} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white text-ink shadow">
        <FiX />
      </button>
    </div>
  );
}

function ErrorText({ children }) {
  return <span className="mt-1.5 block text-sm text-coral">{children}</span>;
}

