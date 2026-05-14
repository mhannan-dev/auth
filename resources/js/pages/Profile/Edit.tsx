import { Head, useForm, usePage } from '@inertiajs/react';
import { Save, Loader2 } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import FormField from '@/components/FormField';
import PageIntro from '@/components/PageIntro';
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
    });

    return (
        <>
            <Head title="Profile" />
            <AppLayout title="Profile">
                <PageIntro
                    eyebrow="Account"
                    title="Personal Information"
                    description="Keep profile details current with a cleaner form layout."
                />

                <SectionPanel title="Edit Profile">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.patch('/profile');
                        }}
                    >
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

                        <hr />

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
                    </form>
                </SectionPanel>
            </AppLayout>
        </>
    );
}
