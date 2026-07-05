import { Head, usePage } from '@inertiajs/react';
import UserController from '@/actions/App/Http/Controllers/UserController';
import Heading from '@/components/heading';
import { UserForm } from '@/features/users/components/user-form';
import type { UserRow } from '@/features/users/types';
import { dashboard } from '@/routes';

type EditUserProps = {
    user: UserRow;
    roles: string[];
};

export default function EditUser() {
    const { user, roles } = usePage<EditUserProps>().props;

    return (
        <>
            <Head title={`Edit ${user.name}`} />

            <div className="flex flex-1 flex-col gap-4 p-4">
                <Heading
                    title="Edit user"
                    description={`Update ${user.name}'s details and role.`}
                />

                <div className="max-w-xl">
                    <UserForm
                        user={user}
                        roles={roles}
                        action={{
                            url: UserController.update.url(user.id),
                            method: 'put',
                        }}
                    />
                </div>
            </div>
        </>
    );
}

EditUser.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Users', href: UserController.index.url() },
        { title: 'Edit', href: '#' },
    ],
};
