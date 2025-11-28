import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Shield, Users, Building2, Briefcase, BookOpen, 
  LogOut, CheckCircle, XCircle, Clock, Search, Eye, Trash2, Send
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import { 
  collection, query, where, getDocs, updateDoc, deleteDoc, doc, onSnapshot 
} from 'firebase/firestore';
import { toast } from 'sonner';
import DemoDataGenerator from './DemoDataGenerator';
import Footer from '../shared/Footer';
import AnalyticsDashboard from '../shared/AnalyticsDashboard';
import NotificationsSystem from '../shared/NotificationsSystem';
import BroadcastModal from './BroadcastModal';

export default function AdminDashboard() {
  const { currentUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    students: 0,
    institutes: 0,
    companies: 0,
    applications: 0
  });
  const [analyticsData, setAnalyticsData] = useState(null);
  const [pendingInstitutes, setPendingInstitutes] = useState([]);
  const [pendingCompanies, setPendingCompanies] = useState([]);
  const [allInstitutes, setAllInstitutes] = useState([]);
  const [allCompanies, setAllCompanies] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);

  useEffect(() => {
    fetchStats();
    fetchPendingAccounts();
    fetchAllInstitutes();
    fetchAllCompanies();
    fetchAllStudents();
  }, []);

  const fetchStats = async () => {
    try {
      const studentsQuery = query(collection(db, 'users'), where('role', '==', 'student'));
      const institutesQuery = query(collection(db, 'users'), where('role', '==', 'institute'));
      const companiesQuery = query(collection(db, 'users'), where('role', '==', 'company'));
      const applicationsQuery = query(collection(db, 'applications'));

      const [students, institutes, companies, applications] = await Promise.all([
        getDocs(studentsQuery),
        getDocs(institutesQuery),
        getDocs(companiesQuery),
        getDocs(applicationsQuery)
      ]);

      setStats({
        students: students.size,
        institutes: institutes.size,
        companies: companies.size,
        applications: applications.size
      });

      // Prepare Analytics Data
      setAnalyticsData({
        stats: {
          totalUsers: students.size + institutes.size + companies.size,
          activeJobs: 0, // Fetch this if needed
          totalApplications: applications.size,
          institutions: institutes.size
        },
        chartData: [
          { name: 'Students', applications: students.size, jobs: 0 },
          { name: 'Institutes', applications: institutes.size, jobs: 0 },
          { name: 'Companies', applications: companies.size, jobs: 0 },
        ],
        pieData: [
          { name: 'Students', value: students.size },
          { name: 'Institutes', value: institutes.size },
          { name: 'Companies', value: companies.size },
        ]
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchPendingAccounts = async () => {
    try {
      const institutesQuery = query(
        collection(db, 'users'),
        where('role', '==', 'institute'),
        where('status', '==', 'pending')
      );
      const companiesQuery = query(
        collection(db, 'users'),
        where('role', '==', 'company'),
        where('status', '==', 'pending')
      );

      const [institutes, companies] = await Promise.all([
        getDocs(institutesQuery),
        getDocs(companiesQuery)
      ]);

      setPendingInstitutes(institutes.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setPendingCompanies(companies.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error fetching pending accounts:', error);
    }
  };

  const fetchAllInstitutes = async () => {
    try {
      const q = query(collection(db, 'users'), where('role', '==', 'institute'));
      const snapshot = await getDocs(q);
      setAllInstitutes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error fetching institutes:', error);
    }
  };

  const fetchAllCompanies = async () => {
    try {
      const q = query(collection(db, 'users'), where('role', '==', 'company'));
      const snapshot = await getDocs(q);
      setAllCompanies(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  const fetchAllStudents = async () => {
    try {
      const q = query(collection(db, 'users'), where('role', '==', 'student'));
      const snapshot = await getDocs(q);
      setAllStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleApproveAccount = async (accountId, type) => {
    try {
      await updateDoc(doc(db, 'users', accountId), {
        status: 'approved',
        approvedAt: new Date().toISOString()
      });

      toast.success(`${type} account approved successfully`);
      await createNotification(
        accountId,
        'Account Approved',
        `Your ${type} account has been approved. You can now log in.`,
        'success'
      );
      
      fetchPendingAccounts();
      fetchStats();
      if (type === 'Institute') fetchAllInstitutes();
      if (type === 'Company') fetchAllCompanies();
      if (type === 'Student') fetchAllStudents();
    } catch (error) {
      console.error('Error approving account:', error);
      toast.error('Failed to approve account');
    }
  };

  const handleRejectAccount = async (accountId, type) => {
    if (!confirm('Are you sure you want to reject this account?')) return;

    try {
      await deleteDoc(doc(db, 'users', accountId));
      toast.success(`${type} account rejected and removed`);
      // Note: Cannot notify rejected/deleted user as account is gone, but could email if email service existed
      
      fetchPendingAccounts();
      fetchStats();
    } catch (error) {
      console.error('Error rejecting account:', error);
      toast.error('Failed to reject account');
    }
  };

  const handleSuspendAccount = async (accountId, type) => {
    if (!confirm('Are you sure you want to suspend this account?')) return;

    try {
      await updateDoc(doc(db, 'users', accountId), {
        status: 'suspended',
        suspendedAt: new Date().toISOString()
      });

      toast.success(`${type} account suspended`);
      await createNotification(
        accountId,
        'Account Suspended',
        `Your ${type} account has been suspended. Please contact support.`,
        'error'
      );

      if (type === 'Institute') fetchAllInstitutes();
      if (type === 'Company') fetchAllCompanies();
      if (type === 'Student') fetchAllStudents();
    } catch (error) {
      console.error('Error suspending account:', error);
      toast.error('Failed to suspend account');
    }
  };

  const handleDeleteAccount = async (accountId, type) => {
    if (!confirm('Are you sure you want to permanently delete this account? This action cannot be undone.')) return;

    try {
      await deleteDoc(doc(db, 'users', accountId));
      toast.success(`${type} account deleted`);
      fetchStats();
      if (type === 'Institute') fetchAllInstitutes();
      if (type === 'Company') fetchAllCompanies();
      if (type === 'Student') fetchAllStudents();
    } catch (error) {
      console.error('Error deleting account:', error);
      toast.error('Failed to delete account');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-700">Approved</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-700">Pending</Badge>;
      case 'suspended':
        return <Badge className="bg-red-100 text-red-700">Suspended</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-orange-600 flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl">Admin Portal</h1>
                <p className="text-sm text-gray-600">System Management</p>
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
            <h2 className="text-2xl font-bold mb-6">System Overview</h2>
            <AnalyticsDashboard data={analyticsData} />
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white border border-gray-200">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="pending">
              Pending Approvals
              {(pendingInstitutes.length + pendingCompanies.length) > 0 && (
                <Badge className="ml-2 bg-red-500 text-white">
                  {pendingInstitutes.length + pendingCompanies.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="institutes">Institutions</TabsTrigger>
            <TabsTrigger value="companies">Companies</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="demo">Starter Data</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <Clock className="w-5 h-5 text-gray-600" />
                      <div>
                        <p className="font-medium">System Status</p>
                        <p className="text-sm text-gray-600">All systems operational</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    className="w-full justify-start bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                    onClick={() => setShowBroadcastModal(true)}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Broadcast Message
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => setActiveTab('pending')}
                  >
                    <Clock className="w-4 h-4 mr-2" />
                    Review Pending Approvals
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => setActiveTab('institutes')}
                  >
                    <Building2 className="w-4 h-4 mr-2" />
                    Manage Institutions
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => setActiveTab('companies')}
                  >
                    <Briefcase className="w-4 h-4 mr-2" />
                    Manage Companies
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Pending Approvals Tab */}
          <TabsContent value="pending">
            <div className="space-y-6">
              {/* Pending Institutes */}
              {pendingInstitutes.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Pending Institution Approvals</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {pendingInstitutes.map((institute) => (
                        <div key={institute.id} className="p-4 bg-white border border-gray-200 rounded-xl">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="font-bold">{institute.institutionName}</h3>
                              <p className="text-sm text-gray-600">{institute.institutionType}</p>
                              <p className="text-xs text-gray-500">Reg: {institute.registrationNumber}</p>
                            </div>
                            {getStatusBadge(institute.status)}
                          </div>
                          <p className="text-sm text-gray-700 mb-3">{institute.description}</p>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleApproveAccount(institute.id, 'Institute')}
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:bg-red-50"
                              onClick={() => handleRejectAccount(institute.id, 'Institute')}
                            >
                              <XCircle className="w-4 h-4 mr-2" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Pending Companies */}
              {pendingCompanies.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Pending Company Approvals</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {pendingCompanies.map((company) => (
                        <div key={company.id} className="p-4 bg-white border border-gray-200 rounded-xl">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="font-bold">{company.companyName}</h3>
                              <p className="text-sm text-gray-600">{company.industry}</p>
                              <p className="text-xs text-gray-500">Size: {company.companySize}</p>
                            </div>
                            {getStatusBadge(company.status)}
                          </div>
                          <p className="text-sm text-gray-700 mb-3">{company.companyDescription}</p>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleApproveAccount(company.id, 'Company')}
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:bg-red-50"
                              onClick={() => handleRejectAccount(company.id, 'Company')}
                            >
                              <XCircle className="w-4 h-4 mr-2" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {pendingInstitutes.length === 0 && pendingCompanies.length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <p className="text-gray-500">No pending approvals</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Institutes Tab */}
          <TabsContent value="institutes">
            <Card>
              <CardHeader>
                <CardTitle>All Institutions</CardTitle>
                <Input
                  placeholder="Search institutions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="mt-4"
                />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {allInstitutes
                    .filter(inst => 
                      inst.institutionName?.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((institute) => (
                      <div key={institute.id} className="p-4 bg-white border border-gray-200 rounded-xl">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-bold">{institute.institutionName}</h3>
                            <p className="text-sm text-gray-600">{institute.institutionType}</p>
                          </div>
                          {getStatusBadge(institute.status)}
                        </div>
                        <div className="flex gap-2 mt-3">
                          {institute.status === 'approved' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleSuspendAccount(institute.id, 'Institute')}
                            >
                              Suspend
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => handleDeleteAccount(institute.id, 'Institute')}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Companies Tab */}
          <TabsContent value="companies">
            <Card>
              <CardHeader>
                <CardTitle>All Companies</CardTitle>
                <Input
                  placeholder="Search companies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="mt-4"
                />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {allCompanies
                    .filter(comp => 
                      comp.companyName?.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((company) => (
                      <div key={company.id} className="p-4 bg-white border border-gray-200 rounded-xl">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-bold">{company.companyName}</h3>
                            <p className="text-sm text-gray-600">{company.industry}</p>
                          </div>
                          {getStatusBadge(company.status)}
                        </div>
                        <div className="flex gap-2 mt-3">
                          {company.status === 'approved' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleSuspendAccount(company.id, 'Company')}
                            >
                              Suspend
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => handleDeleteAccount(company.id, 'Company')}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students">
            <Card>
              <CardHeader>
                <CardTitle>All Students</CardTitle>
                <Input
                  placeholder="Search students by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="mt-4"
                />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {allStudents
                    .filter(student => 
                      student.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      student.email?.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((student) => (
                      <div key={student.id} className="p-4 bg-white border border-gray-200 rounded-xl">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-bold">{student.fullName}</h3>
                            <p className="text-sm text-gray-600">{student.email}</p>
                            <p className="text-xs text-gray-500">ID: {student.idNumber}</p>
                          </div>
                          {getStatusBadge(student.status || 'pending')}
                        </div>
                        <div className="flex gap-2 mt-3">
                          {student.status !== 'suspended' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-yellow-600 hover:bg-yellow-50"
                              onClick={() => handleSuspendAccount(student.id, 'Student')}
                            >
                              Suspend
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleApproveAccount(student.id, 'Student')}
                            >
                              Activate
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => handleDeleteAccount(student.id, 'Student')}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                  {allStudents.length === 0 && (
                    <p className="text-gray-500 text-center py-4">No students found</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Demo Data Tab */}
          <TabsContent value="demo">
            <DemoDataGenerator />
          </TabsContent>
        </Tabs>
      </div>

      {showBroadcastModal && (
        <BroadcastModal onClose={() => setShowBroadcastModal(false)} />
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
}
