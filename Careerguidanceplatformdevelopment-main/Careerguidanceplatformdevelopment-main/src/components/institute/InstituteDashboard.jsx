import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Building2, BookOpen, Users, LogOut, Plus, Edit, Trash2, 
  CheckCircle, XCircle, Clock, Search, Download
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import { 
  collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, getDoc, orderBy 
} from 'firebase/firestore';
import { toast } from 'sonner';
import AddCourseModal from './AddCourseModal';
import AddFacultyModal from './AddFacultyModal';
import ViewApplicationModal from './ViewApplicationModal';
import Footer from '../shared/Footer';
import NotificationsSystem, { createNotification, logActivity } from '../shared/NotificationsSystem';
import AnalyticsDashboard from '../shared/AnalyticsDashboard';
import { exportToCSV, exportToXLSX } from '../../utils/exportUtils';

export default function InstituteDashboard() {
  const updateApplicationStatus = async (applicationId, newStatus, app) => {
    try {
      await updateDoc(doc(db, 'applications', applicationId), {
        status: newStatus,
        updatedAt: new Date().toISOString()
      });

      const titleMap = {
        admitted: 'Application Approved',
        rejected: 'Application Rejected',
        waitlisted: 'Application Waitlisted'
      };
      const msgMap = {
        admitted: `Your application for ${app?.course?.name || 'the course'} has been approved.`,
        rejected: `Your application for ${app?.course?.name || 'the course'} was not successful at this time.`,
        waitlisted: `Your application for ${app?.course?.name || 'the course'} has been placed on the waitlist.`
      };
      if (app?.studentId) {
        await createNotification(app.studentId, titleMap[newStatus] || 'Application Update', msgMap[newStatus] || `Status: ${newStatus}`, newStatus === 'admitted' ? 'success' : newStatus === 'rejected' ? 'error' : 'warning');
      }
      await logActivity(currentUser.uid, 'institute', 'application_status_changed', 'application', applicationId, { studentId: app?.studentId, status: newStatus });
      toast.success(`Application ${newStatus}`);
      fetchApplications();
    } catch (error) {
      console.error('Error updating application status:', error);
      toast.error('Failed to update application status');
    }
  };
  const { currentUser, userProfile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [faculties, setFaculties] = useState([]);
  const [courses, setCourses] = useState([]);
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    faculties: 0,
    courses: 0,
    applications: 0,
    admitted: 0
  });
  const [analyticsData, setAnalyticsData] = useState(null);
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [showAddFacultyModal, setShowAddFacultyModal] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (userProfile?.status === 'approved') {
      fetchFaculties();
      fetchCourses();
      fetchApplications();
    }
  }, [userProfile]);

  const fetchFaculties = async () => {
    try {
      const q = query(
        collection(db, 'faculties'),
        where('instituteId', '==', currentUser.uid)
      );
      const snapshot = await getDocs(q);
      const facultiesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setFaculties(facultiesData);
      setStats(prev => ({ ...prev, faculties: facultiesData.length }));
    } catch (error) {
      console.error('Error fetching faculties:', error);
    }
  };

  const fetchCourses = async () => {
    try {
      const q = query(
        collection(db, 'courses'),
        where('instituteId', '==', currentUser.uid)
      );
      const snapshot = await getDocs(q);
      const coursesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCourses(coursesData);
      setStats(prev => ({ ...prev, courses: coursesData.length }));
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchApplications = async () => {
    try {
      const baseQuery = query(
        collection(db, 'applications'),
        where('instituteId', '==', currentUser.uid)
      );
      // Try to order by createdAt if present
      let qRef;
      try {
        qRef = query(baseQuery, orderBy('createdAt', 'desc'));
      } catch (e) {
        qRef = baseQuery;
      }
      const snapshot = await getDocs(qRef);
      
      const detailedApps = await Promise.all(
        snapshot.docs.map(async (appDoc) => {
          const appData = appDoc.data();
          const studentDoc = appData.studentId ? await getDoc(doc(db, 'users', appData.studentId)) : null;
          const courseDoc = appData.courseId ? await getDoc(doc(db, 'courses', appData.courseId)) : null;
          return {
            id: appDoc.id,
            ...appData,
            status: appData.status || 'pending',
            student: studentDoc && studentDoc.exists() ? studentDoc.data() : null,
            course: courseDoc && courseDoc.exists() ? courseDoc.data() : null
          };
        })
      );

      setApplications(detailedApps);
      setStats(prev => ({
        ...prev,
        applications: detailedApps.length,
        admitted: detailedApps.filter(app => app.status === 'admitted').length
      }));

      const facultiesCount = faculties.length || 0;
      const coursesCount = courses.length || 0;
      
      setAnalyticsData({
        stats: {
          totalUsers: detailedApps.length,
          activeJobs: coursesCount,
          totalApplications: detailedApps.length,
          institutions: facultiesCount
        },
        chartData: [
          { name: 'Admitted', applications: detailedApps.filter(a => a.status === 'admitted').length, jobs: 0 },
          { name: 'Pending', applications: detailedApps.filter(a => a.status === 'pending').length, jobs: 0 },
          { name: 'Rejected', applications: detailedApps.filter(a => a.status === 'rejected').length, jobs: 0 },
          { name: 'Waitlisted', applications: detailedApps.filter(a => a.status === 'waitlisted').length, jobs: 0 },
        ],
        pieData: [
          { name: 'Admitted', value: detailedApps.filter(a => a.status === 'admitted').length },
          { name: 'Pending', value: detailedApps.filter(a => a.status === 'pending').length },
          { name: 'Waitlisted', value: detailedApps.filter(a => a.status === 'waitlisted').length },
        ]
      });
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  const handleDeleteFaculty = async (facultyId) => {
    if (!confirm('Are you sure you want to delete this faculty?')) return;

    try {
      await deleteDoc(doc(db, 'faculties', facultyId));
      toast.success('Faculty deleted successfully');
      fetchFaculties();
    } catch (error) {
      console.error('Error deleting faculty:', error);
      toast.error('Failed to delete faculty');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!confirm('Are you sure you want to delete this course?')) return;

    try {
      await deleteDoc(doc(db, 'courses', courseId));
      toast.success('Course deleted successfully');
      fetchCourses();
    } catch (error) {
      console.error('Error deleting course:', error);
      toast.error('Failed to delete course');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'admitted':
        return <Badge className="bg-green-100 text-green-700">Admitted</Badge>;
      case 'waitlisted':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Waitlisted</Badge>;
      case 'pending':
        return <Badge className="bg-blue-50 text-blue-700 border-blue-200">Pending</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-700">Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (userProfile?.status !== 'approved') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="p-12 text-center">
            <Clock className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Account Pending Approval</h2>
            <p className="text-gray-600 mb-6">
              Your institution account is awaiting approval from the administrator. 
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
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl">Institution Portal</h1>
                <p className="text-sm text-gray-600">{userProfile?.institutionName}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <NotificationsSystem userId={currentUser?.uid} />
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
            <h2 className="text-2xl font-bold mb-6">Overview</h2>
            <AnalyticsDashboard data={analyticsData} />
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white border border-gray-200">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="faculties">Faculties</TabsTrigger>
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="applications">
              Applications
              {applications.filter(app => app.status === 'pending').length > 0 && (
                <Badge className="ml-2 bg-yellow-500 text-white">
                  {applications.filter(app => app.status === 'pending').length}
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
                    className="w-full justify-start bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    onClick={() => setShowAddFacultyModal(true)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add New Faculty
                  </Button>
                  <Button 
                    className="w-full justify-start bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    onClick={() => setShowAddCourseModal(true)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add New Course
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => setActiveTab('applications')}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Review Applications
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Institution Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-600">Institution Type</label>
                    <p className="font-medium capitalize">{userProfile?.institutionType}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Registration Number</label>
                    <p className="font-medium">{userProfile?.registrationNumber}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Email</label>
                    <p className="font-medium">{userProfile?.email}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Faculties Tab */}
          <TabsContent value="faculties">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Manage Faculties</CardTitle>
                  <Button onClick={() => setShowAddFacultyModal(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Faculty
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {faculties.map((faculty) => (
                    <div
                      key={faculty.id}
                      className="p-6 bg-white border border-gray-200 rounded-xl hover:shadow-lg transition-all"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                          <BookOpen className="w-6 h-6 text-white" />
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteFaculty(faculty.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                      <h3 className="font-bold mb-2">{faculty.name}</h3>
                      <p className="text-sm text-gray-600">{faculty.description}</p>
                    </div>
                  ))}
                </div>
                {faculties.length === 0 && (
                  <div className="text-center py-12">
                    <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">No faculties added yet</p>
                    <Button onClick={() => setShowAddFacultyModal(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Your First Faculty
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Courses Tab */}
          <TabsContent value="courses">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Manage Courses</CardTitle>
                  <Button onClick={() => setShowAddCourseModal(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Course
                  </Button>
                </div>
                <Input
                  placeholder="Search courses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="mt-4"
                />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {courses
                    .filter(course => 
                      course.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      course.faculty?.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((course) => (
                      <div
                        key={course.id}
                        className="p-6 bg-white border border-gray-200 rounded-xl"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h3 className="font-bold mb-1">{course.name}</h3>
                            <p className="text-sm text-gray-600 mb-2">Faculty: {course.faculty}</p>
                            <p className="text-xs text-gray-500">{course.description}</p>
                          </div>
                          <div className="flex gap-2">
                            <Badge variant="secondary">{course.duration || '3 Years'}</Badge>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteCourse(course.id)}
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                        {course.requirements && (
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                            <p className="text-xs text-gray-600">
                              <strong>Requirements:</strong> {course.requirements}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
                {courses.length === 0 && (
                  <div className="text-center py-12">
                    <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">No courses added yet</p>
                    <Button onClick={() => setShowAddCourseModal(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Your First Course
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Applications Tab */}
          <TabsContent value="applications">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Student Applications</CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (applications.length === 0) {
                          toast.error('No applications to export');
                          return;
                        }
                        const data = applications.map(app => ({
                          'Student Name': app.student?.fullName,
                          'Student Email': app.student?.email,
                          'Course Applied': app.course?.name,
                          'Faculty': app.course?.faculty,
                          'Applied Date': new Date(app.createdAt).toLocaleDateString(),
                          'Status': app.status
                        }));
                        exportToCSV(data, 'applications_export.csv');
                        toast.success('Applications exported to CSV');
                      }}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export CSV
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (applications.length === 0) {
                          toast.error('No applications to export');
                          return;
                        }
                        const data = applications.map(app => ({
                          'Student Name': app.student?.fullName,
                          'Student Email': app.student?.email,
                          'Course Applied': app.course?.name,
                          'Faculty': app.course?.faculty,
                          'Applied Date': new Date(app.createdAt).toLocaleDateString(),
                          'Status': app.status
                        }));
                        exportToXLSX(data, 'applications_export.xlsx');
                        toast.success('Applications exported to Excel');
                      }}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export Excel
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {applications.map((app) => (
                    <div
                      key={app.id}
                      className="p-6 bg-white border border-gray-200 rounded-xl"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-bold mb-1">{app.student?.fullName}</h3>
                          <p className="text-sm text-gray-600 mb-2">
                            Applied to: {app.course?.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            Applied: {new Date(app.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(app.status)}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedApplication(app);
                            setShowApplicationModal(true);
                          }}
                        >
                          <Search className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 text-white"
                          onClick={() => updateApplicationStatus(app.id, 'admitted', app)}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          className="bg-yellow-500 hover:bg-yellow-600 text-white"
                          onClick={() => updateApplicationStatus(app.id, 'waitlisted', app)}
                        >
                          <Clock className="w-4 h-4 mr-2" />
                          Waitlist
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => updateApplicationStatus(app.id, 'rejected', app)}
                        >
                          <XCircle className="w-4 h-4 mr-2" />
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
      {showAddFacultyModal && (
        <AddFacultyModal
          onClose={() => {
            setShowAddFacultyModal(false);
            fetchFaculties();
          }}
        />
      )}

      {showAddCourseModal && (
        <AddCourseModal
          faculties={faculties}
          onClose={() => {
            setShowAddCourseModal(false);
            fetchCourses();
          }}
        />
      )}

      {showApplicationModal && selectedApplication && (
        <ViewApplicationModal
          application={selectedApplication}
          onClose={() => {
            setShowApplicationModal(false);
            setSelectedApplication(null);
            fetchApplications();
          }}
        />
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
}
