export default function SetupRequired() {
  return (
    <div className="min-h-screen bg-[#09090A] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-gradient-to-br from-amber-950/20 via-transparent to-yellow-950/10 pointer-events-none" />
      <div className="w-full max-w-lg relative text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-[#C9973C] to-[#8B6914] mb-6">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <polygon points="9,6 30,18 9,30" fill="white" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold gradient-text mb-2">TripleStream</h1>
        <p className="text-[#887766] text-sm mb-8">Your streaming & social platform</p>

        <div className="bg-[#111110] border border-[#2A2518] rounded-2xl p-8 text-left">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-[#C9973C]/20 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4 text-[#E8B84B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="font-semibold text-[#F5EDD8]">Supabase Setup Required</h2>
          </div>

          <p className="text-[#887766] text-sm mb-6 leading-relaxed">
            Add your Supabase credentials to{' '}
            <code className="text-[#E8B84B] bg-[#C9973C]/10 px-1.5 py-0.5 rounded text-xs">.env.local</code>{' '}
            to get started.
          </p>

          <div className="bg-[#09090A] border border-[#2A2518] rounded-xl p-4 font-mono text-sm mb-6">
            <p className="text-[#887766] mb-1"># .env.local</p>
            <p>
              <span className="text-[#E8B84B]">NEXT_PUBLIC_SUPABASE_URL</span>
              <span className="text-[#887766]">=</span>
              <span className="text-green-400">https://your-project.supabase.co</span>
            </p>
            <p>
              <span className="text-[#E8B84B]">NEXT_PUBLIC_SUPABASE_ANON_KEY</span>
              <span className="text-[#887766]">=</span>
              <span className="text-green-400">your-anon-key</span>
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <p className="font-semibold text-[#F5EDD8]">Steps to set up:</p>
            <ol className="space-y-2 text-[#887766] list-none">
              {[
                'Go to supabase.com and create a free project',
                'Copy your Project URL and anon key from Settings → API',
                'Paste them into .env.local in this project',
                'Run the SQL in supabase/schema.sql in the Supabase SQL Editor',
                'Restart the dev server with npm run dev',
              ].map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#C9973C]/20 text-[#E8B84B] text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}
