import { useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  where, 
  addDoc,
  getDocs
} from 'firebase/firestore';
import { db, auth, signInWithGoogle } from './lib/firebase';
import { useAuth } from './hooks/useAuth';
import { Subject, Lecture, OperationType } from './types';
import { handleFirestoreError } from './lib/error-handler';
import { 
  BookOpen, 
  Video, 
  Download, 
  LogOut, 
  Settings, 
  ChefHat, 
  Search,
  Scale,
  Gavel,
  History,
  Users,
  Building,
  Flag,
  ChevronLeft,
  ChevronRight,
  PlayCircle,
  GraduationCap,
  Mail,
  Facebook,
  MessageCircle,
  Heart,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import AdminPanel from './components/AdminPanel';
import { signOut } from 'firebase/auth';

const DEPARTMENTS = [
  { id: '3rd-law-damanhour', name: 'الفرقة الثالثة - قسم القانون', uni: 'كلية الشريعة والقانون بدمنهور', icon: 'GraduationCap' }
];

const SUBJECT_LIST = [
  { name: 'فقه شافعي', icon: 'BookOpen', order: 1 },
  { name: 'أصول الفقه شافعي', icon: 'History', order: 2 },
  { name: 'قضاء إداري ودستوري', icon: 'Flag', order: 3 },
  { name: 'مرافعات مدنية', icon: 'Scale', order: 4 },
  { name: 'أحوال شخصية', icon: 'Users', order: 5 },
  { name: 'جنائي خاص', icon: 'Gavel', order: 6 },
  { name: 'قانون تجاري', icon: 'Building', order: 7 },
];

const getIcon = (name: string) => {
  switch (name) {
    case 'BookOpen': return <BookOpen className="w-8 h-8" />;
    case 'Scale': return <Scale className="w-8 h-8" />;
    case 'Building': return <Building className="w-8 h-8" />;
    case 'Gavel': return <Gavel className="w-8 h-8" />;
    case 'History': return <History className="w-8 h-8" />;
    case 'Flag': return <Flag className="w-8 h-8" />;
    case 'Users': return <Users className="w-8 h-8" />;
    default: return <BookOpen className="w-8 h-8" />;
  }
};

export default function App() {
  const { user, profile, loading, isAdmin } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<{ id: string, name: string, uni: string } | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Initial Data Sync
  useEffect(() => {
    if (!user || !auth.currentUser) return;

    const q = query(collection(db, 'subjects'), orderBy('order', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      const subs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subject));
      setSubjects(subs);
      
      // Auto-populate subjects if empty and admin is viewing
      if (subs.length === 0 && isAdmin) {
        autoPopulateSubjects();
      }
    }, (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'subjects');
      } catch (e) {
        console.warn('Silent catch of API error in subjects stream');
      }
    });

    return () => unsub();
  }, [user, isAdmin]);

  // Fetch lectures when subject is selected
  useEffect(() => {
    if (!selectedSubject || !user) {
      setLectures([]);
      return;
    }
    const q = query(
      collection(db, 'lectures'), 
      where('subjectId', '==', selectedSubject.id),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setLectures(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lecture)));
    }, (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'lectures');
      } catch (e) {
        console.warn('Silent catch of API error in lectures stream');
      }
    });

    return () => unsub();
  }, [selectedSubject]);

  const autoPopulateSubjects = async () => {
    for (const sub of SUBJECT_LIST) {
      await addDoc(collection(db, 'subjects'), sub);
    }
  };

  const logout = () => signOut(auth);

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center" dir="rtl">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-10 rounded-3xl shadow-xl border border-slate-100"
        >
          <div className="bg-indigo-100 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-indigo-600">
            <Scale className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-black text-slate-800 mb-2">شريعة وقانون دمنهور</h1>
          <p className="text-slate-500 mb-8 leading-relaxed">الفرقة الثالثة - قسم القانون. بوابتك الذكية للوصول إلى كافة المحاضرات والملفات الدراسية.</p>
          <button 
            onClick={signInWithGoogle}
            className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 transition-all active:scale-95 shadow-lg"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/layout/google.svg" className="w-6 h-6" alt="Google" />
            تسجيل الدخول بجوجل
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans" dir="rtl">
      {/* Navbar */}
      <nav className="bg-white border-b sticky top-0 z-40 px-4 md:px-8 py-3 flex justify-between items-center backdrop-blur-md bg-white/80">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setSelectedDepartment(null); setSelectedSubject(null); }}>
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <Scale className="w-6 h-6" />
          </div>
          <span className="hidden md:block font-black text-xl tracking-tight">المنصة القانونية</span>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {isAdmin && (
            <button 
              onClick={() => setIsAdminPanelOpen(true)}
              className="p-2 md:px-4 md:py-2 flex items-center gap-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors font-semibold"
            >
              <Settings className="w-5 h-5" />
              <span className="hidden md:inline">الإدارة</span>
            </button>
          )}
          <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
            <img src={user.photoURL || ''} className="w-7 h-7 rounded-full shadow-sm" alt="User" />
            <span className="text-sm font-medium hidden md:inline">{user.displayName}</span>
            <button onClick={logout} className="p-1 hover:text-red-500 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
        <AnimatePresence mode="wait">
          {!selectedDepartment ? (
            <motion.div 
              key="departments"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <header className="text-center md:text-right space-y-4">
                <div className="inline-block bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-bold mb-2">
                  الأقسام والفرق الدراسية
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-slate-900">اختر الفرقة الدراسية</h1>
                <p className="text-slate-500 max-w-2xl font-medium">بوابتك للوصول إلى كافة المحاضرات والمذكرات الخاصة بقسمك.</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {DEPARTMENTS.map((dept, idx) => (
                  <motion.div
                    key={dept.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.03 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => {
                      setSelectedDepartment(dept);
                      setSearchQuery('');
                    }}
                    className="group cursor-pointer"
                  >
                    <div className="bg-white p-8 rounded-[2rem] border border-slate-200 transition-all duration-300 shadow-sm group-hover:shadow-2xl group-hover:border-indigo-200 relative overflow-hidden h-full flex flex-col items-center text-center">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-[4rem] group-hover:bg-indigo-600 transition-colors duration-500 -z-10 opacity-30" />
                      <div className="mb-6 p-5 bg-slate-50 rounded-2xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-sm">
                        <GraduationCap className="w-8 h-8" />
                      </div>
                      <h3 className="text-2xl font-bold mb-2 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{dept.name}</h3>
                      <p className="text-sm font-bold text-slate-400">{dept.uni}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : !selectedSubject ? (
            <motion.div 
              key="subjects"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center gap-4 mb-4">
                <button 
                  onClick={() => setSelectedDepartment(null)}
                  className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>

              <header className="text-center md:text-right space-y-4">
                <div className="inline-block bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-bold mb-2">
                  {selectedDepartment.name}
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-slate-900">المواد الدراسية</h1>
                <p className="text-slate-500 max-w-2xl font-medium">{selectedDepartment.uni} - اختر المادة العلمية لاستعراض المحاضرات والملفات الملحقة بها.</p>
                <div className="relative max-w-xl">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input 
                    type="text" 
                    placeholder="ابحث عن مادة أو محاضرة..." 
                    className="w-full bg-white border border-slate-200 rounded-2xl py-4 pr-12 pl-4 focus:ring-4 focus:ring-indigo-100 outline-none transition-all shadow-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {subjects
                  .filter(s => s.name.includes(searchQuery))
                  .map((sub, idx) => (
                    <motion.div
                      key={sub.id}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ scale: 1.03 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => setSelectedSubject(sub)}
                      className="group cursor-pointer"
                    >
                      <div className="bg-white p-8 rounded-[2rem] border border-slate-200 transition-all duration-300 shadow-sm group-hover:shadow-2xl group-hover:border-indigo-200 relative overflow-hidden h-full flex flex-col items-center text-center">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-[4rem] group-hover:bg-indigo-600 transition-colors duration-500 -z-10 opacity-30" />
                        <div className="mb-6 p-5 bg-slate-50 rounded-2xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-sm">
                          {getIcon(sub.icon || 'BookOpen')}
                        </div>
                        <h3 className="text-xl font-bold mb-3 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{sub.name}</h3>
                        <p className="text-sm text-slate-400 line-clamp-2">{sub.description || 'اضغط لاستعراض محتويات المادة والمحاضرات المسجلة.'}</p>
                      </div>
                    </motion.div>
                  ))
                }
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="lectures"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setSelectedSubject(null)}
                  className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
                <div>
                  <h2 className="text-3xl font-black text-slate-900">{selectedSubject.name}</h2>
                  <p className="text-slate-500 text-sm">قائمة المحاضرات المتوفرة</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {lectures.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200 text-slate-400">
                    <Video className="w-16 h-16 mx-auto mb-4 opacity-10" />
                    <p>لا توجد محاضرات مرفوعة حالياً لهذه المادة</p>
                  </div>
                ) : (
                  lectures.map((lec, idx) => (
                    <motion.div 
                      key={lec.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-lg transition-shadow"
                    >
                      <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="w-14 h-14 bg-indigo-100 flex items-center justify-center rounded-xl text-indigo-600 flex-shrink-0">
                          <PlayCircle className="w-8 h-8" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-lg text-slate-800 truncate">{lec.title}</h4>
                          <p className="text-sm text-slate-500 line-clamp-1">{lec.description}</p>
                          <span className="text-[10px] uppercase font-bold text-slate-300 mt-1 block">
                            {new Date(lec.createdAt?.seconds * 1000).toLocaleDateString('ar-EG')}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 w-full md:w-auto">
                        {lec.videoUrl && (
                          <a 
                            href={lec.videoUrl} 
                            target="_blank" 
                            rel="noreferrer"
                            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-100"
                          >
                            <Video className="w-5 h-5" />
                            مشاهدة
                          </a>
                        )}
                        {lec.fileUrl && (
                          <div className="flex flex-col items-center gap-1 flex-1 md:flex-none w-full md:w-auto">
                            <a 
                              href={lec.fileUrl} 
                              target="_blank" 
                              rel="noreferrer"
                              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all shadow-sm w-full md:w-auto ${!lec.videoUrl ? 'bg-emerald-600 text-white hover:bg-emerald-700 justify-center' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 justify-center'}`}
                              title="تحميل للمشاهدة بدون إنترنت"
                            >
                              <Download className="w-5 h-5" />
                              <span>{lec.videoUrl ? 'تحميل' : 'تحميل الملف'}</span>
                            </a>
                            {lec.fileSize && (
                               <span className="text-xs text-slate-500 font-medium font-mono">{lec.fileSize}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {isAdminPanelOpen && (
          <AdminPanel 
            subjects={subjects} 
            onClose={() => setIsAdminPanelOpen(false)} 
          />
        )}
      </AnimatePresence>

      <footer className="mt-20 py-12 text-center border-t border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <h3 className="text-xl font-black text-slate-800 mb-4 tracking-tight">المنصة القانونية</h3>
          <p className="text-slate-500 mb-8 max-w-lg mx-auto">
            منصة تعليمية متكاملة لطلاب كلية الشريعة والقانون بدمنهور - الفرقة الثالثة (قسم القانون).
          </p>
          
          <div className="flex justify-center gap-4 mb-8">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="bg-slate-100 p-3 rounded-full text-slate-600 hover:bg-indigo-100 hover:text-indigo-600 transition-colors">
              <Facebook className="w-5 h-5" />
            </a>
            <a href="https://wa.me/" target="_blank" rel="noreferrer" className="bg-slate-100 p-3 rounded-full text-slate-600 hover:bg-indigo-100 hover:text-indigo-600 transition-colors">
              <MessageCircle className="w-5 h-5" />
            </a>
            <a href="mailto:kekobeso12@gmail.com" className="bg-slate-100 p-3 rounded-full text-slate-600 hover:bg-indigo-100 hover:text-indigo-600 transition-colors">
              <Mail className="w-5 h-5" />
            </a>
            <a href="#" className="bg-slate-100 p-3 rounded-full text-slate-600 hover:bg-indigo-100 hover:text-indigo-600 transition-colors">
              <Globe className="w-5 h-5" />
            </a>
          </div>

          <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-slate-400 text-sm font-medium">© {new Date().getFullYear()} كافة الحقوق محفوظة</p>
            <p className="text-slate-500 text-sm font-medium flex items-center justify-center gap-2">
              تم التطوير بحب <Heart className="w-4 h-4 text-rose-500 fill-rose-500" /> بواسطة <span className="font-bold text-slate-800">Mohamed Hagag</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
