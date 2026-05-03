/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  Plus, 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp,
  Wallet
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Student {
  id: number;
  name: string;
  rate: number;
}

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [attendance, setAttendance] = useState<string[]>([]);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentRate, setNewStudentRate] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Fetch students on mount
  useEffect(() => {
    fetchStudents();
  }, []);

  // Fetch attendance when student or month changes
  useEffect(() => {
    if (selectedStudent) {
      fetchAttendance(selectedStudent.id, currentMonth);
    }
  }, [selectedStudent, currentMonth]);

  const fetchStudents = async () => {
    try {
      const res = await fetch('/api/students');
      const data = await res.json();
      setStudents(data);
      if (data.length > 0 && !selectedStudent) {
        setSelectedStudent(data[0]);
      }
    } catch (err) {
      console.error('Failed to fetch students', err);
    }
  };

  const fetchAttendance = async (studentId: number, month: Date) => {
    try {
      const monthStr = month.toISOString().slice(0, 7); // YYYY-MM
      const res = await fetch(`/api/attendance/${studentId}?month=${monthStr}`);
      const data = await res.json();
      setAttendance(data);
    } catch (err) {
      console.error('Failed to fetch attendance', err);
    }
  };

  const addStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName || !newStudentRate) return;

    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newStudentName, rate: parseInt(newStudentRate) }),
      });
      const newStudent = await res.json();
      setStudents([...students, newStudent]);
      setSelectedStudent(newStudent);
      setNewStudentName('');
      setNewStudentRate('');
      setIsAdding(false);
    } catch (err) {
      console.error('Failed to add student', err);
    }
  };

  const deleteStudent = async (id: number) => {
    if (!confirm('Bạn có chắc chắn muốn xóa học sinh này?')) return;
    try {
      await fetch(`/api/students/${id}`, { method: 'DELETE' });
      const updated = students.filter(s => s.id !== id);
      setStudents(updated);
      if (selectedStudent?.id === id) {
        setSelectedStudent(updated.length > 0 ? updated[0] : null);
      }
    } catch (err) {
      console.error('Failed to delete student', err);
    }
  };

  const toggleAttendance = async (date: string) => {
    if (!selectedStudent) return;
    try {
      const res = await fetch('/api/attendance/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id: selectedStudent.id, date }),
      });
      const result = await res.json();
      if (result.status === 'added') {
        setAttendance([...attendance, date]);
      } else {
        setAttendance(attendance.filter(d => d !== date));
      }
    } catch (err) {
      console.error('Failed to toggle attendance', err);
    }
  };

  // Calendar Helpers
  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const date = new Date(year, month, 1);
    const days = [];
    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  }, [currentMonth]);

  const changeMonth = (offset: number) => {
    const next = new Date(currentMonth);
    next.setMonth(next.getMonth() + offset);
    setCurrentMonth(next);
  };

  const totalTuition = selectedStudent ? attendance.length * selectedStudent.rate : 0;

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-orange-100 selection:text-orange-900">
      <div className="flex h-screen overflow-hidden">
        
        {/* Sidebar */}
        <aside className="w-80 bg-white border-r border-[#E5E7EB] flex flex-col shrink-0 shadow-sm">
          <div className="p-6 border-bottom border-[#E5E7EB]">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-orange-500 p-2 rounded-xl text-white shadow-lg shadow-orange-200">
                <Users size={24} />
              </div>
              <h1 className="text-xl font-bold tracking-tight">Học Phí Gia Sư</h1>
            </div>

            <button 
              onClick={() => setIsAdding(true)}
              className="w-full flex items-center justify-center gap-2 bg-[#1A1A1A] text-white py-3 rounded-xl font-medium hover:bg-black transition-colors shadow-lg shadow-gray-200 active:scale-[0.98]"
            >
              <Plus size={18} />
              <span>Thêm Học Sinh</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
            <AnimatePresence>
              {students.map((student) => (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className={`group relative flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all ${
                    selectedStudent?.id === student.id 
                    ? 'bg-orange-50 text-orange-900 shadow-sm border border-orange-100' 
                    : 'hover:bg-gray-50'
                  }`}
                  onClick={() => setSelectedStudent(student)}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold ${
                      selectedStudent?.id === student.id ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold">{student.name}</div>
                      <div className="text-sm opacity-60">{student.rate.toLocaleString('vi-VN')} đ/buổi</div>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteStudent(student.id); }}
                    className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            {students.length === 0 && !isAdding && (
              <div className="text-center py-12 text-gray-400">
                <Users className="mx-auto mb-3 opacity-20" size={48} />
                <p>Chưa có học sinh nào</p>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-[#FBFBFB] relative">
          {selectedStudent ? (
            <div className="p-8 max-w-5xl mx-auto">
              
              {/* Header Info */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                <div>
                  <h2 className="text-4xl font-bold tracking-tight mb-2">{selectedStudent.name}</h2>
                  <p className="text-gray-500 flex items-center gap-2">
                    <TrendingUp size={16} />
                    Giá mỗi buổi dạy: <span className="font-bold text-gray-900">{selectedStudent.rate.toLocaleString('vi-VN')} đ</span>
                  </p>
                </div>
                
                <div className="bg-white p-6 rounded-2xl shadow-xl shadow-gray-100 border border-gray-100 flex items-center gap-6 min-w-[300px]">
                  <div className="bg-green-50 p-4 rounded-xl text-green-600">
                    <Wallet size={32} />
                  </div>
                  <div>
                    <div className="text-sm text-gray-400 uppercase font-bold tracking-wider mb-1">Tổng học phí tháng này</div>
                    <div className="text-3xl font-black text-green-600">
                      {totalTuition.toLocaleString('vi-VN')} <span className="text-lg font-medium">đ</span>
                    </div>
                    <div className="text-sm text-gray-400 mt-1">Dựa trên {attendance.length} buổi đã học</div>
                  </div>
                </div>
              </div>

              {/* Calendar Controls */}
              <div className="flex items-center justify-between mb-6 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-4">
                  <CalendarIcon className="text-gray-400" size={20} />
                  <h3 className="text-lg font-bold capitalize">
                    {currentMonth.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })}
                  </h3>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <ChevronLeft size={20} />
                  </button>
                  <button onClick={() => setCurrentMonth(new Date())} className="px-3 py-2 text-sm font-medium hover:bg-gray-100 rounded-lg transition-colors">
                    Tháng hiện tại
                  </button>
                  <button onClick={() => changeMonth(1)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="grid grid-cols-7 border-b border-gray-50 bg-gray-50/50">
                  {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(day => (
                    <div key={day} className="p-4 text-xs font-bold text-gray-400 text-center uppercase tracking-widest">{day}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7">
                  {/* Padding for first day */}
                  {Array.from({ length: (daysInMonth[0].getDay() + 6) % 7 }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-32 border-r border-b border-gray-50 bg-gray-50/20"></div>
                  ))}
                  
                  {daysInMonth.map(day => {
                    const dateStr = day.toISOString().slice(0, 10);
                    const isActive = attendance.includes(dateStr);
                    const isToday = new Date().toDateString() === day.toDateString();

                    return (
                      <div 
                        key={dateStr}
                        onClick={() => toggleAttendance(dateStr)}
                        className={`group h-32 p-3 border-r border-b border-gray-50 cursor-pointer transition-all hover:bg-orange-50/30 relative ${
                          isActive ? 'bg-orange-50/10' : ''
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <span className={`text-lg font-medium ${isToday ? 'bg-orange-500 text-white w-8 h-8 flex items-center justify-center rounded-full -ml-1 -mt-1 shadow-md' : 'text-gray-400'}`}>
                            {day.getDate()}
                          </span>
                          {isActive && (
                            <motion.div 
                              initial={{ scale: 0.5, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="text-green-500"
                            >
                              <CheckCircle2 size={24} />
                            </motion.div>
                          )}
                        </div>
                        {!isActive && (
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Plus className="text-orange-200" size={32} />
                          </div>
                        )}
                        {isActive && (
                          <div className="mt-2">
                            <span className="text-[10px] uppercase font-bold tracking-tighter text-green-600 bg-green-50 px-1.5 py-0.5 rounded">Đi dạy</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-gray-50/50">
              <div className="bg-white p-12 rounded-3xl shadow-xl shadow-gray-200/50 border border-white max-w-sm">
                <Users size={64} className="mx-auto mb-6 text-gray-200" />
                <h2 className="text-2xl font-bold mb-3">Sẵn sàng quản lý học phí?</h2>
                <p className="text-gray-400 mb-8 text-sm">Chọn một học sinh từ danh sách bên trái hoặc thêm học sinh mới để bắt đầu điểm danh tháng này.</p>
                <button 
                  onClick={() => setIsAdding(true)}
                  className="bg-orange-500 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-orange-100 hover:bg-orange-600 transition-all active:scale-95"
                >
                  Thêm học sinh đầu tiên
                </button>
              </div>
            </div>
          )}

          {/* Add Student Modal */}
          <AnimatePresence>
            {isAdding && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
                >
                  <form onSubmit={addStudent} className="p-8">
                    <h3 className="text-2xl font-bold mb-6">Thêm học sinh mới</h3>
                    <div className="space-y-6">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Tên học sinh</label>
                        <input 
                          autoFocus
                          type="text" 
                          value={newStudentName}
                          onChange={(e) => setNewStudentName(e.target.value)}
                          placeholder="VD: Nguyễn Văn A"
                          className="w-full bg-gray-50 border border-gray-100 p-4 rounded-xl outline-none focus:ring-2 focus:ring-orange-500/20 focus:bg-white transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Giá học 1 buổi (đ)</label>
                        <input 
                          type="number" 
                          value={newStudentRate}
                          onChange={(e) => setNewStudentRate(e.target.value)}
                          placeholder="VD: 200000"
                          className="w-full bg-gray-50 border border-gray-100 p-4 rounded-xl outline-none focus:ring-2 focus:ring-orange-500/20 focus:bg-white transition-all"
                        />
                      </div>
                    </div>
                    <div className="mt-10 flex gap-3">
                      <button 
                        type="button" 
                        onClick={() => setIsAdding(false)}
                        className="flex-1 py-4 font-bold text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        Hủy
                      </button>
                      <button 
                        type="submit"
                        className="flex-2 bg-orange-500 text-white py-4 rounded-2xl font-bold shadow-lg shadow-orange-100 hover:bg-orange-600 transition-all active:scale-95"
                      >
                        Xác nhận thêm
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

        </main>
      </div>
    </div>
  );
}

