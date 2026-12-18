import React, { useState } from 'react';
import { Student } from '../types';
import { addInternalNote } from '../lib/firestoreService';
import { X, Save, MessageSquare } from 'lucide-react';

interface Props {
  student: Student;
  onClose: () => void;
  onUpdate: () => void;
}

export default function InternalNotesModal({ student, onClose, onUpdate }: Props) {
  const [note, setNote] = useState('');

  const handleAdd = async () => {
    if (!note.trim()) return;
    await addInternalNote(student.id, note);
    setNote('');
    onUpdate();
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Internal Notes: {student.name}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
            {(student.internalNotes || []).map((n, i) => (
              <div key={i} className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-slate-300">
                <span className="font-bold text-slate-500 block mb-1">{n.date}</span>
                {n.note}
              </div>
            ))}
            {(student.internalNotes || []).length === 0 && (
              <p className="text-xs text-slate-500 italic">No notes added yet.</p>
            )}
          </div>
          
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full bg-slate-950 text-white rounded-xl p-3 text-sm border border-slate-800 focus:border-indigo-500 outline-none"
            placeholder="Add a new note..."
            rows={3}
          />
          <button
            onClick={handleAdd}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-2"
          >
            <Save className="h-4 w-4" />
            Add Note
          </button>
        </div>
      </div>
    </div>
  );
}
