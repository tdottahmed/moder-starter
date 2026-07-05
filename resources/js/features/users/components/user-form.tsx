import { zodResolver } from '@hookform/resolvers/zod';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Combobox } from '@/components/shared/form/combobox';
import { FileUpload } from '@/components/shared/form/file-upload';
import { RichTextEditor } from '@/components/shared/form/rich-text-editor';
import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { createUserFormSchema, userFormSchema } from '@/features/users/schema';
import type {
    CreateUserFormValues,
    UserFormValues,
} from '@/features/users/schema';
import type { UserRow } from '@/features/users/types';

type UserFormProps = {
    user?: UserRow;
    roles: string[];
    action: { url: string; method: 'post' | 'put' };
};

export function UserForm({ user, roles, action }: UserFormProps) {
    const isCreate = !user;
    const schema = isCreate ? createUserFormSchema : userFormSchema;

    const form = useForm<CreateUserFormValues | UserFormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: user?.name ?? '',
            email: user?.email ?? '',
            role: user?.roles[0] ?? '',
            ...(isCreate ? { password: '' } : {}),
        },
    });

    const [bio, setBio] = useState(user?.bio ?? '');
    const [avatar, setAvatar] = useState<File | null>(null);

    function onSubmit(values: CreateUserFormValues | UserFormValues) {
        const payload = {
            ...values,
            bio,
            avatar: avatar ?? undefined,
        };

        router.visit(action.url, {
            method: action.method,
            data: payload,
            forceFormData: true,
            onError: (errors) => {
                Object.entries(errors).forEach(([field, message]) => {
                    form.setError(field as keyof UserFormValues, { message });
                });
            },
        });
    }

    const roleOptions = roles.map((role) => ({ label: role, value: role }));

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl>
                                <Input {...field} autoComplete="name" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                                <Input
                                    {...field}
                                    type="email"
                                    autoComplete="email"
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {isCreate && (
                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Password</FormLabel>
                                <FormControl>
                                    <Input
                                        {...field}
                                        type="password"
                                        autoComplete="new-password"
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                )}

                <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Role</FormLabel>
                            <FormControl>
                                <Combobox
                                    options={roleOptions}
                                    value={field.value}
                                    onChange={field.onChange}
                                    placeholder="Select a role"
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormItem>
                    <FormLabel>Avatar</FormLabel>
                    <FileUpload
                        value={avatar}
                        onChange={setAvatar}
                        previewUrl={user?.avatar_url}
                    />
                </FormItem>

                <FormItem>
                    <FormLabel>Bio</FormLabel>
                    <RichTextEditor value={bio} onChange={setBio} />
                </FormItem>

                <div className="flex justify-end">
                    <Button
                        type="submit"
                        disabled={form.formState.isSubmitting}
                    >
                        {isCreate ? 'Create user' : 'Save changes'}
                    </Button>
                </div>
            </form>
        </Form>
    );
}
