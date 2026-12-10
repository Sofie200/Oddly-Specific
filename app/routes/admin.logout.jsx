import { redirect } from 'react-router';

export async function loader({ context }) {
    context.session.unset('isAdmin');
    return redirect('/admin/login');
}