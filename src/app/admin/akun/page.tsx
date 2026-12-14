import { superadmin } from '@/lib/superadmin'
import { OwnerPage } from '@/studio/OwnerNav'
import Password from '@/studio/Password'
export const dynamic = 'force-dynamic'
export default async function Account() {
  await superadmin()
  return (
    <OwnerPage
      page="akun"
      title="Keamanan akun"
      description="Perbarui sandi superadmin. Untuk memasangkan Authenticator kedua, buka Konten lalu pilih Perangkat cadangan."
    >
      <Password />
    </OwnerPage>
  )
}
