import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import { collection, addDoc, query, where, getDocs, getDoc, doc } from 'firebase/firestore';
import { toast } from 'sonner';

import { createNotification, logActivity } from '../shared/NotificationsSystem';

export default function ApplyCourseModal({ course, onClose }) {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [motivation, setMotivation] = useState('');
  const [existingApplications, setExistingApplications] = useState([]);
  const [instituteInfo, setInstituteInfo] = useState(null);

  useEffect(() => {
    checkExistingApplications();
    fetchInstituteInfo();
  }, []);

  const fetchInstituteInfo = async () => {
    try {
      const instituteDoc = await getDoc(doc(db, 'users', course.instituteId));
      if (instituteDoc.exists()) {
        setInstituteInfo(instituteDoc.data());
      }
    } catch (error) {
      console.error('Error fetching institute:', error);
    }
  };

  const checkExistingApplications = async () => {
    try {
      // Check applications for this institution
      const q = query(
        collection(db, 'applications'),
        where('studentId', '==', currentUser.uid),
        where('instituteId', '==', course.instituteId)
      );
      const snapshot = await getDocs(q);
      setExistingApplications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error checking applications:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if already applied to this course
    const alreadyApplied = existingApplications.some(app => app.courseId === course.id);
    if (alreadyApplied) {
      toast.error('You have already applied to this course');
      return;
    }

    // No limit on applications - students can apply to unlimited courses

    // Check if student is already admitted to another institution
    try {
      const allApplicationsQuery = query(
        collection(db, 'applications'),
        where('studentId', '==', currentUser.uid),
        where('status', '==', 'admitted')
      );
      const admittedSnapshot = await getDocs(allApplicationsQuery);
      
      if (!admittedSnapshot.empty) {
        toast.error('You are already admitted to another institution. You cannot apply to new courses.');
        return;
      }
    } catch (error) {
      console.error('Error checking admission status:', error);
    }

    setLoading(true);

    try {
      await addDoc(collection(db, 'applications'), {
        studentId: currentUser.uid,
        courseId: course.id,
        instituteId: course.instituteId,
        status: 'pending',
        motivation: motivation,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      toast.success('Application submitted successfully!');
      
      // Notify Institute
      await createNotification(
        course.instituteId,
        'New Application',
        `A student has applied to ${course.name}`,
        'info'
      );

      // Log Activity
      await logActivity(
        currentUser.uid,
        'student',
        'applied_course',
        'course',
        course.name,
        { instituteId: course.instituteId, courseId: course.id }
      );

      onClose();
    } catch (error) {
      console.error('Error submitting application:', error);
      toast.error('Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Apply to Course</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Course Info */}
          <div className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-blue-200">
            <h3 className="font-bold text-lg mb-2">{course.name}</h3>
            <p className="text-gray-700 mb-2">{instituteInfo?.institutionName}</p>
            <p className="text-sm text-gray-600 mb-2">Faculty: {course.faculty}</p>
            <p className="text-sm text-gray-600">Duration: {course.duration || '3 Years'}</p>
          </div>

          {/* Application Info */}
          {existingApplications.length > 0 && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <CheckCircle className="w-5 h-5 text-blue-600 inline mr-2" />
              <span className="text-sm text-blue-700">
                You have {existingApplications.length} application(s) to this institution.
              </span>
            </div>
          )}

          {/* Requirements */}
          <div>
            <h3 className="font-bold mb-3">Course Requirements</h3>
            <div className="space-y-2">
              {course.requirements ? (
                <p className="text-sm text-gray-700">{course.requirements}</p>
              ) : (
                <p className="text-sm text-gray-500">No specific requirements listed</p>
              )}
            </div>
          </div>

          {/* Application Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="motivation">
                Motivation Letter *
                <span className="text-sm text-gray-500 ml-2">(Why do you want to study this course?)</span>
              </Label>
              <Textarea
                id="motivation"
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
                placeholder="Explain your interest in this course and why you're a good fit..."
                required
                rows={6}
                className="mt-2"
              />
            </div>

            {/* Important Notes */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-700 font-medium mb-2">Important Notes:</p>
              <ul className="text-xs text-blue-600 space-y-1 list-disc list-inside">
                <li>You can apply to unlimited courses at any institution</li>
                <li>Applications will be reviewed by the institution</li>
                <li>You will be notified once a decision is made</li>
                <li>If admitted to multiple institutions, you must choose one</li>
              </ul>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit Application'
                )}
              </Button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
