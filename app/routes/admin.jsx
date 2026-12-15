import {NavLink, Outlet, useLoaderData} from 'react-router';
import headerStyles from '~/components/Header.module.css';
import styles from '~/styles/AdminLayout.module.css';

/**
 * Layout för alla /admin-sidor. Kräver INTE inloggning själv
 * (då skulle /admin/login hamna i en loop) – varje undersida
 * anropar requireAdmin() i sin egen loader/action.
 */
export async function loader({context}) {
  return {isAdmin: Boolean(context.session.get('isAdmin'))};
}

export const meta = () => [
  {title: 'Admin | Oddly Specific'},
  {name: 'robots', content: 'noindex, nofollow'},
];

/** Menyn i admin – fyll på med Batch, Logg osv. när de finns */
const ADMIN_NAV = [
  { id: 'dashboard', title: 'Dashboard', url: '/admin' },
  { id: 'collections', title: 'Manage collections', url: '/admin/collections' },
  { id: 'log', title: 'Log', url: '/admin/log' },
];

export default function AdminLayout() {
  const {isAdmin} = useLoaderData();

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.inner}>
          <div className={styles.left}>
            <NavLink
              to="/"
              className={headerStyles.logo}
              aria-label="Back to the shop"
            >
              <span className={headerStyles.logoName}>Oddly Specific</span>
              <span className={headerStyles.logoSub}>Candle Co.</span>
            </NavLink>
            <span className={styles.badge}>Admin</span>
          </div>

          {isAdmin ? (
            <div className={styles.right}>
              <nav className={styles.nav} aria-label="Admin">
                {ADMIN_NAV.map((item) => (
                  <NavLink key={item.id} to={item.url} end className="nav-link">
                    {item.title}
                  </NavLink>
                ))}
              </nav>
              <NavLink to="/admin/logout" className="nav-link">
                Log out
              </NavLink>
            </div>
          ) : null}
        </div>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
