import { BookOpen, CheckSquare, Clock, ArrowRight, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../AuthContext';
import { subscribeToTasks } from '../services/taskService';
import { subscribeToMaterials } from '../services/materialService';
import { Task, Material } from '../types';

export function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadingMaterials, setLoadingMaterials] = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsubscribeTasks = subscribeToTasks(
      user.uid,
      (fetchedTasks) => {
        setTasks(fetchedTasks);
        setLoadingTasks(false);
      },
      (error) => {
        toast.error('Gagal mengambil data tugas');
        setLoadingTasks(false);
      }
    );
    
    const unsubscribeMaterials = subscribeToMaterials(
      user.uid,
      (fetchedMaterials) => {
        setMaterials(fetchedMaterials);
        setLoadingMaterials(false);
      },
      (error) => {
        toast.error('Gagal mengambil data materi');
        setLoadingMaterials(false);
      }
    );
    
    return () => {
      unsubscribeTasks();
      unsubscribeMaterials();
    };
  }, [user]);

  const loading = loadingTasks || loadingMaterials;

  const activeTasksCount = tasks.filter(t => t.status === 'To Do' || t.status === 'In Progress').length;
  
  const upcomingDeadlineCount = tasks.filter(t => {
    if (t.status === 'Done') return false;
    const deadlineDate = new Date(t.deadline);
    const now = new Date();
    const diffMillis = deadlineDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMillis / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 7;
  }).length;
  
  const totalMaterialsCount = materials.length;

  return (
    <main className="flex-1 p-4 sm:p-10 flex flex-col font-sans max-w-[1200px] mx-auto w-full">
      {/* Section 1: Dashboard Header & Welcome Message */}
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <span className="px-3 py-1 bg-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-widest rounded-full">Phase 3: Materials</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">Halo, {user?.displayName?.split(' ')[0] || 'Mahasiswa'}! 👋</h1>
        <p className="text-slate-500 text-base sm:text-lg mt-3 font-medium">
          Pantau kemajuan akademik Anda secara real-time dari satu tempat.
        </p>
      </header>

      {/* Section 2: Bento Grid Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-12 grid-rows-none sm:grid-rows-2 gap-6 min-h-[400px]">
        
        {/* Card 1: Total Materi */}
        <div className="col-span-1 border sm:col-span-3 bg-white p-6 sm:p-8 rounded-[2.5rem] border-slate-200 shadow-sm flex flex-col justify-between min-h-[220px]">
          <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
            <BookOpen className="w-7 h-7" />
          </div>
          <div className="mt-4 sm:mt-0">
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Total Materi</p>
            <p className="text-6xl font-black text-slate-900 leading-none mt-2">{loading ? '-' : totalMaterialsCount}</p>
          </div>
        </div>

        {/* Card 2: Tugas Aktif */}
        <div className="col-span-1 sm:col-span-3 bg-blue-600 p-6 sm:p-8 rounded-[2.5rem] text-white shadow-xl flex flex-col justify-between min-h-[220px] transition-transform hover:scale-[1.02]">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
            <CheckSquare className="w-7 h-7" />
          </div>
          <div className="mt-4 sm:mt-0">
            <p className="text-blue-100 font-bold text-xs uppercase tracking-widest">Tugas Aktif</p>
            <div className="flex items-end gap-3 mt-2">
              <p className="text-6xl font-black leading-none">{loading ? '-' : activeTasksCount}</p>
            </div>
          </div>
        </div>

        {/* Card 3: Tenggat Minggu Ini */}
        <div className="col-span-1 border sm:col-span-3 bg-white p-6 sm:p-8 rounded-[2.5rem] border-slate-200 shadow-sm flex flex-col justify-between min-h-[220px] transition-transform hover:scale-[1.02]">
          <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center">
            <Clock className="w-7 h-7" />
          </div>
          <div className="mt-4 sm:mt-0">
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Tenggat <span className="hidden sm:inline">Minggu Ini</span><span className="sm:hidden">Waktu Dekat</span></p>
            <p className="text-6xl font-black text-slate-900 leading-none mt-2">{loading ? '-' : upcomingDeadlineCount}</p>
          </div>
        </div>

        {/* Card 4: Action / Info */}
        <div className="col-span-1 sm:col-span-3 bg-slate-900 p-6 sm:p-8 rounded-[2.5rem] text-white flex flex-col justify-between overflow-hidden relative min-h-[220px]">
          <div className="z-10">
            <h4 className="text-lg font-bold leading-tight">Lengkapi Profil Akademik</h4>
            <p className="text-slate-400 text-xs mt-2 font-medium">Hubungkan dengan file eksternal untuk sinkronisasi otomatis di masa depan.</p>
          </div>
          <button className="z-10 mt-6 sm:mt-0 bg-white text-slate-900 font-black text-[10px] uppercase tracking-tighter px-4 py-3 rounded-full w-fit hover:bg-blue-50 transition-colors flex items-center gap-2">
            Hubungkan Sekarang
            <ArrowRight className="w-3 h-3" />
          </button>
          <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-blue-600/30 rounded-full blur-3xl pointer-events-none"></div>
        </div>

        {/* Card 5: Large Status/Next Phase (Bento Style Row 2) */}
        <div className="col-span-1 sm:col-span-12 bg-white rounded-[3rem] border border-slate-200 border-dashed p-6 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900">Task Management & Materials Aktif</h3>
            <p className="text-slate-500 mt-2 text-sm sm:text-base font-medium leading-relaxed">
              Sistem telah diperbarui ke Phase 3. Modul materi sekarang terintegrasi dengan Firebase Firestore (Base64) untuk menyimpan berbagai format dokumen secara aman, lengkap dengan PDF viewer.
            </p>
          </div>
          <div className="flex items-center gap-4 bg-emerald-50 p-4 rounded-2xl w-full sm:w-auto shrink-0 border border-emerald-100">
            <BookOpen className="w-10 h-10 text-emerald-600" />
            <div className="text-left sm:text-right flex-1 sm:flex-none">
              <p className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-widest">Status Sistem</p>
              <p className="text-xs font-semibold text-emerald-600 mt-1">Sinkronisasi Aktif</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
