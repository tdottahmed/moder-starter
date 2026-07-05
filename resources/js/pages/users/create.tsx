import { Head, usePage } from '@inertiajs/react';
import UserController from '@/actions/App/Http/Controllers/UserController';
import Heading from '@/components/heading';
import { UserForm } from '@/features/users/components/user-form';
import { dashboard } from '@/routes';

type CreateUserProps = {
    roles: string[];
};

export default function CreateUser() {
    const { roles } = usePage<CreateUserProps>().props;

    return (
        <>
            <Head title="New user" />

            <div className="flex flex-1 flex-col gap-4 p-4">
                <Heading
                    title="New user"
                    description="Create a new user account and assign a role."
                />

                <div className="max-w-xl">
                    <UserForm
                        roles={roles}
                        action={{
                            url: UserController.store.url(),
                            method: 'post',
                        }}
                    />
                </div>
            </div>
        </>
    );
}

CreateUser.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Users', href: UserController.index.url() },
        { title: 'New', href: UserController.create.url() },
    ],
};
