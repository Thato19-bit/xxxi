import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Loader2, CheckCircle, XCircle, User, Clock } from 'lucide-react';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { db } from '../../firebase/config';
import { updateDoc, doc, query, where, collection, getDocs, deleteDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import { createNotification } from '../shared/NotificationsSystem';

export default function ViewApplicationModal({ application, onClose }) {
  const [loading, setLoading] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);

  const handleAdmit = async () => {
    if (!confirm('Are you sure you want to admit this student?')) return;

    setLoading(true);

    try {
      // Check if student is already admitted to another institution
      const existingAdmissionsQuery = query(
        collection(db, 'applications'),
        where('studentId', '==', application.studentId),
        where('status', '==', 'admitted')
      );
      const existingAdmissions = await getDocs(existingAdmissionsQuery);

      if (!existingAdmissions.empty) {
        toast.error('This student is already admitted to another institution');
        setLoading(false);
        return;
      }

      // Check if student is already admitted to another course in this institution
      const sameInstituteAdmissions = query(
        collection(db, 'applications'),
        where('studentId', '==', application.studentId),
        where('instituteId', '==', application.instituteId),
        where('status', '==', 'admitted')
      );
      const sameInstituteResults = await getDocs(sameInstituteAdmissions);

      if (!sameInstituteResults.empty) {
        toast.error('This student is already admitted to another course in your institution');
        setLoading(false);
        return;
      }

      // Admit the student
      await updateDoc(doc(db, 'applications', application.id), {
        status: 'admitted',
        admittedAt: new Date().toISOString()
      });

      await createNotification(
        application.studentId,
        'Application Accepted',
        `Congratulations! You have been admitted to ${application.course?.name} at ${application.instituteName || 'the institution'}.`,
        'success'
      );

      toast.success('Student admitted successfully!');
      onClose();
    } catch (error) {
      console.error('Error admitting student:', error);
      toast.error('Failed to admit student. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleWaitlist = async () => {
    if (!confirm('Are you sure you want to waitlist this student?')) return;

    setLoading(true);

    try {
      await updateDoc(doc(db, 'applications', application.id), {
        status: 'waitlisted',
        waitlistedAt: new Date().toISOString()
      });

      await createNotification(
        application.studentId,
        'Application Waitlisted',
        `Your application for ${application.course?.name} has been placed on the waitlist.`,
        'warning'
      );

      toast.success('Student placed on waitlist');
      onClose();
    } catch (error) {
      console.error('Error waitlisting student:', error);
      toast.error('Failed to waitlist student. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setLoading(true);

    try {
      await updateDoc(doc(db, 'applications', application.id), {
        status: 'rejected',
        rejectionReason: rejectionReason,
        rejectedAt: new Date().toISOString()
      });

      await createNotification(
        application.studentId,
        'Application Update',
        `Your application for ${application.course?.name} was not successful.`,
        'error'
      );

      toast.success('Application rejected');
      onClose();
    } catch (error) {
      console.error('Error rejecting application:', error);
      toast.error('Failed to reject application. Please try again.');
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
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Application Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Student Information */}
          <div className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-blue-200">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <User className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-1">{application.student?.fullName}</h3>
                <p className="text-sm text-gray-600 mb-1">{application.student?.email}</p>
                <p className="text-sm text-gray-600">{application.student?.phone}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600">ID Number</label>
                <p className="font-medium">{application.student?.idNumber}</p>
              </div>
              <div>
                <label className="text-sm text-gray-600">Date of Birth</label>
                <p className="font-medium">{application.student?.dateOfBirth}</p>
              </div>
              <div>
                <label className="text-sm text-gray-600">Gender</label>
                <p className="font-medium capitalize">{application.student?.gender}</p>
              </div>
              <div>
                <label className="text-sm text-gray-600">Application Date</label>
                <p className="font-medium">
                  {new Date(application.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Course Information */}
          <div>
            <h3 className="font-bold mb-3">Applied Course</h3>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="font-medium mb-1">{application.course?.name}</p>
              <p className="text-sm text-gray-600">Faculty: {application.course?.faculty}</p>
            </div>
          </div>

          {/* Motivation Letter */}
          {application.motivation && (
            <div>
              <h3 className="font-bold mb-3">Motivation Letter</h3>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-700 whitespace-pre-line">{application.motivation}</p>
              </div>
            </div>
          )}

          {/* Current Status */}
          <div>
            <h3 className="font-bold mb-3">Current Status</h3>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="font-medium capitalize">{application.status}</p>
            </div>
          </div>

          {/* Rejection Form */}
          {showRejectForm && (
            <div className="space-y-3">
              <Label htmlFor="rejectionReason">Rejection Reason *</Label>
              <Textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please provide a detailed reason for rejection..."
                rows={4}
              />
            </div>
          )}

          {/* Action Buttons */}
          {(application.status === 'pending' || application.status === 'waitlisted') && (
            <div className="flex gap-3 pt-4 border-t border-gray-200 flex-wrap">
              {!showRejectForm ? (
                <>
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700 min-w-[120px]"
                    onClick={handleAdmit}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Admit
                      </>
                    )}
                  </Button>

                  {application.status !== 'waitlisted' && (
                    <Button
                      className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white min-w-[120px]"
                      onClick={handleWaitlist}
                      disabled={loading}
                    >
                      <Clock className="w-4 h-4 mr-2" />
                      Waitlist
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    className="flex-1 text-red-600 hover:bg-red-50 min-w-[120px]"
                    onClick={() => setShowRejectForm(true)}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Reject
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setShowRejectForm(false);
                      setRejectionReason('');
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="flex-1 bg-red-600 hover:bg-red-700"
                    onClick={handleReject}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Rejecting...
                      </>
                    ) : (
                      'Confirm Rejection'
                    )}
                  </Button>
                </>
              )}
            </div>
          )}

          {application.status !== 'pending' && application.status !== 'waitlisted' && (
            <div className="flex justify-center pt-4 border-t border-gray-200">
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
