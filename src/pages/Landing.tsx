import { useAuth } from '../AuthContext';

export function LandingPage() {
  // Access the authentication hook to handle Google Sign-in action
  const { signInWithGoogle } = useAuth();

  return (
    // Main container with full screen height and a clean gray background
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Module 1: Header / Branding Logo Section */}
        <div className="text-center">
          <div className="inline-flex w-16 h-16 bg-blue-600 rounded-2xl items-center justify-center mb-6 shadow-xl shadow-blue-600/20">
            <div className="w-8 h-8 bg-white rounded-md"></div>
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">AkademikKu</h2>
          <p className="mt-4 text-base font-medium text-slate-500">
            Platform akademik modern generasi terbaru.
          </p>
        </div>

        <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-md">
          {/* Module 2: Authentication Action Center */}
          <div className="bg-white py-10 px-6 shadow-sm border border-slate-200 sm:rounded-[2.5rem] sm:px-12 text-center">
            
            <h3 className="text-xl font-bold text-slate-900 mb-2">Selamat Datang 👋</h3>
            <p className="text-sm font-medium text-slate-500 mb-8">Masuk dengan akun Google Anda untuk mengakses dashboard perkuliahan.</p>

            <div>
              <button
                onClick={signInWithGoogle}
                className="w-full flex justify-center py-4 px-4 border border-slate-200 rounded-2xl shadow-sm bg-white hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all text-slate-700 hover:text-blue-600"
              >
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-slate-900" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  <span className="text-sm font-bold tracking-widest uppercase">Masuk dengan Google</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
