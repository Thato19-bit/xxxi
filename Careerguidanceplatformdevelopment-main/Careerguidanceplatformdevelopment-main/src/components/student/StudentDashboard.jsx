import { useState, useEffect } from 'react';
import { TrendingUp } from "lucide-react";
import { Bookmark } from "lucide-react";


import { motion } from 'motion/react';
import { 
  GraduationCap, Search, BookOpen, Briefcase, FileText, 
  Bell, User, LogOut, Plus, Download, Eye, CheckCircle,
  Clock, XCircle, AlertCircle, Building2, Heart, Trash2
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import { 
  collection, query, where, getDocs, addDoc, updateDoc, doc, 
  onSnapshot, orderBy, limit, getDoc, deleteDoc
} from 'firebase/firestore';
import { toast } from 'sonner';
import ApplyCourseModal from './ApplyCourseModal';
import ViewJobModal from './ViewJobModal';
import Footer from '../shared/Footer';
import AnalyticsDashboard from '../shared/AnalyticsDashboard';
import NotificationsSystem, { logActivity, createNotification } from '../shared/NotificationsSystem';

export default function StudentDashboard() {
  const { currentUser, userProfile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [institutions, setInstitutions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [applications, setApplications] = useState([]);
  const [jobPostings, setJobPostings] = useState([]);
  const [myJobApplications, setMyJobApplications] = useState([]);
  const [myInterests, setMyInterests] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [savedItems, setSavedItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInstitution, setSelectedInstitution] = useState('all');
  const [selectedFaculty, setSelectedFaculty] = useState('all');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showJobModal, setShowJobModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [activities, setActivities] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [stats, setStats] = useState({
    totalApplications: 0,
    acceptedApplications: 0,
    pendingApplications: 0,
    jobApplications: 0
  });
  const [analyticsData, setAnalyticsData] = useState(null);

  useEffect(() => {
    fetchInstitutions();
    fetchCourses();
    fetchApplications();
    fetchNotifications();
    fetchActivities();
    fetchSavedItems();
    calculateStats();
    
    // Set up real-time listener for applications
    const unsubscribe = onSnapshot(
      query(collection(db, 'applications'), where('studentId', '==', currentUser.uid)),
      () => {
        fetchApplications();
        calculateStats();
      }
    );
    // Real-time jobs listener
    const unsubscribeJobPostings = onSnapshot(
      query(
        collection(db, 'jobs'),
        where('status', '==', 'active'),
        orderBy('createdAt', 'desc')
      ),
      (snapshot) => {
        setJobPostings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
    );
    const unsubscribeJobs = onSnapshot(
      query(collection(db, 'jobApplications'), where('studentId', '==', currentUser.uid)),
      async () => {
        await fetchMyJobApplications();
        calculateStats();
      }
    );
    const unsubscribeInterests = onSnapshot(
      query(collection(db, 'jobInterests'), where('studentId', '==', currentUser.uid)),
      async () => {
        await fetchMyInterests();
      }
    );
    
    return () => { unsubscribe(); unsubscribeJobs(); unsubscribeJobPostings(); unsubscribeInterests(); };
  }, [currentUser]);

  const fetchSavedItems = async () => {
    try {
      const q = query(
        collection(db, 'savedItems'),
        where('studentId', '==', currentUser.uid)
      );
      const snapshot = await getDocs(q);
      
      // Fetch details
      const detailedSaved = await Promise.all(
        snapshot.docs.map(async (savedDoc) => {
          const data = savedDoc.data();
          let itemDetails = null;
          
          if (data.type === 'course') {
            const courseDoc = await getDoc(doc(db, 'courses', data.itemId));
            if (courseDoc.exists()) itemDetails = { ...courseDoc.data(), id: courseDoc.id };
          } else if (data.type === 'job') {
            const jobDoc = await getDoc(doc(db, 'jobs', data.itemId));
            if (jobDoc.exists()) itemDetails = { ...jobDoc.data(), id: jobDoc.id };
          }
          
          return {
            id: savedDoc.id,
            ...data,
            details: itemDetails
          };
        })
      );
      
      setSavedItems(detailedSaved.filter(item => item.details)); // Only keep if item still exists
    } catch (error) {
      console.error('Error fetching saved items:', error);
    }
  };

  const toggleSave = async (type, item) => {
    try {
      const existing = savedItems.find(s => s.type === type && s.itemId === item.id);
      
      if (existing) {
        await deleteDoc(doc(db, 'savedItems', existing.id));
        toast.success(`${type === 'course' ? 'Course' : 'Job'} removed from saved items`);
        setSavedItems(prev => prev.filter(s => s.id !== existing.id));
      } else {
        const docRef = await addDoc(collection(db, 'savedItems'), {
          studentId: currentUser.uid,
          type,
          itemId: item.id,
          savedAt: new Date().toISOString()
        });
        toast.success(`${type === 'course' ? 'Course' : 'Job'} saved`);
        setSavedItems(prev => [...prev, { 
          id: docRef.id, 
          studentId: currentUser.uid, 
          type, 
          itemId: item.id, 
          savedAt: new Date().toISOString(),
          details: item
        }]);
      }
    } catch (error) {
      console.error('Error toggling save:', error);
      toast.error('Failed to update saved items');
    }
  };

  const fetchInstitutions = async () => {
    try {
      const q = query(
        collection(db, 'users'),
        where('role', '==', 'institute'),
        where('status', '==', 'approved')
      );
      const snapshot = await getDocs(q);
      setInstitutions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error fetching institutions:', error);
    }
  };

  const fetchCourses = async () => {
    try {
      const q = query(collection(db, 'courses'));
      const snapshot = await getDocs(q);
      setCourses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchApplications = async () => {
    try {
      const q = query(
        collection(db, 'applications'),
        where('studentId', '==', currentUser.uid)
      );
      const snapshot = await getDocs(q);
      setApplications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      
      // Also get detailed applications with course info
      const detailedApps = await Promise.all(
        snapshot.docs.map(async (appDoc) => {
          const appData = appDoc.data();
          const courseDoc = await getDoc(doc(db, 'courses', appData.courseId));
          const instituteDoc = await getDoc(doc(db, 'users', appData.instituteId));
          return {
            id: appDoc.id,
            ...appData,
            course: courseDoc.exists() ? courseDoc.data() : null,
            institute: instituteDoc.exists() ? instituteDoc.data() : null
          };
        })
      );
      setMyApplications(detailedApps);
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  const toggleInterest = async (job) => {
    try {
      const existing = myInterests.find(i => i.jobId === job.id);
      if (existing) {
        await deleteDoc(doc(db, 'jobInterests', existing.id));
        toast.success('Interest removed');
        setMyInterests(prev => prev.filter(i => i.id !== existing.id));
      } else {
        const docRef = await addDoc(collection(db, 'jobInterests'), {
          studentId: currentUser.uid,
          studentName: userProfile?.fullName || currentUser.email,
          studentEmail: userProfile?.email || currentUser.email,
          jobId: job.id,
          companyId: job.companyId,
          createdAt: new Date().toISOString()
        });
        // notify company
        try {
          await createNotification(job.companyId, 'New Interested Candidate', `${userProfile?.fullName || 'A student'} is interested in ${job.title}`, 'info');
          await logActivity(currentUser.uid, 'student', 'job_interest', 'job', job.id, { companyId: job.companyId });
        } catch (e) {}
        setMyInterests(prev => [...prev, { id: docRef.id, studentId: currentUser.uid, jobId: job.id, companyId: job.companyId }]);
        toast.success('Interest recorded');
      }
    } catch (error) {
      console.error('Error toggling interest:', error);
      toast.error('Failed to update interest');
    }
  };

  const fetchJobPostings = async () => {
    try {
      // Be resilient to missing status/createdAt fields in data
      let qRef = query(collection(db, 'jobs'));
      try {
        qRef = query(collection(db, 'jobs'), where('status', '==', 'active'), orderBy('createdAt', 'desc'));
      } catch (e) {
        // fallback if composite index or fields missing
        try {
          qRef = query(collection(db, 'jobs'), where('status', '==', 'active'));
        } catch (e2) {
          qRef = collection(db, 'jobs');
        }
      }
      const snapshot = await getDocs(qRef);
      const jobs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      // Sort by createdAt descending if present
      jobs.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      setJobPostings(jobs);
    } catch (error) {
      console.error('Error fetching job postings:', error);
    }
  };

  const fetchMyInterests = async () => {
    try {
      const q = query(
        collection(db, 'jobInterests'),
        where('studentId', '==', currentUser.uid)
      );
      const snapshot = await getDocs(q);
      setMyInterests(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (error) {
      console.error('Error fetching interests:', error);
    }
  };

  const fetchMyJobApplications = async () => {
    try {
      const q = query(
        collection(db, 'jobApplications'),
        where('studentId', '==', currentUser.uid)
      );
      const snapshot = await getDocs(q);
      // Join with job info
      const detailed = await Promise.all(
        snapshot.docs.map(async (docSnap) => {
          const data = docSnap.data();
          const jobDoc = await getDoc(doc(db, 'jobs', data.jobId));
          return {
            id: docSnap.id,
            ...data,
            job: jobDoc.exists() ? jobDoc.data() : null
          };
        })
      );
      setMyJobApplications(detailed);
    } catch (error) {
      console.error('Error fetching my job applications:', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const q = query(
        collection(db, 'notifications'),
        where('userId', '==', currentUser.uid),
        orderBy('createdAt', 'desc'),
        limit(10)
      );
      const snapshot = await getDocs(q);
      setNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const fetchActivities = async () => {
    try {
      const q = query(
        collection(db, 'activities'),
        where('userId', '==', currentUser.uid),
        orderBy('createdAt', 'desc'),
        limit(10)
      );
      const snapshot = await getDocs(q);
      setActivities(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error fetching activities:', error);
    }
  };

  const calculateStats = async () => {
    try {
      const apps = await getDocs(
        query(collection(db, 'applications'), where('studentId', '==', currentUser.uid))
      );
      const jobApps = await getDocs(
        query(collection(db, 'jobApplications'), where('studentId', '==', currentUser.uid))
      );
      
      const appData = apps.docs.map(doc => doc.data());
      setStats({
        totalApplications: appData.length,
        acceptedApplications: appData.filter(a => a.status === 'admitted' || a.status === 'approved').length,
        pendingApplications: appData.filter(a => a.status === 'pending').length,
        jobApplications: jobApps.docs.length
      });

      // Analytics Data
      setAnalyticsData({
        stats: {
          totalUsers: 1, // Self
          activeJobs: jobPostings.length,
          totalApplications: appData.length + jobApps.docs.length,
          institutions: institutions.length
        },
        chartData: [
          { name: 'Course Apps', applications: appData.length, jobs: 0 },
          { name: 'Job Apps', applications: 0, jobs: jobApps.docs.length },
          { name: 'Accepted', applications: appData.filter(a => a.status === 'admitted').length, jobs: 0 },
        ],
        pieData: [
          { name: 'Admitted', value: appData.filter(a => a.status === 'admitted').length },
          { name: 'Pending', value: appData.filter(a => a.status === 'pending').length },
          { name: 'Waitlisted', value: appData.filter(a => a.status === 'waitlisted').length },
        ]
      });
    } catch (error) {
      console.error('Error calculating stats:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
      case 'admitted':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'waitlisted':
        return <Clock className="w-5 h-5 text-orange-600" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-blue-600" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
      case 'admitted':
        return 'bg-green-100 text-green-700';
      case 'waitlisted':
        return 'bg-orange-100 text-orange-800';
      case 'pending':
        return 'bg-blue-50 text-blue-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  // Get unique faculties from courses
  const uniqueFaculties = [...new Set(courses.map(c => c.faculty).filter(Boolean))];

  const filteredCourses = courses.filter(course => {
    const matchesSearch = 
      course.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.faculty?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.institutionName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesInstitution = selectedInstitution === 'all' || course.instituteId === selectedInstitution;
    const matchesFaculty = selectedFaculty === 'all' || course.faculty === selectedFaculty;
    
    return matchesSearch && matchesInstitution && matchesFaculty;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl">Student Portal</h1>
                <p className="text-sm text-gray-600">Welcome, {userProfile?.fullName}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <NotificationsSystem userId={currentUser.uid} />
              <Button variant="ghost" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        {activeTab !== 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm">Applications</p>
                    <p className="text-3xl font-bold">{applications.length}</p>
                  </div>
                  <FileText className="w-10 h-10 text-blue-100" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-500 to-pink-500 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-sm">Institutions</p>
                    <p className="text-3xl font-bold">{institutions.length}</p>
                  </div>
                  <BookOpen className="w-10 h-10 text-purple-100" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-500 to-red-500 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-orange-100 text-sm">Job Openings</p>
                    <p className="text-3xl font-bold">{jobPostings.length}</p>
                  </div>
                  <Briefcase className="w-10 h-10 text-orange-100" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-500 to-emerald-500 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm">Accepted</p>
                    <p className="text-3xl font-bold">{stats.acceptedApplications}</p>
                  </div>
                  <CheckCircle className="w-10 h-10 text-green-100" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Card className="mb-8">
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

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white border border-gray-200">
            <TabsTrigger value="overview">
              <TrendingUp className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="explore">
              <Search className="w-4 h-4 mr-2" />
              Explore Courses
            </TabsTrigger>
            <TabsTrigger value="applications">
              <FileText className="w-4 h-4 mr-2" />
              My Applications
            </TabsTrigger>
            <TabsTrigger value="jobs">
              <Briefcase className="w-4 h-4 mr-2" />
              Job Opportunities
            </TabsTrigger>
            <TabsTrigger value="saved">
              <Bookmark className="w-4 h-4 mr-2" />
              Saved
            </TabsTrigger>
            <TabsTrigger value="profile">
              <User className="w-4 h-4 mr-2" />
              Profile & Documents
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-6">My Overview</h2>
              <AnalyticsDashboard data={analyticsData} />
            </div>
          </TabsContent>

          {/* Explore Courses Tab */}
          <TabsContent value="explore">
            <div className="space-y-6">
              {/* Search and Filters */}
              <Card className="bg-gradient-to-br from-white to-blue-50 border-blue-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Search className="w-5 h-5 text-blue-600" />
                    Find Your Perfect Course
                  </CardTitle>
                  <p className="text-sm text-gray-600 mt-2">
                    Browse courses from top Lesotho institutions and apply to as many as you want!
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Search Bar */}
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      placeholder="Search courses, institutions, or faculties..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-12 h-12 text-lg border-2 border-gray-200 focus:border-blue-500"
                    />
                  </div>

                  {/* Filters */}
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Institution Filter */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        <Building2 className="w-4 h-4 inline mr-1" />
                        Filter by Institution
                      </label>
                      <select
                        value={selectedInstitution}
                        onChange={(e) => setSelectedInstitution(e.target.value)}
                        className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      >
                        <option value="all">All Institutions ({institutions.length})</option>
                        {institutions.map((inst) => (
                          <option key={inst.id} value={inst.id}>
                            {inst.institutionName}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Faculty Filter */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        <BookOpen className="w-4 h-4 inline mr-1" />
                        Filter by Faculty
                      </label>
                      <select
                        value={selectedFaculty}
                        onChange={(e) => setSelectedFaculty(e.target.value)}
                        className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      >
                        <option value="all">All Faculties ({uniqueFaculties.length})</option>
                        {uniqueFaculties.map((faculty) => (
                          <option key={faculty} value={faculty}>
                            {faculty}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Results Count */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                      Showing <span className="font-bold text-blue-600">{filteredCourses.length}</span> of{' '}
                      <span className="font-bold">{courses.length}</span> courses
                    </p>
                    {(selectedInstitution !== 'all' || selectedFaculty !== 'all' || searchTerm) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedInstitution('all');
                          setSelectedFaculty('all');
                          setSearchTerm('');
                        }}
                      >
                        Clear Filters
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Courses Grid */}
              <div>
                {filteredCourses.length > 0 ? (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredCourses.map((course) => {
                      const institution = institutions.find(inst => inst.id === course.instituteId);
                      const hasApplied = applications.some(app => app.courseId === course.id);
                      
                      return (
                        <motion.div
                          key={course.id}
                          whileHover={{ y: -8, scale: 1.02 }}
                          className="group relative bg-white border-2 border-gray-200 rounded-2xl overflow-hidden hover:border-blue-400 hover:shadow-2xl transition-all duration-300"
                        >
                          {/* Institution Badge */}
                          <div className="absolute top-4 right-4 z-10">
                            <Badge className="bg-blue-600 text-white shadow-lg">
                              {course.institutionName || institution?.institutionName || 'Institution'}
                            </Badge>
                          </div>

                          {/* Gradient Header */}
                          <div className="h-32 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 relative overflow-hidden">
                            <div className="absolute inset-0 bg-black/10"></div>
                            <div className="absolute bottom-4 left-4 right-4">
                              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border-2 border-white/30">
                                <BookOpen className="w-8 h-8 text-white" />
                              </div>
                            </div>
                          </div>

                          {/* Content */}
                          <div className="p-6 space-y-4">
                            {/* Course Title */}
                            <div>
                              <h3 className="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                                {course.name}
                              </h3>
                              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                                <Building2 className="w-4 h-4" />
                                <span className="font-medium">{course.institutionName || institution?.institutionName}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="text-xs">
                                  {course.faculty}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {course.duration || '3 Years'}
                                </Badge>
                              </div>
                            </div>

                            {/* Description */}
                            <p className="text-sm text-gray-600 line-clamp-3 min-h-[60px]">
                              {course.description || 'No description available'}
                            </p>

                            {/* Requirements Preview */}
                            {course.requirements && (
                              <div className="p-3 bg-gray-50 rounded-lg">
                                <p className="text-xs font-medium text-gray-700 mb-1">Requirements:</p>
                                <p className="text-xs text-gray-600 line-clamp-2">{course.requirements}</p>
                              </div>
                            )}

                            {/* Action Button */}
                            <div className="flex gap-2">
                              <Button
                                size="lg"
                                className={`flex-1 ${
                                  hasApplied
                                    ? 'bg-green-600 hover:bg-green-700'
                                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'
                                } text-white shadow-lg hover:shadow-xl transition-all`}
                                onClick={() => {
                                  setSelectedCourse(course);
                                  setShowApplyModal(true);
                                }}
                              >
                                {hasApplied ? (
                                  <>
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Applied
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Apply
                                  </>
                                )}
                              </Button>
                              <Button
                                size="lg"
                                variant="outline"
                                className={`px-3 ${savedItems.some(s => s.type === 'course' && s.itemId === course.id) ? 'text-pink-600 border-pink-200 bg-pink-50' : 'text-gray-400'}`}
                                onClick={() => toggleSave('course', course)}
                              >
                                <Heart className={`w-6 h-6 ${savedItems.some(s => s.type === 'course' && s.itemId === course.id) ? 'fill-current' : ''}`} />
                              </Button>
                            </div>
                          </div>

                          {/* Hover Effect Overlay */}
                          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/5 group-hover:to-purple-500/5 transition-all pointer-events-none rounded-2xl"></div>
                        </motion.div>
                      );
                    })}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="py-16">
                      <div className="text-center">
                        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                          <Search className="w-12 h-12 text-blue-400" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-700 mb-2">No courses found</h3>
                        <p className="text-gray-500 mb-6">
                          Try adjusting your filters or search terms
                        </p>
                        <Button
                          onClick={() => {
                            setSelectedInstitution('all');
                            setSelectedFaculty('all');
                            setSearchTerm('');
                          }}
                          variant="outline"
                        >
                          Clear All Filters
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* My Applications Tab */}
          <TabsContent value="applications">
            <Card>
              <CardHeader>
                <CardTitle>My Applications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myApplications.map((app) => (
                    <div
                      key={app.id}
                      className="p-6 bg-white border border-gray-200 rounded-xl"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="font-bold mb-1">{app.course?.name}</h3>
                          <p className="text-sm text-gray-600 mb-2">
                            {app.institute?.institutionName}
                          </p>
                          <p className="text-xs text-gray-500">
                            Applied: {new Date(app.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(app.status)}
                          <Badge className={getStatusColor(app.status)}>
                            {app.status}
                          </Badge>
                        </div>
                      </div>
                      {app.rejectionReason && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                          <p className="text-sm text-red-700">
                            <strong>Reason:</strong> {app.rejectionReason}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                  {myApplications.length === 0 && (
                    <div className="text-center py-12">
                      <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No applications yet</p>
                      <Button
                        className="mt-4"
                        onClick={() => setActiveTab('explore')}
                      >
                        Browse Courses
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Jobs Tab */}
          <TabsContent value="jobs">
            <div className="space-y-6">
              {/* Header Card */}
              <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Briefcase className="w-6 h-6 text-orange-600" />
                        Job Opportunities
                      </CardTitle>
                      <p className="text-sm text-gray-600 mt-2">
                        Explore exciting career opportunities from top companies in Lesotho
                      </p>
                    </div>
                    <Badge className="bg-orange-600 text-white text-lg px-4 py-2">
                      {jobPostings.length} Jobs
                    </Badge>
                  </div>
                </CardHeader>
              </Card>

              {/* Jobs Grid */}
              {jobPostings.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {jobPostings.map((job) => {
                    const hasApplied = myJobApplications.some(app => app.jobId === job.id);
                    
                    return (
                      <motion.div
                        key={job.id}
                        whileHover={{ y: -8, scale: 1.02 }}
                        className="group relative bg-white border-2 border-gray-200 rounded-2xl overflow-hidden hover:border-orange-400 hover:shadow-2xl transition-all duration-300"
                      >
                        {/* Company Badge */}
                        <div className="absolute top-4 right-4 z-10">
                          <Badge className="bg-orange-600 text-white shadow-lg">
                            {job.type || 'Full-time'}
                          </Badge>
                        </div>

                        {/* Gradient Header */}
                        <div className="h-32 bg-gradient-to-br from-orange-500 via-red-500 to-pink-500 relative overflow-hidden">
                          <div className="absolute inset-0 bg-black/10"></div>
                          <div className="absolute bottom-4 left-4 right-4">
                            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border-2 border-white/30">
                              <Briefcase className="w-8 h-8 text-white" />
                            </div>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-4">
                          {/* Job Title */}
                          <div>
                            <h3 className="font-bold text-lg mb-2 line-clamp-2 group-hover:text-orange-600 transition-colors">
                              {job.title}
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                              <Building2 className="w-4 h-4" />
                              <span className="font-medium">{job.companyName}</span>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge variant="secondary" className="text-xs">
                                {job.location || 'Maseru, Lesotho'}
                              </Badge>
                              {job.salary && (
                                <Badge variant="outline" className="text-xs">
                                  {job.salary}
                                </Badge>
                              )}
                            </div>
                          </div>

                          {/* Description */}
                          <p className="text-sm text-gray-600 line-clamp-3 min-h-[60px]">
                            {job.description || 'No description available'}
                          </p>

                          {/* Requirements Preview */}
                          {job.requirements && (
                            <div className="p-3 bg-gray-50 rounded-lg">
                              <p className="text-xs font-medium text-gray-700 mb-1">Key Requirements:</p>
                              <p className="text-xs text-gray-600 line-clamp-2">{job.requirements}</p>
                            </div>
                          )}

                          {/* Action Button */}
                          <div className="flex gap-2">
                            <Button
                              size="lg"
                              className={`flex-1 ${
                                hasApplied
                                  ? 'bg-green-600 hover:bg-green-700'
                                  : 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700'
                              } text-white shadow-lg hover:shadow-xl transition-all`}
                              onClick={() => {
                                setSelectedJob(job);
                                setShowJobModal(true);
                              }}
                            >
                              {hasApplied ? (
                                <>
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Applied
                                </>
                              ) : (
                                <>
                                  <Eye className="w-4 h-4 mr-2" />
                                  View & Apply
                                </>
                              )}
                            </Button>
                            <Button
                                size="lg"
                                variant="outline"
                                onClick={() => toggleInterest(job)}
                                className={`${myInterests.some(i => i.jobId === job.id) ? 'border-green-200 text-green-700 bg-green-50' : ''}`}
                              >
                                {myInterests.some(i => i.jobId === job.id) ? 'Interested' : 'I\'m Interested'}
                              </Button>
                              <Button
                                size="lg"
                                variant="outline"
                                className={`px-3 ${savedItems.some(s => s.type === 'job' && s.itemId === job.id) ? 'text-pink-600 border-pink-200 bg-pink-50' : 'text-gray-400'}`}
                                onClick={() => toggleSave('job', job)}
                              >
                                <Heart className={`w-6 h-6 ${savedItems.some(s => s.type === 'job' && s.itemId === job.id) ? 'fill-current' : ''}`} />
                              </Button>
                          </div>
                        </div>

                        {/* Hover Effect Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/0 to-red-500/0 group-hover:from-orange-500/5 group-hover:to-red-500/5 transition-all pointer-events-none rounded-2xl"></div>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-16">
                    <div className="text-center">
                      <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
                        <Briefcase className="w-12 h-12 text-orange-400" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-700 mb-2">No job postings available</h3>
                      <p className="text-gray-500">
                        Check back later for new opportunities or add demo jobs from the admin panel
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* My Job Applications */}
              <Card>
                <CardHeader>
                  <CardTitle>My Job Applications</CardTitle>
                </CardHeader>
                <CardContent>
                  {myJobApplications.length > 0 ? (
                    <div className="space-y-3">
                      {myJobApplications.map((app) => (
                        <div key={app.id} className="p-4 bg-white border border-gray-200 rounded-xl">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium">{app.job?.title || 'Job'}</p>
                              <p className="text-sm text-gray-600">{app.job?.companyName}</p>
                            </div>
                            <Badge className={
                              app.status === 'approved'
                                ? 'bg-green-100 text-green-700'
                                : app.status === 'rejected'
                                ? 'bg-red-100 text-red-700'
                                : app.status === 'waitlisted'
                                ? 'bg-orange-100 text-orange-800'
                                : 'bg-blue-50 text-blue-700'
                            }>
                              {app.status || 'pending'}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-500 mt-2">
                            Applied on {new Date(app.appliedAt).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">You have not applied to any jobs yet.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Saved Items Tab */}
          <TabsContent value="saved">
            <div className="space-y-6">
              <Card className="bg-gradient-to-br from-pink-50 to-purple-50 border-pink-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bookmark className="w-6 h-6 text-pink-600" />
                    Saved Items
                  </CardTitle>
                  <p className="text-sm text-gray-600 mt-2">
                    Your bookmarked courses and jobs
                  </p>
                </CardHeader>
              </Card>

              {savedItems.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                  <Bookmark className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No saved items yet</p>
                  <Button 
                    className="mt-4"
                    onClick={() => setActiveTab('explore')}
                  >
                    Start Exploring
                  </Button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedItems.map((item) => (
                    <motion.div
                      key={item.id}
                      whileHover={{ y: -8, scale: 1.02 }}
                      className="group relative bg-white border-2 border-gray-200 rounded-2xl overflow-hidden hover:border-pink-400 hover:shadow-2xl transition-all duration-300"
                    >
                      {/* Type Badge */}
                      <div className="absolute top-4 right-4 z-10">
                        <Badge className={item.type === 'course' ? 'bg-blue-600' : 'bg-orange-600'}>
                          {item.type === 'course' ? 'Course' : 'Job'}
                        </Badge>
                      </div>

                      {/* Content */}
                      <div className="p-6 space-y-4 pt-12">
                        <div>
                          <h3 className="font-bold text-lg mb-2 line-clamp-2">
                            {item.details.name || item.details.title}
                          </h3>
                          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                            <Building2 className="w-4 h-4" />
                            <span className="font-medium">
                              {item.details.institutionName || item.details.companyName}
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="flex-1"
                            onClick={() => {
                              if (item.type === 'course') {
                                setSelectedCourse(item.details);
                                setShowApplyModal(true);
                              } else {
                                setSelectedJob(item.details);
                                setShowJobModal(true);
                              }
                            }}
                          >
                            View & Apply
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => toggleSave(item.type, item.details)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-600">Full Name</label>
                    <p className="font-medium">{userProfile?.fullName}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Email</label>
                    <p className="font-medium">{userProfile?.email}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Phone</label>
                    <p className="font-medium">{userProfile?.phone}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">ID Number</label>
                    <p className="font-medium">{userProfile?.idNumber}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Date of Birth</label>
                    <p className="font-medium">{userProfile?.dateOfBirth}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Application Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm text-blue-600">Total Applications</p>
                      <p className="text-2xl font-bold text-blue-700">{stats.totalApplications}</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <p className="text-sm text-green-600">Accepted</p>
                      <p className="text-2xl font-bold text-green-700">{stats.acceptedApplications}</p>
                    </div>
                    <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                      <p className="text-sm text-yellow-600">Pending</p>
                      <p className="text-2xl font-bold text-yellow-700">{stats.pendingApplications}</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                      <p className="text-sm text-purple-600">Job Applications</p>
                      <p className="text-2xl font-bold text-purple-700">{stats.jobApplications}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Modals */}
      {showApplyModal && (
        <ApplyCourseModal
          course={selectedCourse}
          onClose={() => {
            setShowApplyModal(false);
            setSelectedCourse(null);
            fetchApplications();
          }}
        />
      )}

      {showJobModal && (
        <ViewJobModal
          job={selectedJob}
          onClose={() => {
            setShowJobModal(false);
            setSelectedJob(null);
          }}
        />
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
}
