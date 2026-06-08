import { BookOpen, Search, Upload, Filter, Trash2, FileText, X, AlertCircle } from 'lucide-react';
import { useState, useEffect, useMemo, FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../AuthContext';
import { subscribeToMaterials, uploadMaterial, deleteMaterial } from '../services/materialService';
import { Material, Semester } from '../types';

import { PdfViewer } from '../components/PdfViewer';

export function Materi() {
  const { user } = useAuth();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSemester, setSelectedSemester] = useState<Semester | 'All'>('All');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nama, setNama] = useState('');
  const [mataKuliah, setMataKuliah] = useState('');
  const [semester, setSemester] = useState<Semester>('1');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // File Viewer State
  const [viewerInfo, setViewerInfo] = useState<{ url: string; type: string; name: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToMaterials(
      user.uid,
      (fetchedMaterials) => {
        setMaterials(fetchedMaterials);
        setLoading(false);
      },
      (error) => {
      toast.error('Gagal mengambil data materi');
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !nama || !mataKuliah || !semester || !selectedFile) return;

    if (selectedFile.size > 700 * 1024) {
      toast.error('Ukuran file maksimal adalah 700KB. Harap pilih file yang lebih kecil.');
      return;
    }

    setIsSubmitting(true);
    const loadingToast = toast.loading('Mengunggah materi...');
    try {
      await uploadMaterial(selectedFile, {
        userId: user.uid,
        nama,
        mataKuliah,
        semester
      });
      // Reset form
      setNama('');
      setMataKuliah('');
      setSemester('1');
      setSelectedFile(null);
      setIsModalOpen(false);
      toast.success('Materi berhasil diunggah!', { id: loadingToast });
    } catch (error: any) {
      toast.error(error.message || 'Gagal mengupload materi.', { id: loadingToast });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMaterial = async (m: Material) => {
    try {
      await deleteMaterial(m);
      toast.success('Materi berhasil dihapus!');
    } catch (e) {
      toast.error('Gagal menghapus materi');
    }
  };

  const handleOpenFile = (material: Material) => {
    let urlToOpen = material.fileUrl;
    
    // Convert base64 data URL to Blob URL to prevent browser blocking
    if (material.fileUrl.startsWith('data:')) {
      try {
        const arr = material.fileUrl.split(',');
        const mime = arr[0].match(/:(.*?);/)![1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        const blob = new Blob([u8arr], { type: mime });
        urlToOpen = URL.createObjectURL(blob);
      } catch (e) {
        // Fallback for Blob conversion error
      }
    }

    if (material.fileType === 'application/pdf' || material.fileType.startsWith('image/')) {
      setViewerInfo({ url: urlToOpen, type: material.fileType, name: material.nama });
    } else {
      const a = document.createElement('a');
      a.href = urlToOpen;
      a.download = material.nama;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const filteredMaterials = useMemo(() => {
    return materials.filter(m => {
      const matchesSearch = m.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            m.mataKuliah.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSemester = selectedSemester === 'All' || m.semester === selectedSemester;
      return matchesSearch && matchesSemester;
    });
  }, [materials, searchQuery, selectedSemester]);

  const groupedMaterials = useMemo(() => {
    const groups: Record<string, Material[]> = {};
    filteredMaterials.forEach(m => {
      if (!groups[m.mataKuliah]) {
        groups[m.mataKuliah] = [];
      }
      groups[m.mataKuliah].push(m);
    });
    return groups;
  }, [filteredMaterials]);

  return (
    <main className="flex-1 p-4 sm:p-10 flex flex-col font-sans max-w-[1200px] mx-auto w-full">
      <header className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 bg-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-widest rounded-full">Phase 3: Materials</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">Materi Perkuliahan</h1>
          <p className="text-slate-500 text-base sm:text-lg mt-3 font-medium">
            Kelola dan akses semua dokumen akademik Anda.
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white font-bold text-xs uppercase tracking-widest px-6 py-4 rounded-2xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30 w-fit"
        >
          <Upload className="w-5 h-5" />
          Upload Materi
        </button>
      </header>
      
      <div className="mb-8 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Cari materi atau mata kuliah..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 text-slate-900 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium shadow-sm"
          />
        </div>
        <div className="relative shrink-0 sm:w-48">
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
          <select 
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value as any)}
            className="w-full bg-white border border-slate-200 text-slate-900 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold appearance-none shadow-sm cursor-pointer text-sm"
          >
            <option value="All">Semua Semester</option>
            <option value="1">Semester 1</option>
            <option value="2">Semester 2</option>
            <option value="3">Semester 3</option>
            <option value="4">Semester 4</option>
            <option value="5">Semester 5</option>
            <option value="6">Semester 6</option>
            <option value="7">Semester 7</option>
            <option value="8">Semester 8</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredMaterials.length === 0 ? (
        <div className="bg-white rounded-[3rem] border border-slate-200 shadow-sm p-12 sm:p-20 flex flex-col items-center justify-center text-center mt-10">
            <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-[2rem] flex items-center justify-center mb-8 shadow-inner">
                <BookOpen className="w-12 h-12" />
            </div>
            <h3 className="text-2xl font-black text-slate-900">Materi Kosong</h3>
            <p className="mt-3 text-slate-500 font-medium max-w-sm">
              Belum ada materi. Upload materi pertamamu!
            </p>
        </div>
      ) : (
        <div className="space-y-8 pb-10">
          {(Object.entries(groupedMaterials) as [string, Material[]][]).map(([mk, mats]) => (
            <div key={mk} className="bg-white border border-slate-200 rounded-[2.5rem] p-6 sm:p-8 shadow-sm">
              <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-3">
                <div className="w-2 h-8 bg-blue-600 rounded-full"></div>
                {mk}
                <span className="px-3 py-1 bg-slate-100 text-slate-500 text-xs font-bold rounded-xl ml-auto">
                  {mats.length} File
                </span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {mats.map((m: Material) => (
                  <div key={m.id} className="border border-slate-100 bg-slate-50 p-5 rounded-3xl hover:border-blue-200 hover:shadow-md transition-all group flex flex-col justify-between min-h-[160px]">
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <div className="bg-white border border-slate-200 px-2.5 py-1 rounded-lg flex items-center gap-1.5 shadow-sm">
                          <FileText className="w-3 h-3 text-blue-600" />
                          <span className="text-[10px] font-black uppercase text-slate-600 tracking-wider max-w-[80px] truncate" title={m.fileType}>
                            {m.fileType === 'application/pdf' ? 'PDF' : m.fileType.split('/')[1] || 'FILE'}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">
                          {new Date(m.createdAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 leading-tight line-clamp-2" title={m.nama}>{m.nama}</h4>
                    </div>
                    
                    <div className="mt-5 flex items-center gap-2">
                      <button 
                        onClick={() => handleOpenFile(m)}
                        className="flex-1 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white font-bold text-xs uppercase py-2 rounded-xl transition-colors"
                      >
                        Buka
                      </button>
                      <button 
                        onClick={() => handleDeleteMaterial(m)}
                        className="w-10 h-10 flex items-center justify-center bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-colors shrink-0"
                        title="Hapus Materi"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden my-auto border border-slate-100">
            <div className="p-8 sm:p-10">
              <h2 className="text-2xl font-black text-slate-900 mb-6">Upload Materi</h2>
              
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Nama Materi *</label>
                  <input
                    type="text"
                    required
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                    placeholder="Contoh: Slide Pertemuan 1 - Pengenalan"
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
                    placeholder="Contoh: Basis Data Lanjut"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Semester *</label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value as Semester)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium appearance-none"
                  >
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s.toString()}>Semester {s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">File Dokumen *</label>
                  <div className="relative">
                    <input
                      type="file"
                      required
                      accept=".pdf,.ppt,.pptx,.doc,.docx,image/*"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      className="block w-full text-sm text-slate-500
                        file:mr-4 file:py-3 file:px-6
                        file:rounded-xl file:border-0
                        file:text-xs file:font-black file:uppercase file:tracking-widest
                        file:bg-blue-50 file:text-blue-700
                        hover:file:bg-blue-100 transition-all font-medium cursor-pointer border border-slate-200 rounded-2xl bg-slate-50 p-1"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium mt-2 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Maks. 1 file. Format didukung: PDF, PPT/X, DOC/X, Images.</p>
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
                    disabled={isSubmitting || !selectedFile}
                    className="bg-blue-600 text-white font-bold text-xs uppercase tracking-widest px-8 py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-600/20"
                  >
                    {isSubmitting ? 'Mengupload...' : 'Simpan Materi'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      {viewerInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-10 bg-slate-900/90 backdrop-blur-sm">
          <div className="w-full h-full max-w-6xl flex flex-col bg-slate-800 rounded-[2rem] overflow-hidden shadow-2xl border border-slate-700">
            <div className="flex items-center justify-between p-4 bg-slate-900 border-b border-slate-700 shrink-0">
              <h3 className="text-white font-bold px-2 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                {viewerInfo.name}
              </h3>
              <div className="flex items-center gap-4">
                <a 
                  href={viewerInfo.url} 
                  download={viewerInfo.name}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors"
                >
                  Download
                </a>
                <button 
                  onClick={() => setViewerInfo(null)}
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-800 text-slate-300 hover:bg-red-500 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 relative overflow-hidden flex items-center justify-center">
              {viewerInfo.type === 'application/pdf' ? (
                <PdfViewer url={viewerInfo.url} />
              ) : viewerInfo.type.startsWith('image/') ? (
                <div className="w-full h-full p-4 flex items-center justify-center overflow-auto">
                  <img src={viewerInfo.url} alt={viewerInfo.name} className="max-w-full max-h-full object-contain rounded-lg shadow-sm" />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
