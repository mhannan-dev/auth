import { Head, useForm } from '@inertiajs/react';
import { Key, Loader2 } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import FormField from '@/components/FormField';
import PageIntro from '@/components/PageIntro';
import SectionPanel from '@/components/SectionPanel';

export default function EditPassword() {
    const form = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    return (
        <>
            <Head title="Password" />
            <AppLayout title="Password">
                <PageIntro
                    eyebrow="Account"
                    title="Credential Update"
                    description="Use a more structured password form with consistent spacing and clearer field states."
                />

                <SectionPanel title="Change Password">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.put('/profile/password', {
                                onSuccess: () => form.reset(),
                            });
                        }}
                        className="max-w-[500px]"
                    >
                        <FormField
                            label="Current Password"
                            type="password"
                            value={form.data.current_password}
                            onChange={(event) =>
                                form.setData('current_password', event.target.value)
                            }
                            error={form.errors.current_password}
                        />

                        <FormField
                            label="New Password"
                            type="password"
                            value={form.data.password}
                            onChange={(event) => form.setData('password', event.target.value)}
                            error={form.errors.password}
                        />

                        <FormField
                            label="Confirm Password"
                            type="password"
                            value={form.data.password_confirmation}
                            onChange={(event) =>
                                form.setData('password_confirmation', event.target.value)
                            }
                        />

                        <hr />

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white border-none rounded cursor-pointer disabled:opacity-70"
                            style={{ background: 'var(--color-primary)' }}
                        >
                            {form.processing ? (
                                <><Loader2 className="size-4 animate-spin" /> Updating...</>
                            ) : (
                                <><Key className="size-4" /> Update Password</>
                            )}
                        </button>
                    </form>
                </SectionPanel>
            </AppLayout>
        </>
    );
}
