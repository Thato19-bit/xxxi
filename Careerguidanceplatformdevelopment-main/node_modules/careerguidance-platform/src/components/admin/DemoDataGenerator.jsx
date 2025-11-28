import { useState } from 'react';
import { motion } from 'motion/react';
import { Database, Loader2, CheckCircle, Sparkles, Building2, GraduationCap, Briefcase } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { db } from '../../firebase/config';
import { collection, addDoc, setDoc, doc } from 'firebase/firestore';
import { toast } from 'sonner';

// Demo Universities/Institutions
const demoInstitutions = [
  {
    uid: 'demo-nul-001',
    email: 'nul@demo.ls',
    institutionName: 'National University of Lesotho (NUL)',
    role: 'institute',
    status: 'approved',
    emailVerified: true,
    phone: '+266 2231 0000',
    address: 'Roma, Maseru, Lesotho',
    website: 'www.nul.ls',
    description: 'The premier university in Lesotho, offering diverse programs across multiple faculties.',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'demo-lerotholi-002',
    email: 'lerotholi@demo.ls',
    institutionName: 'Lerotholi Polytechnic',
    role: 'institute',
    status: 'approved',
    emailVerified: true,
    phone: '+266 2231 2000',
    address: 'Maseru, Lesotho',
    website: 'www.lerotholi.ls',
    description: 'Leading technical and vocational training institution in Lesotho.',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'demo-limkokwing-003',
    email: 'limkokwing@demo.ls',
    institutionName: 'Limkokwing University of Creative Technology',
    role: 'institute',
    status: 'approved',
    emailVerified: true,
    phone: '+266 2231 3000',
    address: 'Maseru, Lesotho',
    website: 'www.limkokwing.ls',
    description: 'Innovative university focusing on creative technology and design.',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'demo-botho-004',
    email: 'botho@demo.ls',
    institutionName: 'Botho University',
    role: 'institute',
    status: 'approved',
    emailVerified: true,
    phone: '+266 2231 4000',
    address: 'Maseru, Lesotho',
    website: 'www.bothouniversity.com',
    description: 'Private university offering quality education in business and technology.',
    createdAt: new Date().toISOString()
  }
];

// Demo Courses
const demoCourses = [
  // NUL Courses
  {
    name: 'Bachelor of Science in Computer Science',
    faculty: 'Science and Technology',
    description: 'Comprehensive program covering software development, algorithms, database systems, and computer networks. Prepares students for careers in software engineering, system administration, and IT consulting.',
    duration: '4 Years',
    requirements: 'COSC with minimum C grade, Mathematics and English',
    instituteId: 'demo-nul-001',
    institutionName: 'National University of Lesotho (NUL)',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    name: 'Bachelor of Commerce in Accounting',
    faculty: 'Business and Economics',
    description: 'Professional accounting program preparing students for careers in finance, auditing, and financial management. Includes practical training and professional certification preparation.',
    duration: '4 Years',
    requirements: 'COSC with minimum C grade, Mathematics and English',
    instituteId: 'demo-nul-001',
    institutionName: 'National University of Lesotho (NUL)',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    name: 'Bachelor of Education (Secondary)',
    faculty: 'Education',
    description: 'Teacher education program preparing educators for secondary schools. Includes teaching practice and pedagogical training.',
    duration: '4 Years',
    requirements: 'COSC with minimum C grade in relevant subjects',
    instituteId: 'demo-nul-001',
    institutionName: 'National University of Lesotho (NUL)',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    name: 'Bachelor of Arts in Development Studies',
    faculty: 'Social Sciences',
    description: 'Interdisciplinary program focusing on social, economic, and political development. Prepares students for careers in NGOs, government, and international organizations.',
    duration: '4 Years',
    requirements: 'COSC with minimum C grade',
    instituteId: 'demo-nul-001',
    institutionName: 'National University of Lesotho (NUL)',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  // Lerotholi Courses
  {
    name: 'Diploma in Civil Engineering',
    faculty: 'Engineering',
    description: 'Practical engineering program focusing on construction, infrastructure development, and project management. Includes hands-on training and industry placements.',
    duration: '3 Years',
    requirements: 'COSC with Mathematics and Physical Science',
    instituteId: 'demo-lerotholi-002',
    institutionName: 'Lerotholi Polytechnic',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    name: 'Diploma in Electrical Engineering',
    faculty: 'Engineering',
    description: 'Technical program covering electrical systems, power distribution, and electronics. Prepares students for careers in electrical installation and maintenance.',
    duration: '3 Years',
    requirements: 'COSC with Mathematics and Physical Science',
    instituteId: 'demo-lerotholi-002',
    institutionName: 'Lerotholi Polytechnic',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    name: 'Diploma in Business Management',
    faculty: 'Business Studies',
    description: 'Comprehensive business program covering management principles, marketing, finance, and entrepreneurship. Includes practical business projects.',
    duration: '3 Years',
    requirements: 'COSC with minimum C grade',
    instituteId: 'demo-lerotholi-002',
    institutionName: 'Lerotholi Polytechnic',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  // Limkokwing Courses
  {
    name: 'Bachelor of Information Technology',
    faculty: 'Information Technology',
    description: 'Modern IT program covering web development, mobile apps, cloud computing, and cybersecurity. Focus on practical skills and industry standards.',
    duration: '4 Years',
    requirements: 'COSC with Mathematics',
    instituteId: 'demo-limkokwing-003',
    institutionName: 'Limkokwing University of Creative Technology',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    name: 'Bachelor of Design in Multimedia',
    faculty: 'Creative Arts',
    description: 'Creative program in graphic design, animation, video production, and digital media. Includes portfolio development and industry projects.',
    duration: '4 Years',
    requirements: 'COSC with Art or Design background preferred',
    instituteId: 'demo-limkokwing-003',
    institutionName: 'Limkokwing University of Creative Technology',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  // Botho Courses
  {
    name: 'Bachelor of Business Administration',
    faculty: 'Business',
    description: 'Comprehensive business administration program covering management, strategy, operations, and leadership. Prepares students for management roles.',
    duration: '4 Years',
    requirements: 'COSC with minimum C grade',
    instituteId: 'demo-botho-004',
    institutionName: 'Botho University',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    name: 'Bachelor of Science in Information Systems',
    faculty: 'Information Technology',
    description: 'IT program focusing on business information systems, database management, and enterprise solutions. Combines technical and business skills.',
    duration: '4 Years',
    requirements: 'COSC with Mathematics',
    instituteId: 'demo-botho-004',
    institutionName: 'Botho University',
    status: 'active',
    createdAt: new Date().toISOString()
  }
];

// Demo Companies
const demoCompanies = [
  {
    uid: 'demo-company-001',
    email: 'standardbank@demo.ls',
    companyName: 'Standard Bank Lesotho',
    role: 'company',
    status: 'approved',
    emailVerified: true,
    phone: '+266 2231 5000',
    address: 'Kingsway, Maseru, Lesotho',
    industry: 'Banking and Finance',
    website: 'www.standardbank.co.ls',
    description: 'Leading financial services provider in Lesotho',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'demo-company-002',
    email: 'vodacom@demo.ls',
    companyName: 'Vodacom Lesotho',
    role: 'company',
    status: 'approved',
    emailVerified: true,
    phone: '+266 2231 6000',
    address: 'Maseru, Lesotho',
    industry: 'Telecommunications',
    website: 'www.vodacom.co.ls',
    description: 'Premier telecommunications provider',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'demo-company-003',
    email: 'lesothotourism@demo.ls',
    companyName: 'Lesotho Tourism Development Corporation',
    role: 'company',
    status: 'approved',
    emailVerified: true,
    phone: '+266 2231 7000',
    address: 'Maseru, Lesotho',
    industry: 'Tourism and Hospitality',
    website: 'www.ltdc.org.ls',
    description: 'Promoting tourism and hospitality in Lesotho',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'demo-company-004',
    email: 'maseru-tech@demo.ls',
    companyName: 'Maseru Tech Solutions',
    role: 'company',
    status: 'approved',
    emailVerified: true,
    phone: '+266 2231 8000',
    address: 'Maseru, Lesotho',
    industry: 'Information Technology',
    website: 'www.maserutech.ls',
    description: 'IT solutions and software development company',
    createdAt: new Date().toISOString()
  }
];

// Demo Jobs
const demoJobs = [
  {
    title: 'Software Developer',
    description: 'We are seeking a talented Software Developer to join our dynamic IT team. You will be responsible for developing, testing, and maintaining software applications. The ideal candidate should have strong programming skills and experience with modern web technologies.',
    requirements: 'Bachelor\'s degree in Computer Science or related field. Minimum 2 years of experience in software development. Proficiency in JavaScript, React, Node.js, and database management.',
    qualifications: 'Experience with cloud platforms (AWS/Azure)\nKnowledge of Agile methodologies\nStrong problem-solving skills\nExcellent communication abilities',
    type: 'full-time',
    location: 'Maseru, Lesotho',
    salary: 'M15,000 - M25,000',
    benefits: 'Medical insurance, pension fund, professional development opportunities, flexible working hours',
    companyId: 'demo-company-004',
    companyName: 'Maseru Tech Solutions',
    industry: 'Information Technology',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Financial Analyst',
    description: 'Join our finance team as a Financial Analyst. You will analyze financial data, prepare reports, and provide insights to support business decisions. This role offers excellent growth opportunities in the banking sector.',
    requirements: 'Bachelor\'s degree in Accounting, Finance, or Commerce. Strong analytical skills and attention to detail. Proficiency in Excel and financial modeling.',
    qualifications: 'Professional accounting qualification (ACCA/CA)\nExperience in banking or financial services\nAdvanced Excel skills\nKnowledge of financial regulations',
    type: 'full-time',
    location: 'Maseru, Lesotho',
    salary: 'M18,000 - M28,000',
    benefits: 'Competitive salary, medical aid, pension, annual bonus, career development',
    companyId: 'demo-company-001',
    companyName: 'Standard Bank Lesotho',
    industry: 'Banking and Finance',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Network Engineer',
    description: 'We are looking for a Network Engineer to design, implement, and maintain our telecommunications network infrastructure. You will work with cutting-edge technology and ensure network reliability and performance.',
    requirements: 'Bachelor\'s degree in Information Technology, Computer Science, or Telecommunications. Experience with network configuration and troubleshooting. Knowledge of routing protocols and network security.',
    qualifications: 'Cisco CCNA/CCNP certification\nExperience with 4G/5G networks\nStrong problem-solving abilities\nAbility to work under pressure',
    type: 'full-time',
    location: 'Maseru, Lesotho',
    salary: 'M16,000 - M24,000',
    benefits: 'Medical insurance, training opportunities, performance bonuses, company vehicle',
    companyId: 'demo-company-002',
    companyName: 'Vodacom Lesotho',
    industry: 'Telecommunications',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Tourism Marketing Manager',
    description: 'Lead our marketing efforts to promote Lesotho as a premier tourism destination. You will develop marketing strategies, manage campaigns, and work with stakeholders to boost tourism in the country.',
    requirements: 'Bachelor\'s degree in Marketing, Business, or Tourism. Minimum 3 years of marketing experience. Strong communication and creative skills.',
    qualifications: 'Experience in tourism or hospitality industry\nDigital marketing expertise\nEvent management skills\nMultilingual abilities (Sesotho, English)',
    type: 'full-time',
    location: 'Maseru, Lesotho',
    salary: 'M14,000 - M22,000',
    benefits: 'Travel opportunities, flexible schedule, creative freedom, networking events',
    companyId: 'demo-company-003',
    companyName: 'Lesotho Tourism Development Corporation',
    industry: 'Tourism and Hospitality',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Junior Accountant',
    description: 'Entry-level position for a Junior Accountant to support our finance department. You will assist with bookkeeping, financial reporting, and administrative tasks. Great opportunity for recent graduates.',
    requirements: 'Diploma or Bachelor\'s degree in Accounting. Basic knowledge of accounting principles. Proficiency in accounting software.',
    qualifications: 'Willingness to learn\nAttention to detail\nGood organizational skills\nTeam player',
    type: 'full-time',
    location: 'Maseru, Lesotho',
    salary: 'M8,000 - M12,000',
    benefits: 'Training provided, mentorship program, career growth opportunities',
    companyId: 'demo-company-001',
    companyName: 'Standard Bank Lesotho',
    industry: 'Banking and Finance',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Web Designer',
    description: 'Creative Web Designer needed to design and develop engaging websites and digital experiences. You will work with clients to create visually appealing and user-friendly web solutions.',
    requirements: 'Diploma or Bachelor\'s in Design, IT, or related field. Portfolio demonstrating web design skills. Proficiency in design tools (Figma, Adobe Creative Suite).',
    qualifications: 'HTML/CSS knowledge\nUI/UX design experience\nCreative thinking\nClient communication skills',
    type: 'full-time',
    location: 'Maseru, Lesotho',
    salary: 'M10,000 - M18,000',
    benefits: 'Creative work environment, flexible hours, portfolio building opportunities',
    companyId: 'demo-company-004',
    companyName: 'Maseru Tech Solutions',
    industry: 'Information Technology',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Customer Service Representative',
    description: 'Join our customer service team to help customers with inquiries, resolve issues, and provide excellent service. This role is perfect for people who enjoy helping others.',
    requirements: 'High school diploma or equivalent. Excellent communication skills in Sesotho and English. Customer service experience preferred.',
    qualifications: 'Friendly and patient demeanor\nProblem-solving skills\nComputer literacy\nAbility to work shifts',
    type: 'full-time',
    location: 'Maseru, Lesotho',
    salary: 'M6,000 - M10,000',
    benefits: 'On-the-job training, performance incentives, career advancement',
    companyId: 'demo-company-002',
    companyName: 'Vodacom Lesotho',
    industry: 'Telecommunications',
    status: 'active',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Tour Guide',
    description: 'Share the beauty of Lesotho with visitors as a Tour Guide. Lead tours, provide information about local culture and history, and ensure visitors have memorable experiences.',
    requirements: 'High school diploma. Knowledge of Lesotho\'s history, culture, and geography. Excellent communication skills. Valid driver\'s license.',
    qualifications: 'Tourism certification\nMultilingual (Sesotho, English, Afrikaans)\nFirst aid certification\nPassion for tourism',
    type: 'full-time',
    location: 'Various locations, Lesotho',
    salary: 'M7,000 - M12,000',
    benefits: 'Travel opportunities, tips, flexible schedule, outdoor work',
    companyId: 'demo-company-003',
    companyName: 'Lesotho Tourism Development Corporation',
    industry: 'Tourism and Hospitality',
    status: 'active',
    createdAt: new Date().toISOString()
  }
];

export default function DemoDataGenerator() {
  const [loading, setLoading] = useState({
    institutions: false,
    courses: false,
    companies: false,
    jobs: false
  });
  const [completed, setCompleted] = useState({
    institutions: false,
    courses: false,
    companies: false,
    jobs: false
  });

  const addInstitutions = async () => {
    setLoading(prev => ({ ...prev, institutions: true }));
    try {
      for (const institution of demoInstitutions) {
        await setDoc(doc(db, 'users', institution.uid), institution);
      }
      toast.success(`Added ${demoInstitutions.length} institutions!`);
      setCompleted(prev => ({ ...prev, institutions: true }));
    } catch (error) {
      console.error('Error adding institutions:', error);
      toast.error('Failed to add institutions. Some may already exist.');
    } finally {
      setLoading(prev => ({ ...prev, institutions: false }));
    }
  };

  const addCourses = async () => {
    setLoading(prev => ({ ...prev, courses: true }));
    try {
      for (const course of demoCourses) {
        await addDoc(collection(db, 'courses'), course);
      }
      toast.success(`Added ${demoCourses.length} courses!`);
      setCompleted(prev => ({ ...prev, courses: true }));
    } catch (error) {
      console.error('Error adding courses:', error);
      toast.error('Failed to add courses. Please try again.');
    } finally {
      setLoading(prev => ({ ...prev, courses: false }));
    }
  };

  const addCompanies = async () => {
    setLoading(prev => ({ ...prev, companies: true }));
    try {
      for (const company of demoCompanies) {
        await setDoc(doc(db, 'users', company.uid), company);
      }
      toast.success(`Added ${demoCompanies.length} companies!`);
      setCompleted(prev => ({ ...prev, companies: true }));
    } catch (error) {
      console.error('Error adding companies:', error);
      toast.error('Failed to add companies. Some may already exist.');
    } finally {
      setLoading(prev => ({ ...prev, companies: false }));
    }
  };

  const addJobs = async () => {
    setLoading(prev => ({ ...prev, jobs: true }));
    try {
      for (const job of demoJobs) {
        await addDoc(collection(db, 'jobs'), job);
      }
      toast.success(`Added ${demoJobs.length} jobs!`);
      setCompleted(prev => ({ ...prev, jobs: true }));
    } catch (error) {
      console.error('Error adding jobs:', error);
      toast.error('Failed to add jobs. Please try again.');
    } finally {
      setLoading(prev => ({ ...prev, jobs: false }));
    }
  };

  const addAll = async () => {
    await addInstitutions();
    await addCourses();
    await addCompanies();
    await addJobs();
    toast.success('All starter content has been added successfully!');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle>Starter Content</CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                Quickly populate institutions, courses, companies, and job opportunities for evaluation and onboarding
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Institutions */}
          <div className="p-6 border border-gray-200 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <GraduationCap className="w-8 h-8 text-blue-600" />
                <div>
                  <h3 className="font-bold">Universities & Institutions</h3>
                  <p className="text-sm text-gray-600">
                    {demoInstitutions.length} institutions including NUL, Lerotholi, Limkokwing, and Botho
                  </p>
                </div>
              </div>
              {completed.institutions && (
                <Badge className="bg-green-100 text-green-700">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Added
                </Badge>
              )}
            </div>
            <Button
              onClick={addInstitutions}
              disabled={loading.institutions || completed.institutions}
              className="w-full"
            >
              {loading.institutions ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding Institutions...
                </>
              ) : completed.institutions ? (
                'Already Added'
              ) : (
                <>
                  <Building2 className="w-4 h-4 mr-2" />
                  Add {demoInstitutions.length} Institutions
                </>
              )}
            </Button>
          </div>

          {/* Courses */}
          <div className="p-6 border border-gray-200 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <GraduationCap className="w-8 h-8 text-purple-600" />
                <div>
                  <h3 className="font-bold">Courses & Programs</h3>
                  <p className="text-sm text-gray-600">
                    {demoCourses.length} courses across various faculties and institutions
                  </p>
                </div>
              </div>
              {completed.courses && (
                <Badge className="bg-green-100 text-green-700">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Added
                </Badge>
              )}
            </div>
            <Button
              onClick={addCourses}
              disabled={loading.courses || completed.courses}
              className="w-full"
            >
              {loading.courses ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding Courses...
                </>
              ) : completed.courses ? (
                'Already Added'
              ) : (
                <>
                  <GraduationCap className="w-4 h-4 mr-2" />
                  Add {demoCourses.length} Courses
                </>
              )}
            </Button>
          </div>

          {/* Companies */}
          <div className="p-6 border border-gray-200 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Building2 className="w-8 h-8 text-orange-600" />
                <div>
                  <h3 className="font-bold">Companies</h3>
                  <p className="text-sm text-gray-600">
                    {demoCompanies.length} companies including Standard Bank, Vodacom, Tourism Corp, and Tech Solutions
                  </p>
                </div>
              </div>
              {completed.companies && (
                <Badge className="bg-green-100 text-green-700">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Added
                </Badge>
              )}
            </div>
            <Button
              onClick={addCompanies}
              disabled={loading.companies || completed.companies}
              className="w-full"
            >
              {loading.companies ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding Companies...
                </>
              ) : completed.companies ? (
                'Already Added'
              ) : (
                <>
                  <Building2 className="w-4 h-4 mr-2" />
                  Add {demoCompanies.length} Companies
                </>
              )}
            </Button>
          </div>

          {/* Jobs */}
          <div className="p-6 border border-gray-200 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Briefcase className="w-8 h-8 text-green-600" />
                <div>
                  <h3 className="font-bold">Job Opportunities</h3>
                  <p className="text-sm text-gray-600">
                    {demoJobs.length} job postings across various industries and skill levels
                  </p>
                </div>
              </div>
              {completed.jobs && (
                <Badge className="bg-green-100 text-green-700">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Added
                </Badge>
              )}
            </div>
            <Button
              onClick={addJobs}
              disabled={loading.jobs || completed.jobs}
              className="w-full"
            >
              {loading.jobs ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding Jobs...
                </>
              ) : completed.jobs ? (
                'Already Added'
              ) : (
                <>
                  <Briefcase className="w-4 h-4 mr-2" />
                  Add {demoJobs.length} Job Postings
                </>
              )}
            </Button>
          </div>

          {/* Add All Button */}
          <div className="pt-4 border-t border-gray-200">
            <Button
              onClick={addAll}
              disabled={Object.values(loading).some(v => v)}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              size="lg"
            >
              <Database className="w-5 h-5 mr-2" />
              Add All Starter Content
            </Button>
            <p className="text-xs text-gray-500 text-center mt-2">
              This will add institutions, courses, companies, and jobs at once
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <h3 className="font-bold mb-2 text-blue-900">About Starter Content</h3>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li>All data is based on real Lesotho institutions and companies</li>
            <li>Courses include realistic descriptions and requirements</li>
            <li>Jobs cover various industries and experience levels</li>
            <li>You can add this data multiple times (duplicates may occur)</li>
            <li>Starter content helps users explore and evaluate the platform quickly</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

