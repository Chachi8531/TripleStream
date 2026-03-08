import { redirect } from 'next/navigation'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'
import Navbar from '@/components/Navbar'
import SetupRequired from '@/components/SetupRequired'

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen bg-[#0a0a0f]">
        <SetupRequired />
      </div>
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('username, avatar_url')
    .eq('user_id', user.id)
    .single()

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar username={profile?.username} avatarUrl={profile?.avatar_url} />
      <main className="pt-16">
        {children}
      </main>
    </div>
  )
}
