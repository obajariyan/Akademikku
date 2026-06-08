import { CheckSquare, Plus, Trash2, Clock, AlertCircle } from 'lucide-react';
import { useState, useEffect, FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../AuthContext';
import { subscribeToTasks, addTask, updateTaskStatus, deleteTask } from '../services/taskService';
import { Task, TaskStatus } from '../types';

export function Tugas() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [judul, setJudul] = useState('');
  const [mataKuliah, setMataKuliah] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [deadline, setDeadline] = useState('');
  const [status, setStatus] = useState<TaskStatus>('To Do');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToTasks(
      user.uid,
      (fetchedTasks) => {
        setTasks(fetchedTasks);
        setLoading(false);
      },
      (error) => {
      toast.error('Gagal mengambil data tugas');
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !judul || !mataKuliah || !deadline) return;

    setIsSubmitting(true);
    const loadingToast = toast.loading('Menyimpan tugas...');
    try {
      await addTask({
        userId: user.uid,
        judul,
        mataKuliah,
        deskripsi,
        deadline: new Date(deadline).toISOString(),
        status
      });
      // Reset form
      setJudul('');
      setMataKuliah('');
      setDeskripsi('');
      setDeadline('');
      setStatus('To Do');
      setIsModalOpen(false);
      toast.success('Tugas berhasil ditambahkan!', { id: loadingToast });
    } catch (error) {
      toast.error('Gagal menyimpan tugas.', { id: loadingToast });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await deleteTask(id);
      toast.success('Tugas berhasil dihapus!');
    } catch (e) {
      toast.error('Gagal menghapus tugas');
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: TaskStatus) => {
    try {
      await updateTaskStatus(id, newStatus);
      toast.success(`Status diperbarui ke ${newStatus}`);
    } catch (e) {
      toast.error('Gagal memperbarui status');
    }
  };

  const getDaysLeft = (deadlineDateString: string) => {
    const deadlineDate = new Date(deadlineDateString);
    const now = new Date();
    // Calculate difference in milliseconds and convert to days
    const diffMillis = deadlineDate.getTime() - now.getTime();
    return Math.ceil(diffMillis / (1000 * 60 * 60 * 24));
  };

  const renderKanbanColumn = (columnStatus: TaskStatus, title: string, colorClass: string, headerColor: string) => {
    const columnTasks = tasks.filter(t => t.status === columnStatus);

    return (
      <div className={`shrink-0 w-80 sm:w-auto sm:col-span-1 border border-slate-200 rounded-[2.5rem] p-6 sm:p-8 flex flex-col ${colorClass} min-h-[500px]`}>
        <div className="flex items-center justify-between mb-8">
          <h3 className={`text-xl font-black uppercase tracking-tight ${headerColor}`}>{title}</h3>
          <span className={`px-4 py-1 rounded-full text-sm font-bold bg-white shadow-sm ${headerColor}`}>
            {columnTasks.length}
          </span>
        </div>

        <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-2">
          {columnTasks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
              <CheckSquare className="w-12 h-12 mb-3" />
              <p className="font-bold text-sm uppercase tracking-widest text-center">Belum ada tugas.</p>
            </div>
          ) : (
            columnTasks.map(task => {
              const daysLeft = getDaysLeft(task.deadline);
              const isUrgent = daysLeft >= 0 && daysLeft <= 3 && task.status !== 'Done';
              const isOverdue = daysLeft < 0 && task.status !== 'Done';

              return (
                <div key={task.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-200 transition-all relative group">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                      {task.mataKuliah}
                    </span>
                    <button 
                      onClick={() => task.id && handleDeleteTask(task.id)}
                      className="text-slate-300 hover:text-red-500 hover:bg-red-50 p-1 rounded-lg transition-colors"
                      title="Hapus tugas"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <h4 className="text-lg font-bold text-slate-900 leading-tight mb-2 group-hover:text-blue-600 transition-colors">
                    {task.judul}
                  </h4>
                  
                  {task.deskripsi && (
                    <p className="text-sm text-slate-500 mb-4 line-clamp-2">
                      {task.deskripsi}
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-1.5">
                      <Clock className={`w-4 h-4 ${isOverdue ? 'text-red-500' : 'text-slate-400'}`} />
                      <span className={`text-xs font-bold ${isOverdue ? 'text-red-500' : 'text-slate-500'}`}>
                        {isOverdue ? 'Terlambat' : `${daysLeft} hari lagi`}
                      </span>
                    </div>

                    <select
                      value={task.status}
                      onChange={(e) => task.id && handleUpdateStatus(task.id, e.target.value as TaskStatus)}
                      className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl py-1.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    >
                      <option value="To Do">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                    </select>
                  </div>

                  {isUrgent && (
                    <div className="mt-4 flex items-center gap-1.5 bg-red-50 text-red-600 border border-red-100 px-3 py-1.5 rounded-xl w-fit">
                      <AlertCircle className="w-4 h-4" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Mendesak!</span>
                    </div>
                  )}
                  {isOverdue && (
                    <div className="mt-4 flex items-center gap-1.5 bg-red-100 text-red-700 border border-red-200 px-3 py-1.5 rounded-xl w-fit">
                      <AlertCircle className="w-4 h-4" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Lewat Tenggat!</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  };

  return (
    <main className="flex-1 p-4 sm:p-10 flex flex-col font-sans max-w-[1400px] mx-auto w-full">
      <header className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">Tugas</h1>
          <p className="text-slate-500 text-base sm:text-lg mt-3 font-medium">
            Manajemen tugas akademik dan tenggat waktu Anda.
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white font-bold text-xs uppercase tracking-widest px-6 py-4 rounded-2xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30 w-fit"
        >
          <Plus className="w-5 h-5" />
          Tambah Tugas
        </button>
      </header>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white rounded-[3rem] border border-slate-200 shadow-sm p-12 sm:p-20 flex flex-col items-center justify-center text-center mt-10">
          <div className="w-24 h-24 bg-red-50 text-red-600 rounded-[2rem] flex items-center justify-center mb-8 shadow-inner">
            <CheckSquare className="w-12 h-12" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">Tugas Kosong</h3>
          <p className="mt-3 text-slate-500 font-medium max-w-sm">
            Belum ada tugas. Tambahkan tugas pertamamu!
          </p>
        </div>
      ) : (
        <div className="flex overflow-x-auto gap-6 sm:grid sm:grid-cols-2 lg:grid-cols-3 pb-8 snap-x">
          {renderKanbanColumn('To Do', 'To Do', 'bg-red-50/50', 'text-red-600')}
          {renderKanbanColumn('In Progress', 'In Progress', 'bg-yellow-50/50', 'text-amber-500')}
          {renderKanbanColumn('Done', 'Done', 'bg-emerald-50/50', 'text-emerald-500')}
        </div>
      )}

      {/* Add Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden my-auto border border-slate-100">
            <div className="p-8 sm:p-10">
              <h2 className="text-2xl font-black text-slate-900 mb-6">Tugas Baru</h2>
              
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Judul Tugas *</label>
                  <input
                    type="text"
                    required
                    value={judul}
                    onChange={(e) => setJudul(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                    placeholder="Contoh: Makalah Sistem Keamanan"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Mata Kuliah *</label>
                  <input
                    type="text"
                    required
                    value={mataKuliah}
                    onChange={(e) => setMataKuliah(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                    placeholder="Contoh: Keamanan Informasi"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Deskripsi (Opsional)</label>
                  <textarea
                    value={deskripsi}
                    onChange={(e) => setDeskripsi(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium min-h-[100px] resize-y"
                    placeholder="Tambahkan detail tugas..."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Tenggat Waktu *</label>
                    <input
                      type="datetime-local"
                      required
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as TaskStatus)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-sm appearance-none"
                    >
                      <option value="To Do">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-3 rounded-xl text-slate-500 hover:bg-slate-100 font-bold text-xs uppercase tracking-widest transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-blue-600 text-white font-bold text-xs uppercase tracking-widest px-8 py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-600/20"
                  >
                    {isSubmitting ? 'Menyimpan...' : 'Simpan Tugas'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

