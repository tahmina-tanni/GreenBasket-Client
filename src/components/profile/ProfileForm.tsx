"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageIcon, MapPin, Phone, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { ApiError, getErrorMessage } from "@/lib/api/client";
import { profileSchema, type ProfileValues } from "@/lib/validation/auth";
import { useAuth } from "@/providers/AuthProvider";
import { userService } from "@/services/user.service";
import { ROLE_LABELS, type User } from "@/types/user";

const FIELDS = ["name", "photoURL", "phone", "address"] as const;

const toFormValues = (user: User): ProfileValues => ({
  name: user.name,
  photoURL: user.photoURL ?? "",
  phone: user.phone ?? "",
  address: user.address ?? "",
});

export function ProfileForm({ user }: { user: User }) {
  const { setUser } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors, isSubmitting, dirtyFields, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: toFormValues(user),
  });

  const onSubmit = async (values: ProfileValues) => {
    // Send only what changed; an emptied optional field is cleared on the server.
    const changes = Object.fromEntries(
      FIELDS.filter((field) => dirtyFields[field]).map((field) => [field, values[field]]),
    ) as Partial<ProfileValues>;

    try {
      const { data } = await userService.updateProfile(changes);
      // The parent re-keys this form on `updatedAt`, so it remounts with the saved values.
      setUser(data.user);
      toast.success("Profile updated.");
    } catch (error) {
      if (error instanceof ApiError) {
        error.details.forEach((detail) => {
          const field = FIELDS.find((name) => name === detail.path);
          if (field) setError(field, { message: detail.message });
        });
      }
      toast.error(getErrorMessage(error, "Could not update your profile."));
    }
  };

  const previewName = useWatch({ control, name: "name" }) || user.name;
  const previewPhoto = useWatch({ control, name: "photoURL" });

  return (
    <section
      className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8"
      aria-labelledby="profile-heading"
    >
      <div className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-center">
        <Avatar name={previewName} src={previewPhoto || undefined} className="size-20 text-2xl" />
        <div className="min-w-0">
          <h2 id="profile-heading" className="truncate text-2xl font-semibold">
            {user.name}
          </h2>
          <p className="truncate text-muted">{user.email}</p>
          <span className="mt-2 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            {ROLE_LABELS[user.role]}
          </span>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2"
      >
        <FormField
          label="Full name"
          autoComplete="name"
          icon={<UserRound className="size-4" />}
          error={errors.name?.message}
          {...register("name")}
        />
        <FormField
          label="Email"
          value={user.email}
          readOnly
          disabled
          hint="Email cannot be changed."
          onChange={() => undefined}
        />
        <FormField
          label="Phone"
          type="tel"
          autoComplete="tel"
          placeholder="+880 1XXX-XXXXXX"
          icon={<Phone className="size-4" />}
          error={errors.phone?.message}
          {...register("phone")}
        />
        <FormField
          label="Photo URL"
          type="url"
          placeholder="https://…"
          icon={<ImageIcon className="size-4" />}
          error={errors.photoURL?.message}
          {...register("photoURL")}
        />
        <div className="sm:col-span-2">
          <FormField
            label="Address"
            autoComplete="street-address"
            placeholder="House, road, area, city"
            icon={<MapPin className="size-4" />}
            error={errors.address?.message}
            {...register("address")}
          />
        </div>
        <div className="flex flex-wrap justify-end gap-3 sm:col-span-2">
          <Button
            variant="ghost"
            disabled={!isDirty || isSubmitting}
            onClick={() => reset(toFormValues(user))}
          >
            Discard changes
          </Button>
          <Button type="submit" disabled={!isDirty} loading={isSubmitting} loadingText="Saving…">
            Save changes
          </Button>
        </div>
      </form>
    </section>
  );
}
