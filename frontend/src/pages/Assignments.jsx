import React, { useEffect, useState, useCallback } from 'react';
import API from '../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext.jsx';

const Assignments = ({ previewStudentView }) => {
  const { user } = useAuth();
  const userId = user?._id || user?.id;
  const isStudentPreview = previewStudentView && user?.role === 'teacher';
  const allowSubmission = user?.role === 'student';
  const effectiveRole = isStudentPreview ? 'student' : user?.role;
  const [assignments, setAssignments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', subject: '', dueDate: '', class: '', maxMarks: 100, attachments: [] });
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [submissionFiles, setSubmissionFiles] = useState({});
  const [submitting, setSubmitting] = useState({});
  const [loadingAssignments, setLoadingAssignments] = useState(true);

  const fetchAssignments = useCallback(async () => {
    setLoadingAssignments(true);
    try {
      const res = await API.get('/assignment', {
        params: isStudentPreview ? { previewStudent: true } : {}
      });
      console.log('Fetched assignments:', res.data);
      res.data.forEach((a, idx) => {
        console.log(`Assignment ${idx} submissions:`, a.submissions);
      });
      setAssignments(res.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Unable to load assignments');
    } finally {
      setLoadingAssignments(false);
    }
  }, [isStudentPreview]);

  useEffect(() => {
    fetchAssignments();
    const loadClasses = async () => {
      if (!isStudentPreview && user?.role === 'teacher') {
        try {
          const res = await API.get('/teacher/classes');
          setClasses(res.data);
        } catch (err) {
          console.warn('Unable to load teacher classes:', err.response?.data?.message || err.message || err);
          setClasses([]);
        }
      }
    };
    loadClasses();
  }, [fetchAssignments, isStudentPreview, user?.role]);

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
  
  const uploadFileToServer = async (file) => {
    console.log('uploadFileToServer called with file:', file);
    const formData = new FormData();
    formData.append('file', file);
    console.log('formData:', formData);
    const res = await API.post('/assignment/upload', formData);
    console.log('uploadFileToServer returned:', res);
    return res.data;
  };

  const handleFileSelect = (file, setFile) => {
    console.log('handleFileSelect called! file:', file, 'setFile:', setFile);
    if (!file) {
      setFile(null);
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error(`File size too large (${(file.size / (1024 * 1024)).toFixed(2)} MB). Maximum allowed size is 10 MB.`);
      setFile(null);
      return;
    }
    console.log('Setting file:', file);
    setFile(file);
  };

  const handleUploadAttachment = async () => {
    console.log('handleUploadAttachment called! attachmentFile:', attachmentFile);
    if (!attachmentFile) {
      toast.error('Please select a file');
      return;
    }
    setUploadingAttachment(true);
    try {
      console.log('Calling uploadFileToServer with:', attachmentFile);
      const uploadResponse = await uploadFileToServer(attachmentFile);
      console.log('Upload success:', uploadResponse);
      const attachment = {
        url: uploadResponse.url,
        public_id: uploadResponse.public_id,
        fileName: attachmentFile.name,
        name: attachmentFile.name
      };
      setForm((prev) => ({ ...prev, attachments: [...(prev.attachments || []), attachment] }));
      setAttachmentFile(null);
      toast.success('✅ Attachment uploaded successfully!');
    } catch (err) {
      console.error('Upload error:', err);
      toast.error(err.response?.data?.message || err.message || '❌ Upload failed');
    } finally {
      setUploadingAttachment(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    console.log('handleCreate called! e:', e);
    console.log('form:', form);
    // Extra check to make sure only teachers can create assignments
    if (user?.role !== 'teacher' || isStudentPreview) {
      toast.error('Only teachers can create assignments');
      return;
    }
    try {
      const payload = {
        title: form.title,
        description: form.description,
        subject: form.subject,
        dueDate: form.dueDate,
        class: form.class,
        maxMarks: form.maxMarks,
        attachments: (form.attachments || []).map((attachment) => ({
          url: attachment.url,
          fileName: attachment.name || attachment.fileName,
          public_id: attachment.public_id
        }))
      };
      console.log('Calling API.post with payload:', payload);
      await API.post('/assignment', payload);
      toast.success('✅ Assignment published successfully!');
      setShowForm(false);
      setForm({ title: '', description: '', subject: '', dueDate: '', class: '', maxMarks: 100, attachments: [] });
      fetchAssignments();
    } catch (err) {
      console.error('Assignment create error:', err);
      toast.error(err.response?.data?.message || err.message || '❌ Failed to create assignment');
    }
  };

  const handleSubmit = async (id) => {
    const file = submissionFiles[id];
    if (!file) return toast.error('Please choose a file to submit');

    setSubmitting((prev) => ({ ...prev, [id]: true }));
    try {
      const uploadResponse = await uploadFileToServer(file);
      const fileUrl = uploadResponse.url || uploadResponse.secure_url || uploadResponse;
      await API.post(`/assignment/${id}/submit`, { fileUrl });
      toast.success('Assignment submitted');
      setSubmissionFiles((prev) => ({ ...prev, [id]: null }));
      fetchAssignments();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Submission failed');
    } finally {
      setSubmitting((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleFileChange = (assignmentId, file) => {
    if (file && file.size > MAX_FILE_SIZE) {
      toast.error(`File size too large (${(file.size / (1024 * 1024)).toFixed(2)} MB). Maximum allowed size is 10 MB.`);
      setSubmissionFiles((prev) => ({ ...prev, [assignmentId]: null }));
      return;
    }
    setSubmissionFiles((prev) => ({ ...prev, [assignmentId]: file }));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Assignment Portfolio</h1>
          <p className="mt-2 text-slate-600">Manage and submit classroom assignments with file attachments.</p>
          {isStudentPreview && (
            <p className="mt-2 text-sm font-medium text-rose-600">Student view preview mode: you are previewing this page as a student.</p>
          )}
        </div>
        {user?.role === 'teacher' && !isStudentPreview && (
          <button onClick={() => setShowForm(!showForm)} className="rounded-full bg-indigo-600 px-5 py-3 text-white font-semibold shadow hover:bg-indigo-500 transition">
            {showForm ? 'Cancel' : 'Create Assignment'}
          </button>
        )}
      </div>

      {showForm && user?.role === 'teacher' && !isStudentPreview && (
        <form onSubmit={handleCreate} className="bg-white p-6 rounded-3xl shadow-lg border border-slate-200 mb-6">
          <div className="grid gap-4 lg:grid-cols-2">
            <input placeholder="Title" className="w-full rounded-2xl border px-4 py-3" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <input placeholder="Subject" className="w-full rounded-2xl border px-4 py-3" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
            <select className="w-full rounded-2xl border px-4 py-3" value={form.class} onChange={(e) => setForm({ ...form, class: e.target.value })} required>
              <option value="">Select Class</option>
              {classes.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
            <input type="date" className="w-full rounded-2xl border px-4 py-3" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required />
          </div>

          <textarea placeholder="Description" className="mt-4 w-full rounded-3xl border px-4 py-3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} />

          <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_auto]">
            <label className="flex flex-col gap-2 rounded-3xl border border-slate-300 bg-slate-50 p-4">
              <span className="font-medium text-slate-700">Upload Assignment Resource</span>
              <input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.txt" onChange={(e) => handleFileSelect(e.target.files?.[0] || null, setAttachmentFile)} />
            </label>
            <button type="button" onClick={handleUploadAttachment} disabled={!attachmentFile || uploadingAttachment} className="rounded-3xl bg-emerald-600 px-6 py-3 text-white font-semibold hover:bg-emerald-500 transition disabled:cursor-not-allowed disabled:opacity-50">
              {uploadingAttachment ? 'Uploading...' : 'Upload File'}
            </button>
          </div>

          {form.attachments.length > 0 && (
            <div className="mt-4 rounded-3xl bg-slate-100 p-4">
              <h3 className="text-sm font-semibold text-slate-700">Uploaded attachments</h3>
              <ul className="mt-3 space-y-2 text-slate-600">
                {form.attachments.map((attachment, index) => (
                  <li key={index}>
                    <a href={attachment.url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">{attachment.name || 'Attachment file'}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button type="submit" className="mt-5 rounded-3xl bg-indigo-600 px-6 py-3 text-white font-semibold hover:bg-indigo-500 transition">Publish Assignment</button>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {loadingAssignments ? (
          <div className="col-span-full rounded-[2rem] border border-slate-200 bg-white p-6 text-center text-slate-600 shadow-sm">
            Loading assignments...
          </div>
        ) : assignments.length === 0 ? (
          <div className="col-span-full rounded-[2rem] border border-slate-200 bg-white p-6 text-center text-slate-600 shadow-sm">
            No assignments available yet. If you think this is wrong, ask your teacher to confirm your class assignment.
          </div>
        ) : assignments.map((a) => {
          const studentSubmission = a.submissions?.find((sub) => {
            const submissionStudentId = sub.student?._id?.toString?.() || sub.student?.toString?.();
            return submissionStudentId === userId;
          });
          return (
            <div key={a._id} className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-200">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-2xl font-semibold text-slate-900">{a.title}</h3>
                  <p className="mt-2 text-slate-600">{a.description}</p>
                </div>
                <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">Due {new Date(a.dueDate).toLocaleDateString()}</div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Subject</p>
                  <p className="mt-2 text-slate-900 font-semibold">{a.subject}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Class</p>
                  <p className="mt-2 text-slate-900 font-semibold">{a.class?.name || 'N/A'}</p>
                </div>
              </div>

              {a.attachments?.length > 0 && (
                <div className="mt-5 rounded-3xl bg-slate-100 p-4">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Assignment Files</p>
                  <ul className="mt-3 space-y-2">
                    {a.attachments.map((attachment, index) => (
                      <li key={index}>
                        <a href={attachment.url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">{attachment.name || `Attachment ${index + 1}`}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {a.rubric?.length > 0 && (
                <div className="mt-5 rounded-3xl bg-slate-50 p-4 border border-slate-200">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Grading Rubric</p>
                  <ul className="mt-3 space-y-2 text-slate-700">
                    {a.rubric.map((item, idx) => (
                      <li key={idx} className="rounded-2xl bg-white p-3 border border-slate-200">
                        <p className="font-semibold">{item.criteria}</p>
                        <p className="text-sm text-slate-500">Max Marks: {item.maxMarks} | Weight: {item.weight}%</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {a.resubmissionAllowed === false && (
                <div className="mt-5 rounded-3xl bg-rose-50 p-4 text-sm text-rose-700 border border-rose-200">
                  Resubmission is not allowed for this assignment.
                </div>
              )}

              {effectiveRole === 'student' ? (
                <div className="mt-5 rounded-3xl bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-700">Student Submission</p>
                  {studentSubmission ? (
                    <div className="mt-3 space-y-2 text-slate-700">
                      <p>Status: <span className="font-semibold">{studentSubmission.status}</span></p>
                      {studentSubmission.fileUrl && (
                        <p>
                          File: <a href={studentSubmission.fileUrl} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">View uploaded file</a>
                        </p>
                      )}
                      {studentSubmission.marks != null && <p>Marks: {studentSubmission.marks}</p>}
                      {studentSubmission.feedback && <p>Feedback: {studentSubmission.feedback}</p>}
                    </div>
                  ) : allowSubmission ? (
                    <div className="mt-3 space-y-3">
                      <label className="grid gap-2 text-sm font-medium text-slate-700">
                        Upload solution file
                        <input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.txt" onChange={(e) => handleFileChange(a._id, e.target.files?.[0] || null)} className="rounded-2xl border border-slate-300 bg-white p-3" disabled={new Date(a.dueDate) < new Date()} />
                      </label>
                      <button onClick={() => handleSubmit(a._id)} disabled={!submissionFiles[a._id] || submitting[a._id] || new Date(a.dueDate) < new Date()} className="rounded-3xl bg-indigo-600 px-5 py-3 text-white font-semibold hover:bg-indigo-500 transition disabled:cursor-not-allowed disabled:opacity-50">
                        {submitting[a._id] ? 'Submitting...' : 'Upload & Submit'}
                      </button>
                      {new Date(a.dueDate) < new Date() && (
                        <p className="text-sm text-rose-600">Deadline passed. Submission is closed for this assignment.</p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-3 text-sm text-slate-600">
                      <p className="font-medium text-slate-800">Preview only</p>
                      <p>Student submissions are disabled in preview mode.</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-5 rounded-3xl bg-slate-50 p-4">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Student Responses</p>
                  {a.submissions?.length ? (
                    <div className="mt-3 space-y-3">
                      {a.submissions.map((sub, index) => {
                        console.log(`Rendering submission ${index}:`, sub);
                        return (
                          <div key={sub._id || index} className="rounded-3xl border border-slate-200 bg-white p-4">
                            <p className="font-semibold text-slate-900">{sub.student?.user?.name || 'Student'}</p>
                            <p className="text-sm text-slate-500">Roll No: {sub.student?.rollNo || 'N/A'}</p>
                            <p className="text-sm text-slate-500">Student ID: {sub.student?._id || sub.student}</p>
                            <p className="text-sm text-slate-600">Status: {sub.status}</p>
                            {sub.fileUrl && (
                              <a href={sub.fileUrl} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">Download submission</a>
                            )}
                            {sub.marks != null && <p className="text-sm text-slate-600">Marks: {sub.marks}</p>}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-3 text-slate-600">No submissions have been received yet.</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Assignments;
