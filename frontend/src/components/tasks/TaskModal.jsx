import React, { useState, useEffect } from 'react';
import { useTasks } from '../../context/TaskContext';

export default function TaskModal() {
  const {
    isTaskModalOpen,
    modalMode,
    selectedTask,
    closeTaskModal,
    addTask,
    updateTask,
  } = useTasks();

  const [formData, setFormData] = useState({
    title: '',
    course: 'CS 106B',
    dueDate: '',
    priority: 'medium',
    status: 'pending',
    progress: 0,
    description: '',
  });
  const [submitError, setSubmitError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setSubmitError('');
    if (selectedTask && modalMode === 'edit') {
      setFormData({
        title: selectedTask.title || '',
        course: selectedTask.course || 'CS 106B',
        dueDate: selectedTask.dueDate || '',
        priority: selectedTask.priority || 'medium',
        status: selectedTask.status || 'pending',
        progress: selectedTask.progress || 0,
        description: selectedTask.description || '',
      });
    } else {
      setFormData({
        title: '',
        course: 'CS 106B',
        dueDate: 'Oct 28, 2025 · 11:59 PM',
        priority: 'medium',
        status: 'pending',
        progress: 0,
        description: '',
      });
    }
  }, [selectedTask, modalMode, isTaskModalOpen]);

  if (!isTaskModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!formData.title.trim()) return;

    try {
      setIsSaving(true);
      if (modalMode === 'edit' && selectedTask) {
        await updateTask(selectedTask.id, formData);
      } else {
        await addTask(formData);
      }
      closeTaskModal();
    } catch (err) {
      setSubmitError(err.message || 'Unable to save task.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-50 flex items-center justify-center p-space-md animate-in fade-in duration-200">
      <div
        className="bg-surface-container-lowest rounded-xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all duration-200 scale-100 opacity-100"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="px-space-lg py-space-md bg-surface-container-low flex items-center justify-between border-b border-surface-container">
          <div className="flex items-center gap-space-sm">
            <span className="p-2 rounded-lg bg-primary-container text-on-primary">
              <span className="material-symbols-outlined text-lg">
                {modalMode === 'edit' ? 'edit_note' : 'edit_calendar'}
              </span>
            </span>
            <div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                {modalMode === 'edit' ? 'Edit Academic Deliverable' : 'Add Academic Assignment'}
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                {modalMode === 'edit' ? 'Update progress, priority, and deadlines' : 'Fill in syllabus requirements and deadlines'}
              </p>
            </div>
          </div>
          <button
            onClick={closeTaskModal}
            className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg hover:bg-surface-container transition-colors"
            type="button"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit}>
          <div className="p-space-lg flex flex-col gap-space-md max-h-[75vh] overflow-y-auto">
            {submitError && (
              <div className="p-2.5 rounded-lg bg-error-container text-on-error-container text-xs font-semibold">
                {submitError}
              </div>
            )}
            {/* Title */}
            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-1 font-semibold">
                Task Title <span className="text-error">*</span>
              </label>
              <input
                className="w-full bg-surface-container-low focus:bg-surface-container-lowest px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/40 border border-transparent focus:border-primary/20 transition-all"
                placeholder="e.g., Final Research Paper Outline"
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            {/* Course & Target Date Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1 font-semibold">Course Code</label>
                <div className="relative">
                  <select
                    className="w-full appearance-none bg-surface-container-low focus:bg-surface-container-lowest px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40 pr-8"
                    value={formData.course}
                    onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                  >
                    <option value="CS 106B">CS 106B</option>
                    <option value="MATH 51">MATH 51</option>
                    <option value="PSYC 1">PSYC 1</option>
                    <option value="ENGL 10">ENGL 10</option>
                    <option value="PHYS 41">PHYS 41</option>
                    <option value="CS 229">CS 229</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-2.5 top-2.5 text-base pointer-events-none text-outline">
                    expand_more
                  </span>
                </div>
              </div>
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1 font-semibold">Target Submission</label>
                <input
                  className="w-full bg-surface-container-low focus:bg-surface-container-lowest px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                  type="text"
                  placeholder="e.g., Oct 28, 2025 · 11:59 PM"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                />
              </div>
            </div>

            {/* Priority Weight Radio Selector */}
            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-1.5 font-semibold">Priority Weight</label>
              <div className="grid grid-cols-3 gap-space-sm">
                {[
                  { value: 'low', label: 'Low', activeClass: 'bg-secondary-fixed text-on-secondary-fixed font-semibold' },
                  { value: 'medium', label: 'Medium', activeClass: 'bg-amber-100 text-amber-800 font-semibold' },
                  { value: 'high', label: 'High', activeClass: 'bg-error-container text-on-error-container font-semibold' },
                ].map((p) => {
                  const isActive = formData.priority === p.value;
                  return (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, priority: p.value })}
                      className={`py-2 px-space-sm rounded-lg font-label-md text-label-md text-center transition-all ${
                        isActive
                          ? p.activeClass + ' shadow-sm'
                          : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Current Status Pills */}
            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-1.5 font-semibold">Current Status</label>
              <div className="grid grid-cols-3 gap-space-sm">
                {[
                  { value: 'pending', label: 'Pending', activeClass: 'bg-surface-container-high text-on-surface font-semibold' },
                  { value: 'inprogress', label: 'In Progress', activeClass: 'bg-primary-container text-on-primary font-semibold' },
                  { value: 'completed', label: 'Completed', activeClass: 'bg-tertiary-fixed text-on-tertiary-fixed-variant font-semibold' },
                ].map((s) => {
                  const isActive = formData.status === s.value;
                  return (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => {
                        const newStatus = s.value;
                        const newProgress = newStatus === 'completed' ? 100 : (newStatus === 'pending' ? 0 : 50);
                        setFormData({ ...formData, status: newStatus, progress: newProgress });
                      }}
                      className={`py-2 px-space-sm rounded-lg font-label-md text-label-md text-center transition-all ${
                        isActive
                          ? s.activeClass + ' shadow-sm'
                          : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Progress Slider */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="font-label-md text-label-md text-on-surface font-semibold">Task Progress</label>
                <span className="font-label-sm text-label-sm font-bold text-primary">{formData.progress}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={formData.progress}
                onChange={(e) => {
                  const prog = parseInt(e.target.value, 10);
                  const newStatus = prog === 100 ? 'completed' : (prog === 0 ? 'pending' : 'inprogress');
                  setFormData({ ...formData, progress: prog, status: newStatus });
                }}
                className="w-full accent-primary cursor-pointer"
              />
            </div>

            {/* Description / Notes */}
            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-1 font-semibold">
                Deliverable Brief & Notes
              </label>
              <textarea
                className="w-full bg-surface-container-low focus:bg-surface-container-lowest px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none transition-all"
                placeholder="Paste grading rubric details, partner info, or study questions..."
                rows="3"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            {/* Visual Attachment Upload Box */}
            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-1 font-semibold">
                Upload Rubric or Slides
              </label>
              <div className="border-2 border-dashed border-surface-container-high rounded-xl p-space-md text-center bg-surface-container-low/40 hover:bg-surface-container-low transition-colors cursor-pointer">
                <span className="material-symbols-outlined text-primary text-2xl mb-1">upload_file</span>
                <p className="font-label-sm text-label-sm text-on-surface">Drop syllabus, lecture slides or rubric here</p>
                <p className="font-body-sm text-body-sm text-outline text-xs mt-0.5">PDF, DOCX, ZIP up to 25MB</p>
              </div>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="px-space-lg py-space-md bg-surface-container-low flex items-center justify-end gap-space-sm border-t border-surface-container">
            <button
              onClick={closeTaskModal}
              className="px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container font-label-lg text-label-lg transition-colors"
              type="button"
            >
              Cancel
            </button>
            <button
              className="bg-primary hover:bg-primary-container text-on-primary px-space-lg py-space-sm rounded-lg font-label-lg text-label-lg shadow-sm hover:shadow-md transition-all active:scale-95"
              type="submit"
            >
              {modalMode === 'edit' ? 'Update Deliverable' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
