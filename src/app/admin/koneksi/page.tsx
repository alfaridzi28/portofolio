import { superadmin } from '@/lib/superadmin'
import { OwnerPage } from '@/studio/OwnerNav'
import Monitor from '@/studio/Monitor'
export const dynamic = 'force-dynamic'
export default async function Page() {
  await superadmin()
  return (
    <OwnerPage
      page="koneksi"
      title="Koneksi perangkat"
      description="Estimasi unduhan dari perangkat ini ke server portofolio. Jarak ke server dan waktu respons aplikasi ikut memengaruhi hasil."
    >
      <Monitor />
    </OwnerPage>
  )
}
