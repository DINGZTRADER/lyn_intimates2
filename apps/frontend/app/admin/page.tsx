import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AdminDashboard } from '../../components/admin-dashboard';
import { ApiError, getAdminOverview } from '../../lib/api';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const token = cookies().get('admin_token')?.value;

  if (!token) {
    redirect('/admin/login');
  }

  try {
    const overview = await getAdminOverview();

    return (
      <div className="space-y-6">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-berry">Dashboard</p>
          <h1 className="mt-2 text-4xl font-semibold text-ink">Store operations</h1>
        </div>
        <AdminDashboard overview={overview} />
      </div>
    );
  } catch (error) {
    if (error instanceof ApiError && [401, 403].includes(error.status)) {
      redirect('/admin/login');
    }

    return (
      <div className="space-y-6">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-berry">Dashboard</p>
          <h1 className="mt-2 text-4xl font-semibold text-ink">Store operations</h1>
        </div>
        <div className="rounded-[2rem] bg-white p-6 text-sm text-black/70 shadow-soft">
          Admin services are temporarily unavailable. Refresh and try again shortly.
        </div>
      </div>
    );
  }
}
