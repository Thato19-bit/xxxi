import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Briefcase, LogOut, Plus, Users, TrendingUp, Clock, 
  Eye, Edit, Trash2, Search, Download
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import { 
  collection, query, where, getDocs, deleteDoc, doc, getDoc, updateDoc, addDoc, orderBy, limit
} from 'firebase/firestore';
import { toast } from 'sonner';
import { createNotification } from '../shared/NotificationsSystem';
import NotificationsSystem, { logActivity } from '../shared/NotificationsSystem';
import AddJobModal from './AddJobModal';
import ViewApplicantsModal from './ViewApplicantsModal';
import Footer from '../shared/Footer';
import AnalyticsDashboard from '../shared/AnalyticsDashboard';
import { exportToCSV } from '../../utils/exportUtils';

export default function CompanyDashboard() {
  const { currentUser, userProfile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState({
    activeJobs: 0,
    totalApplications: 0,
    qualifiedCandidates: 0
  });
  const [analyticsData, setAnalyticsData] = useState(null);
  const [showAddJobModal, setShowAddJobModal] = useState(false);
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (userProfile?.status === 'approved') {
      fetchJobs();
      fetchApplications();
      fetchActivities();
    }
  }, [userProfile]);

  const fetchJobs = async () => {
    try {
      const q = query(
        collection(db, 'jobs'),
        where('companyId', '==', currentUser.uid)
      );
      const snapshot = await getDocs(q);
      const jobsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setJobs(jobsData);
      setStats(prev => ({
        ...prev,
        activeJobs: jobsData.filter(j => j.status === 'active').length
      }));
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const fetchActivities = async () => {
    try {
      const q = query(
        collection(db, 'activities'),
        where('companyId', '==', currentUser.uid),
        orderBy('createdAt', 'desc'),
        limit(10)
      );
      const snapshot = await getDocs(q);
      setActivities(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error fetching activities:', error);
    }
  };

  const fetchApplications = async () => {
    try {
      const q = query(
        collection(db, 'jobApplications'),
        where('companyId', '==', currentUser.uid)
      );
      const snapshot = await getDocs(q);
      
      // Fetch detailed applications with student info
      const detailedApps = await Promise.all(
        snapshot.docs.map(async (appDoc) => {
          const appData = appDoc.data();
          const studentDoc = await getDoc(doc(db, 'users', appData.studentId));
          
          return {
            id: appDoc.id,
            ...appData,
            student: studentDoc.exists() ? studentDoc.data() : null
          };
        })
      );

      setApplications(detailedApps);
      setStats(prev => ({
        ...prev,
        totalApplications: detailedApps.length,
        qualifiedCandidates: detailedApps.length
      }));

      // Prepare Analytics Data
      setAnalyticsData({
        stats: {
          totalUsers: detailedApps.length, // Applicants count
          activeJobs: jobs.length,
          totalApplications: detailedApps.length,
          institutions: 0 // Not relevant for company
        },
        chartData: [
          { name: 'Approved', applications: detailedApps.filter(a => a.status === 'approved').length, jobs: 0 },
          { name: 'Pending', applications: detailedApps.filter(a => a.status === 'pending').length, jobs: 0 },
          { name: 'Rejected', applications: detailedApps.filter(a => a.status === 'rejected').length, jobs: 0 },
          { name: 'Waitlisted', applications: detailedApps.filter(a => a.status === 'waitlisted').length, jobs: 0 },
        ],
        pieData: [
          { name: 'Approved', value: detailedApps.filter(a => a.status === 'approved').length },
          { name: 'Pending', value: detailedApps.filter(a => a.status === 'pending').length },
          { name: 'Waitlisted', value: detailedApps.filter(a => a.status === 'waitlisted').length },
        ]
      });
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  const updateApplicationStatus = async (applicationId, newStatus) => {
    try {
      await updateDoc(doc(db, 'jobApplications', applicationId), {
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
      toast.success(`Application ${newStatus}`);
      const app = applications.find(a => a.id === applicationId);
      if (app) {
        try {
          const jobDoc = await getDoc(doc(db, 'jobs', app.jobId));
          const jobTitle = jobDoc.exists() ? jobDoc.data().title : 'Job';
          
          let title = 'Job Application Update';
          let message = `${jobTitle} application status updated to ${newStatus}`;
          let type = 'info';

          if (newStatus === 'approved') {
            title = 'Job Application Approved';
            message = `Your application for ${jobTitle} has been approved! The company will contact you shortly.`;
            type = 'success';
          } else if (newStatus === 'rejected') {
            title = 'Job Application Rejected';
            message = `Your application for ${jobTitle} was not successful at this time.`;
            type = 'error';
          } else if (newStatus === 'waitlisted') {
            title = 'Job Application Waitlisted';
            message = `Your application for ${jobTitle} has been placed on the waitlist.`;
            type = 'warning';
          }

          await createNotification(app.studentId, title, message, type);
          
          await logActivity(
            currentUser.uid,
            'company',
            'job_application_status_changed',
            'job_application',
            applicationId,
            { companyId: currentUser.uid, studentId: app.studentId, status: newStatus }
          );
        } catch (e) {}
      }
      fetchApplications();
      fetchActivities();
    } catch (error) {
      console.error('Error updating application status:', error);
      toast.error('Failed to update application status');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!confirm('Are you sure you want to delete this job posting?')) return;

    try {
      await deleteDoc(doc(db, 'jobs', jobId));
      toast.success('Job posting deleted successfully');
      fetchJobs();
    } catch (error) {
      console.error('Error deleting job:', error);
      toast.error('Failed to delete job posting');
    }
  };

  const getJobApplications = (jobId) => {
    return applications.filter(app => app.jobId === jobId);
  };

  if (userProfile?.status !== 'approved') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="p-12 text-center">
            <Clock className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Account Pending Approval</h2>
            <p className="text-gray-600 mb-6">
              Your company account is awaiting approval from the administrator. 
              You will be notified once your account is approved.
            </p>
            <Button onClick={logout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl">Company Portal</h1>
                <p className="text-sm text-gray-600">{userProfile?.companyName}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <NotificationsSystem userId={currentUser.uid} />
              <Button variant="ghost" onClick={logout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        {activeTab === 'overview' && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6">Company Overview</h2>
            <AnalyticsDashboard data={analyticsData} />
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white border border-gray-200">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="jobs">Job Postings</TabsTrigger>
            <TabsTrigger value="applicants">
              Applicants
              {applications.length > 0 && (
                <Badge className="ml-2 bg-blue-500 text-white">
                  {applications.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    className="w-full justify-start bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
                    onClick={() => setShowAddJobModal(true)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Post New Job
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => setActiveTab('jobs')}
                  >
                    <Briefcase className="w-4 h-4 mr-2" />
                    Manage Job Postings
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => setActiveTab('applicants')}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    View Applicants
                  </Button>
                  <Button
                    className="w-full justify-start"
                    variant="outline"
                    onClick={async () => {
                      try {
                        if (jobs.length === 0) {
                          toast.error('Post a job first');
                          return;
                        }
                        const job = jobs[0];
                        const now = new Date().toISOString();
                        const demos = [1,2,3].map(i => addDoc(collection(db, 'jobApplications'), {
                          studentId: `demo-student-${i}`,
                          studentName: `Demo Student ${i}`,
                          studentEmail: `demo${i}@example.com`,
                          jobId: job.id,
                          companyId: currentUser.uid,
                          status: 'pending',
                          appliedAt: now
                        }));
                        await Promise.all(demos);
                        toast.success('Demo applicants created');
                        fetchApplications();
                      } catch (e) {
                        toast.error('Failed to create demo applicants');
                      }
                    }}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Generate Demo Applicants
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Company Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-600">Industry</label>
                    <p className="font-medium capitalize">{userProfile?.industry}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Company Size</label>
                    <p className="font-medium">{userProfile?.companySize} employees</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Email</label>
                    <p className="font-medium">{userProfile?.email}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  {activities.length > 0 ? (
                    <div className="space-y-3">
                      {activities.map((act) => (
                        <div key={act.id} className="p-3 bg-white border border-gray-200 rounded-xl">
                          <p className="text-sm font-medium">{act.action}</p>
                          <p className="text-xs text-gray-600">{act.entityType}</p>
                          <p className="text-xs text-gray-400">{new Date(act.createdAt).toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No recent activity</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Jobs Tab */}
          <TabsContent value="jobs">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Manage Job Postings</CardTitle>
                  <Button onClick={() => setShowAddJobModal(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Post Job
                  </Button>
                </div>
                <Input
                  placeholder="Search jobs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="mt-4"
                />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {jobs
                    .filter(job => 
                      job.title?.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((job) => {
                      const jobApps = getJobApplications(job.id);
                      return (
                        <div
                          key={job.id}
                          className="p-6 bg-white border border-gray-200 rounded-xl"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-bold">{job.title}</h3>
                                <Badge className={job.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                                  {job.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{job.type || 'Full-time'} • {job.location || 'Maseru'}</p>
                              <p className="text-xs text-gray-500 line-clamp-2">{job.description}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-200">
                            <Badge variant="secondary">
                              {jobApps.length} Applicant{jobApps.length !== 1 ? 's' : ''}
                            </Badge>
                            <div className="flex-1"></div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedJob(job);
                                setShowApplicantsModal(true);
                              }}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View Applicants
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteJob(job.id)}
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                </div>
                {jobs.length === 0 && (
                  <div className="text-center py-12">
                    <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">No job postings yet</p>
                    <Button onClick={() => setShowAddJobModal(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Post Your First Job
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Applicants Tab */}
          <TabsContent value="applicants">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>All Applicants</CardTitle>
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (applications.length === 0) {
                        toast.error('No applicants to export');
                        return;
                      }
                      const data = applications.map(app => ({
                        'Student Name': app.student?.fullName || app.studentName,
                        'Student Email': app.student?.email || app.studentEmail,
                        'Job Applied': app.job?.title || 'Job',
                        'Applied Date': new Date(app.appliedAt).toLocaleDateString(),
                        'Status': app.status
                      }));
                      exportToCSV(data, 'applicants_export.csv');
                      toast.success('Applicants exported to CSV');
                    }}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {applications.map((app) => (
                    <div
                      key={app.id}
                      className="p-6 bg-white border border-gray-200 rounded-xl"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold mb-1">{app.student?.fullName || app.studentName || 'Student'}</h3>
                          <p className="text-sm text-gray-600 mb-2">{app.student?.email || app.studentEmail}</p>
                          {app.student?.qualifications && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              <Badge variant="secondary">{app.student.qualifications}</Badge>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className="bg-blue-100 text-blue-700">
                            {new Date(app.appliedAt).toLocaleDateString()}
                          </Badge>
                          <Badge className={
                            app.status === 'approved'
                              ? 'bg-green-100 text-green-700'
                              : app.status === 'rejected'
                              ? 'bg-red-100 text-red-700'
                              : app.status === 'waitlisted'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-blue-50 text-blue-700'
                          }>
                            {app.status || 'pending'}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-gray-200">
                        <Button
                          size="sm"
                          onClick={() => updateApplicationStatus(app.id, 'approved')}
                          className="bg-green-600 hover:bg-green-700 text-white flex-1 min-w-[80px]"
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => updateApplicationStatus(app.id, 'waitlisted')}
                          className="bg-yellow-500 hover:bg-yellow-600 text-white flex-1 min-w-[80px]"
                        >
                          Waitlist
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => updateApplicationStatus(app.id, 'rejected')}
                          className="flex-1 min-w-[80px]"
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                {applications.length === 0 && (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No applications yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Modals */}
      {showAddJobModal && (
        <AddJobModal
          onClose={() => {
            setShowAddJobModal(false);
            fetchJobs();
          }}
        />
      )}

      {showApplicantsModal && selectedJob && (
        <ViewApplicantsModal
          job={selectedJob}
          applicants={getJobApplications(selectedJob.id)}
          onClose={() => {
            setShowApplicantsModal(false);
            setSelectedJob(null);
          }}
        />
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
}
