import React, { useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Subject, Lecture, OperationType } from '../types';
import { handleFirestoreError } from '../lib/error-handler';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Video, 
  FileDown, 
  X, 
  BookOpen, 
  ExternalLink 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminPanelProps {
  subjects: Subject[];
  onClose: () => void;
}

export default function AdminPanel({ subjects, onClose }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'subjects' | 'lectures'>('subjects');
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [isAddingLecture, setIsAddingLecture] = useState(false);
  
  // Subject Form
  const [subName, setSubName] = useState('');
  const [subDesc, setSubDesc] = useState('');
  const [subOrder, setSubOrder] = useState(0);

  // Lecture Form
  const [lecTitle, setLecTitle] = useState('');
  const [lecSubId, setLecSubId] = useState('');
  const [lecVideoUrl, setLecVideoUrl] = useState('');
  const [lecFileUrl, setLecFileUrl] = useState('');
  const [lecFileSize, setLecFileSize] = useState('');
  const [lecDesc, setLecDesc] = useState('');
  const [lecType, setLecType] = useState<'video' | 'file' | 'both'>('video');
  const [lecError, setLecError] = useState('');

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'subjects'), {
        name: subName,
        description: subDesc,
        order: Number(subOrder),
        icon: 'BookOpen'
      });
      setIsAddingSubject(false);
      setSubName('');
      setSubDesc('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'subjects');
    }
  };

  const handleAddLecture = async (e: React.FormEvent) => {
    e.preventDefault();
    setLecError('');
    if (!lecSubId) return setLecError('برجاء اختيار المادة');
    
    // Validation based on type
    if (lecType === 'video' && !lecVideoUrl) return setLecError('برجاء إضافة رابط الفيديو');
    if (lecType === 'file' && !lecFileUrl) return setLecError('برجاء إضافة رابط الملف');
    if (lecType === 'both' && (!lecVideoUrl || !lecFileUrl)) return setLecError('برجاء إضافة رابط الفيديو والملف');

    try {
      await addDoc(collection(db, 'lectures'), {
        subjectId: lecSubId,
        title: lecTitle,
        description: lecDesc,
        videoUrl: lecType === 'file' ? '' : lecVideoUrl,
        fileUrl: lecType === 'video' ? '' : lecFileUrl,
        fileSize: lecType === 'video' ? '' : lecFileSize,
        type: lecType,
        uploadedBy: auth.currentUser?.uid,
        createdAt: serverTimestamp()
      });
      setIsAddingLecture(false);
      setLecTitle('');
      setLecVideoUrl('');
      setLecFileUrl('');
      setLecFileSize('');
      setLecDesc('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'lectures');
    }
  };

  const deleteSubject = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'subjects', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `subjects/${id}`);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
        dir="rtl"
      >
        <div className="p-6 border-b flex justify-between items-center bg-slate-50">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            لوحة الإدارة
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex border-b">
          <button 
            onClick={() => setActiveTab('subjects')}
            className={`flex-1 py-4 font-semibold transition-colors ${activeTab === 'subjects' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            إدارة المواد
          </button>
          <button 
            onClick={() => setActiveTab('lectures')}
            className={`flex-1 py-4 font-semibold transition-colors ${activeTab === 'lectures' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            إضافة محاضرة
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'subjects' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">المواد الحالية</h3>
                <div className="flex gap-2">
                  <button 
                    disabled={isAddingLecture}
                    onClick={async (e) => {
                      const btn = e.currentTarget;
                      btn.disabled = true;
                      btn.textContent = 'جاري التحديث...';
                      try {
                        // Delete all subjects
                        for(const sub of subjects) {
                          try {
                            await deleteDoc(doc(db, 'subjects', sub.id));
                          } catch(e) {
                            console.error('Failed to delete subject', e);
                          }
                        }
                        // Add new subjects
                        const SUBJECT_LIST = [
                          { name: 'فقه شافعي', icon: 'BookOpen', order: 1 },
                          { name: 'أصول الفقه شافعي', icon: 'History', order: 2 },
                          { name: 'قضاء إداري ودستوري', icon: 'Flag', order: 3 },
                          { name: 'مرافعات مدنية', icon: 'Scale', order: 4 },
                          { name: 'أحوال شخصية', icon: 'Users', order: 5 },
                          { name: 'جنائي خاص', icon: 'Gavel', order: 6 },
                          { name: 'قانون تجاري', icon: 'Building', order: 7 },
                        ];
                        for(const sub of SUBJECT_LIST) {
                          try {
                            await addDoc(collection(db, 'subjects'), sub);
                          } catch(e) {
                            console.error('Failed to add subject', e);
                          }
                        }
                      } finally {
                        btn.disabled = false;
                        btn.textContent = 'إعادة الضبط للمواد الجديدة';
                      }
                    }}
                    className="bg-red-50 text-red-600 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-red-100 transition-colors text-sm font-bold disabled:opacity-50"
                  >
                   إعادة الضبط للمواد الجديدة
                  </button>
                  <button 
                    onClick={() => setIsAddingSubject(!isAddingSubject)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition-colors"
                  >
                    <Plus className="w-5 h-5" /> إضافة مادة جديدة
                  </button>
                </div>
              </div>

              {isAddingSubject && (
                <form onSubmit={handleAddSubject} className="bg-slate-50 p-4 rounded-xl border border-indigo-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input 
                    type="text" 
                    placeholder="اسم المادة" 
                    className="p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    required
                  />
                  <input 
                    type="number" 
                    placeholder="الترتيب" 
                    className="p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={subOrder}
                    onChange={(e) => setSubOrder(Number(e.target.value))}
                    required
                  />
                  <textarea 
                    placeholder="وصف المادة" 
                    className="p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none md:col-span-2"
                    value={subDesc}
                    onChange={(e) => setSubDesc(e.target.value)}
                  />
                  <div className="md:col-span-2 flex justify-end gap-2">
                    <button type="button" onClick={() => setIsAddingSubject(false)} className="px-4 py-2 text-slate-600">إلغاء</button>
                    <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold">حفظ المادة</button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 gap-3">
                {subjects.map(sub => (
                  <div key={sub.id} className="flex items-center justify-between p-4 bg-white border rounded-xl hover:shadow-md transition-shadow">
                    <div>
                      <div className="font-bold text-lg">{sub.name}</div>
                      <div className="text-sm text-slate-500">{sub.description}</div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => deleteSubject(sub.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-5 h-5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'lectures' && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-slate-800">إضافة محتوى جديد</h3>
              {lecError && <div className="bg-red-50 text-red-600 p-4 rounded-xl text-center font-bold">{lecError}</div>}
              <form onSubmit={handleAddLecture} className="space-y-5 max-w-2xl mx-auto bg-slate-50 p-8 rounded-3xl border border-slate-100 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">اختر المادة</label>
                    <select 
                      className="w-full p-3.5 border border-slate-200 rounded-xl bg-white focus:ring-4 focus:ring-indigo-100 transition-all outline-none"
                      value={lecSubId}
                      onChange={(e) => setLecSubId(e.target.value)}
                      required
                    >
                      <option value="">-- اختر مادة --</option>
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">عنوان المحتوى</label>
                    <input 
                      type="text" 
                      className="w-full p-3.5 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-100 transition-all outline-none"
                      placeholder="مثال: المحاضرة الأولى - مقدمة"
                      value={lecTitle}
                      onChange={(e) => setLecTitle(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">نوع المحتوى</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'video', label: 'فيديو فقط', icon: <Video className="w-4 h-4" /> },
                      { id: 'file', label: 'ملف فقط', icon: <FileDown className="w-4 h-4" /> },
                      { id: 'both', label: 'فيديو وملف', icon: <Plus className="w-4 h-4" /> }
                    ].map(type => (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setLecType(type.id as any)}
                        className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all font-bold text-sm ${lecType === type.id ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'}`}
                      >
                        {type.icon}
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {(lecType === 'video' || lecType === 'both') && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-2 overflow-hidden"
                    >
                      <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                        <Video className="w-4 h-4 text-indigo-500" /> رابط الفيديو (YouTube/Drive)
                      </label>
                      <input 
                        type="url" 
                        className="w-full p-3.5 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-100 outline-none"
                        placeholder="https://..."
                        value={lecVideoUrl}
                        onChange={(e) => setLecVideoUrl(e.target.value)}
                        required={lecType !== 'file'}
                      />
                    </motion.div>
                  )}

                  {(lecType === 'file' || lecType === 'both') && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-2 overflow-hidden"
                    >
                      <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                        <FileDown className="w-4 h-4 text-indigo-500" /> رابط الملف (PDF/Doc)
                      </label>
                      <input 
                        type="url" 
                        className="w-full p-3.5 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-100 outline-none"
                        placeholder="رابط التحميل المباشر"
                        value={lecFileUrl}
                        onChange={(e) => setLecFileUrl(e.target.value)}
                        required={lecType !== 'video'}
                      />
                      <label className="text-sm font-bold text-slate-700 flex items-center gap-2 mt-2">
                         حجم الملف (اختياري)
                      </label>
                      <input 
                        type="text" 
                        className="w-full p-3.5 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-100 outline-none"
                        placeholder="مثال: 5 MB"
                        value={lecFileSize}
                        onChange={(e) => setLecFileSize(e.target.value)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">وصف إضافي</label>
                  <textarea 
                    className="w-full p-3.5 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-100 outline-none min-h-[100px]"
                    placeholder="اكتب تفاصيل المحاضرة هنا..."
                    value={lecDesc}
                    onChange={(e) => setLecDesc(e.target.value)}
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 active:scale-[0.98]"
                >
                  نشر المحتوى
                </button>
              </form>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
