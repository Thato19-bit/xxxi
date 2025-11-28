import { motion } from 'motion/react';
import { X, User, Download, GraduationCap, Mail, Phone, MapPin } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent } from '../ui/card';
import { db } from '../../firebase/config';
import { doc, updateDoc } from 'firebase/firestore';
import { createNotification } from '../shared/NotificationsSystem';

export default function ViewApplicantsModal({ job, applicants, onClose }) {

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">{job.title}</h2>
            <p className="text-gray-600">{applicants.length} Applicant{applicants.length !== 1 ? 's' : ''}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {applicants.length === 0 ? (
            <div className="text-center py-12">
              <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No applicants yet for this position</p>
            </div>
          ) : (
            <div className="space-y-4">
              {applicants.map((applicant) => (
                <Card key={applicant.id}>
                  <CardContent className="p-6">
                    {/* Applicant Header */}
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center flex-shrink-0">
                        <User className="w-8 h-8 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold mb-2">{applicant.student?.fullName}</h3>
                        <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Mail className="w-4 h-4" />
                            {applicant.student?.email}
                          </div>
                          <div className="flex items-center gap-1">
                            <Phone className="w-4 h-4" />
                            {applicant.student?.phone}
                          </div>
                        </div>
                      </div>
                      <Badge className="bg-blue-100 text-blue-700">
                        {new Date(applicant.appliedAt).toLocaleDateString()}
                      </Badge>
                    </div>

                    {/* Personal Info */}
                    <div className="grid md:grid-cols-3 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                      <div>
                        <label className="text-xs text-gray-600">ID Number</label>
                        <p className="font-medium">{applicant.student?.idNumber}</p>
                      </div>
                      <div>
                        <label className="text-xs text-gray-600">Date of Birth</label>
                        <p className="font-medium">{applicant.student?.dateOfBirth}</p>
                      </div>
                      <div>
                        <label className="text-xs text-gray-600">Gender</label>
                        <p className="font-medium capitalize">{applicant.student?.gender}</p>
                      </div>
                    </div>

                    {/* Additional Information */}
                    {applicant.student?.qualifications && (
                      <div className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                        <div className="flex items-center gap-2 mb-3">
                          <GraduationCap className="w-5 h-5 text-blue-700" />
                          <h4 className="font-bold text-blue-900">Qualifications</h4>
                        </div>
                        <p className="text-sm text-blue-800">{applicant.student.qualifications}</p>
                      </div>
                    )}

                    {/* Contact Information */}
                    {applicant.student?.address && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-gray-600 mt-1 flex-shrink-0" />
                          <div>
                            <label className="text-xs text-gray-600">Address</label>
                            <p className="text-sm text-gray-800">{applicant.student.address}</p>
                          </div>
                        </div>
                      </div>
                    )}

                      {/* Approve / Waitlist / Reject */}
                      <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-gray-200">
                        <Button
                          className="bg-green-600 hover:bg-green-700 text-white flex-1 min-w-[100px]"
                          onClick={async () => {
                            try {
                              await updateDoc(doc(db, 'jobApplications', applicant.id), {
                                status: 'approved',
                                updatedAt: new Date().toISOString()
                              });
                              await createNotification(
                                applicant.studentId,
                                'Job Application Approved',
                                `Your application for ${job.title} has been approved! The company will contact you shortly.`,
                                'success'
                              );
                            } catch (e) {}
                          }}
                        >
                          Approve
                        </Button>

                        <Button
                          className="bg-yellow-500 hover:bg-yellow-600 text-white flex-1 min-w-[100px]"
                          onClick={async () => {
                            try {
                              await updateDoc(doc(db, 'jobApplications', applicant.id), {
                                status: 'waitlisted',
                                updatedAt: new Date().toISOString()
                              });
                              await createNotification(
                                applicant.studentId,
                                'Job Application Waitlisted',
                                `Your application for ${job.title} has been placed on the waitlist.`,
                                'warning'
                              );
                            } catch (e) {}
                          }}
                        >
                          Waitlist
                        </Button>

                        <Button
                          variant="destructive"
                          className="flex-1 min-w-[100px]"
                          onClick={async () => {
                            try {
                              await updateDoc(doc(db, 'jobApplications', applicant.id), {
                                status: 'rejected',
                                updatedAt: new Date().toISOString()
                              });
                              await createNotification(
                                applicant.studentId,
                                'Job Application Update',
                                `Your application for ${job.title} was not successful at this time.`,
                                'error'
                              );
                            } catch (e) {}
                          }}
                        >
                          Reject
                        </Button>
                      </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Close Button */}
          <div className="flex justify-center pt-4 border-t border-gray-200">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
