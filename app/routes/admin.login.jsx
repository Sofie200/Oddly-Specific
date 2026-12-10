import { Form, redirect, useActionData, useNavigation } from 'react-router';
import { Flame } from '~/components/Flame';
import styles from '~/styles/AdminLogin.module.css';

// Redan inloggad? Gå direkt till dashboarden.
export async function loader({ context }) {
    if (context.session.get('isAdmin')) {
        throw redirect('/admin');
    }
    return null;
}

export async function action({ request, context }) {
    const form = await request.formData();
    if (form.get('password') !== context.env.ADMIN_PASSWORD) {
        return { error: 'Fel lösenord – försök igen.' };
    }
    context.session.set('isAdmin', true);
    return redirect('/admin');
}

export default function AdminLogin() {
    const data = useActionData();
    const navigation = useNavigation();
    const isSubmitting = navigation.state === 'submitting';

    return (
        <div className={styles.wrap}>
            <div className={styles.frame}>
                <div className={styles.card}>
                    <div className={styles.intro}>
                        <Flame className={styles.flame} />
                        <h1 className={styles.heading}>Behind the counter</h1>
                    </div>

                    <Form method="post" className={styles.form}>
                        <div className={styles.field}>
                            <label htmlFor="password" className={styles.label}>
                                Lösenord
                            </label>
                            <input
                                id="password"
                                type="password"
                                name="password"
                                autoComplete="current-password"
                                required
                                autoFocus
                                className={styles.input}
                                aria-invalid={data?.error ? 'true' : undefined}
                                aria-describedby={data?.error ? 'login-error' : undefined}
                            />
                        </div>

                        {data?.error && (
                            <p id="login-error" role="alert" className={styles.error}>
                                {data.error}
                            </p>
                        )}

                        <button
                            type="submit"
                            className={`pill ${styles.button}`}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Loggar in…' : 'Logga in'}
                        </button>
                    </Form>
                </div>
            </div>
        </div>
    );
}