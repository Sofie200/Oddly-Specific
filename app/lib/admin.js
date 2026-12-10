import { redirect } from 'react-router';

export function requireAdmin(context) {
    if (!context.session.get('isAdmin')) {
        throw redirect('/admin/login');
    }
}