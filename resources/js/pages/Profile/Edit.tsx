import { Head, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Camera, Save, Loader2 } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import FormField from '@/components/FormField';
import SectionPanel from '@/components/SectionPanel';
import type { User } from '@/types';

type ProfilePageProps = {
    auth: {
        user: User;
    };
};

export default function EditProfile() {
    const { auth } = usePage<ProfilePageProps>().props;
    const form = useForm({
        first_name: auth.user.first_name,
        last_name: auth.user.last_name,
        email: auth.user.email,
        avatar: null as File | null,
    });
    const [avatarPreview, setAvatarPreview] = useState<string | null>(auth.user.avatar_url ?? null);

    useEffect(() => {
        if (!form.data.avatar) {
            setAvatarPreview(auth.user.avatar_url ?? null);
            return;
        }

        const objectUrl = URL.createObjectURL(form.data.avatar);
        setAvatarPreview(objectUrl);

        return () => {
            URL.revokeObjectURL(objectUrl);
        };
    }, [auth.user.avatar_url, form.data.avatar]);

    return (
        <>
            <Head title="Profile" />
            <AppLayout title="Profile">
                <SectionPanel title="Edit Profile">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.transform((data) => ({
                                ...data,
                                _method: 'patch',
                            }));

                            form.post('/profile', {
                                forceFormData: true,
                                onFinish: () => {
                                    form.transform((data) => data);
                                },
                            });
                        }}
                    >
                        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 md:flex-row md:items-center">
                            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white">
                                {avatarPreview ? (
                                    <img src={avatarPreview} alt={auth.user.name} className="h-full w-full object-cover" />
                                ) : (
                                    <span className="text-2xl font-bold uppercase text-slate-500">
                                        {auth.user.name.charAt(0)}
                                    </span>
                                )}
                            </div>
                            <div className="flex-1">
                                <p className="mb-1 text-sm font-semibold text-slate-800">Avatar</p>
                                <p className="mb-3 text-sm text-slate-500">
                                    Upload a JPG, PNG, WEBP, or GIF image up to 2MB.
                                </p>
                                <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[var(--color-primary)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-primary)] hover:bg-blue-50">
                                    <Camera className="size-4" />
                                    Choose Avatar
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(event) => form.setData('avatar', event.target.files?.[0] ?? null)}
                                    />
                                </label>
                                {form.errors.avatar ? (
                                    <p className="mt-2 text-sm text-rose-600">{form.errors.avatar}</p>
                                ) : null}
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-1">
                                <FormField
                                    label="Username"
                                    value={auth.user.username}
                                    readOnly
                                    hint="Username is read only."
                                    style={{ background: '#e9ecef', cursor: 'not-allowed' }}
                                />
                            </div>
                            <div className="md:col-span-1">
                                <FormField
                                    label="Email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(event) => form.setData('email', event.target.value)}
                                    error={form.errors.email}
                                />
                            </div>
                            <div className="md:col-span-1">
                                <FormField
                                    label="First Name"
                                    value={form.data.first_name}
                                    onChange={(event) =>
                                        form.setData('first_name', event.target.value)
                                    }
                                    error={form.errors.first_name}
                                />
                            </div>
                            <div className="md:col-span-1">
                                <FormField
                                    label="Last Name"
                                    value={form.data.last_name}
                                    onChange={(event) =>
                                        form.setData('last_name', event.target.value)
                                    }
                                    error={form.errors.last_name}
                                />
                            </div>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white border-none rounded cursor-pointer disabled:opacity-70"
                                style={{ background: 'var(--color-primary)' }}
                            >
                                {form.processing ? (
                                    <><Loader2 className="size-4 animate-spin" /> Saving...</>
                                ) : (
                                    <><Save className="size-4" /> Save Profile</>
                                )}
                            </button>
                        </div>
                    </form>
                </SectionPanel>
            </AppLayout>
        </>
    );
}
