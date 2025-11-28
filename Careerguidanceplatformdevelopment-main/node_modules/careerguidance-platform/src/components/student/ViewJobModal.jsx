import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Loader2, AlertCircle, Briefcase, MapPin, DollarSign, Clock } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { toast } from 'sonner';
import { createNotification, logActivity } from '../shared/NotificationsSystem';

export default function ViewJobModal({ job, onClose }) {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  useEffect(() => {
    checkIfApplied();
  }, []);

  const checkIfApplied = async () => {
    try {
      const q = query(
        collection(db, 'jobApplications'),
        where('studentId', '==', currentUser.uid),
        where('jobId', '==', job.id)
      );
      const snapshot = await getDocs(q);
      setHasApplied(!snapshot.empty);
    } catch (error) {
      console.error('Error checking job application:', error);
    }
  };

  const handleApply = async () => {
    if (hasApplied) {
      toast.info('You have already applied for this position');
      return;
    }

    setLoading(true);

    try {
      await addDoc(collection(db, 'jobApplications'), {
        studentId: currentUser.uid,
        jobId: job.id,
        companyId: job.companyId,
        status: 'pending',
        appliedAt: new Date().toISOString()
      });

      toast.success('Application submitted successfully!');
      await createNotification(
        currentUser.uid,
        'Application Submitted',
        `You applied to ${job.title}`,
        'success'
      );
      await createNotification(
        job.companyId,
        'New Job Application',
        `A student applied to ${job.title}`,
        'info'
      );
      await logActivity(
        currentUser.uid,
        'student',
        'job_applied',
        'job',
        job.id,
        { companyId: job.companyId, studentId: currentUser.uid }
      );
      await logActivity(
        job.companyId,
        'company',
        'received_application',
        'job',
        job.id,
        { companyId: job.companyId, studentId: currentUser.uid }
      );
      setHasApplied(true);
    } catch (error) {
      console.error('Error applying for job:', error);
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
        className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Job Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Job Header */}
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center flex-shrink-0">
              <Briefcase className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-2">{job.title}</h1>
              <p className="text-lg text-gray-700 mb-2">{job.companyName}</p>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-blue-100 text-blue-700">
                  <MapPin className="w-3 h-3 mr-1" />
                  {job.location || 'Maseru, Lesotho'}
                </Badge>
                <Badge className="bg-green-100 text-green-700">
                  <DollarSign className="w-3 h-3 mr-1" />
                  {job.salary || 'Competitive'}
                </Badge>
                <Badge className="bg-purple-100 text-purple-700">
                  <Clock className="w-3 h-3 mr-1" />
                  {job.type || 'Full-time'}
                </Badge>
              </div>
            </div>
          </div>

          {/* Job Description */}
          <div>
            <h3 className="font-bold mb-3">Job Description</h3>
            <p className="text-gray-700 whitespace-pre-line">{job.description}</p>
          </div>

          {/* Requirements */}
          {job.requirements && (
            <div>
              <h3 className="font-bold mb-3">Requirements</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-700 whitespace-pre-line">{job.requirements}</p>
              </div>
            </div>
          )}

          {/* Qualifications */}
          {job.qualifications && (
            <div>
              <h3 className="font-bold mb-3">Qualifications</h3>
              <div className="space-y-2">
                {job.qualifications.split('\n').map((qual, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-600 mt-2 flex-shrink-0" />
                    <p className="text-gray-700">{qual}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Benefits */}
          {job.benefits && (
            <div>
              <h3 className="font-bold mb-3">Benefits</h3>
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <p className="text-gray-700 whitespace-pre-line">{job.benefits}</p>
              </div>
            </div>
          )}

          {/* Posted Date */}
          <div className="text-sm text-gray-500">
            Posted: {new Date(job.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Close
            </Button>
            <Button
              className="flex-1 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
              onClick={handleApply}
              disabled={loading || hasApplied}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Applying...
                </>
              ) : hasApplied ? (
                'Already Applied'
              ) : (
                'Apply Now'
              )}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
