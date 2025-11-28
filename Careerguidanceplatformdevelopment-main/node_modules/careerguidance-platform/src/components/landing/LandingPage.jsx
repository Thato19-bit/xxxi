import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { GraduationCap, Building2, Briefcase, Users, ArrowRight, CheckCircle, TrendingUp, BarChart3, Bell } from 'lucide-react';
import { Button } from '../ui/button';
import Footer from '../shared/Footer';


export default function LandingPage() {
  const navigate = useNavigate();
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      icon: <GraduationCap className="w-12 h-12" />,
      title: "Discover Institutions",
      description: "Explore all higher learning institutions in Lesotho and their programs",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: <Building2 className="w-12 h-12" />,
      title: "Apply Online",
      description: "Submit applications to multiple institutions with ease",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: <Briefcase className="w-12 h-12" />,
      title: "Career Placement",
      description: "Connect with employers and find job opportunities after graduation",
      color: "from-orange-500 to-red-500"
    },
    {
      icon: <Users className="w-12 h-12" />,
      title: "Smart Matching",
      description: "AI-powered matching connects qualified graduates with relevant jobs",
      color: "from-green-500 to-emerald-500"
    }
  ];

  const advancedFeatures = [
    {
      icon: <BarChart3 className="w-10 h-10 text-blue-600" />,
      title: "Advanced Analytics",
      description: "Track your application progress with detailed real-time statistics and charts."
    },
    {
      icon: <Bell className="w-10 h-10 text-purple-600" />,
      title: "Instant Notifications",
      description: "Get real-time updates when your application status changes."
    },
    {
      icon: <CheckCircle className="w-10 h-10 text-green-600" />,
      title: "Streamlined Admissions",
      description: "Clear admission status tracking: Pending, Waitlisted, or Admitted."
    }
  ];

  const stats = [
    { value: "10+", label: "Partner Institutions" },
    { value: "500+", label: "Available Programs" },
    { value: "2000+", label: "Active Students" },
    { value: "150+", label: "Partner Companies" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      {/* Hero Section */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-200">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Career Connect
                </h1>
                <p className="text-xs text-gray-600">Lesotho Education Portal</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button 
                variant="ghost" 
                onClick={() => navigate('/login')}
              >
                Sign In
              </Button>
              <Button 
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                onClick={() => navigate('/register')}
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Content */}
      <div className="container mx-auto px-6 pt-32 pb-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-block mb-4">
              <span className="px-4 py-2 rounded-full bg-blue-100 text-blue-700 text-sm font-medium">
                🇱🇸 Built for Lesotho
              </span>
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold mb-6">
              Your Journey to{' '}
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Higher Education
              </span>{' '}
              and Career Success
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Connect with top institutions in Lesotho, apply for programs, and transition seamlessly into your dream career. All in one platform.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-8"
                onClick={() => navigate('/register')}
              >
                Start Your Journey
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => navigate('/login')}
              >
                I Have an Account
              </Button>
            </div>
            <div className="flex items-center gap-6 mt-8">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-sm text-gray-600">Free to Use</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-sm text-gray-600">Secure & Verified</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-sm text-gray-600">24/7 Support</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="relative z-10 bg-white rounded-3xl shadow-2xl p-8 border border-gray-200">
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl opacity-20 blur-xl"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-br from-pink-500 to-orange-500 rounded-2xl opacity-20 blur-xl"></div>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                {features.map((feature, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.05 }}
                    onClick={() => setActiveFeature(index)}
                    className={`p-6 rounded-2xl cursor-pointer transition-all ${
                      activeFeature === index
                        ? 'bg-gradient-to-br ' + feature.color + ' text-white shadow-lg'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <div className={activeFeature === index ? 'text-white' : 'text-gray-700'}>
                      {feature.icon}
                    </div>
                    <h3 className={`mt-4 font-semibold ${activeFeature === index ? 'text-white' : 'text-gray-900'}`}>
                      {feature.title}
                    </h3>
                  </motion.div>
                ))}
              </div>
              
              <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl">
                <p className="text-gray-700">
                  {features[activeFeature].description}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20"
        >
          {stats.map((stat, index) => (
            <div key={index} className="text-center p-6 bg-white rounded-2xl shadow-lg border border-gray-200">
              <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {stat.value}
              </div>
              <div className="text-gray-600 mt-2">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Advanced Features Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-32"
        >
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Powerful Features for Everyone</h2>
            <p className="text-xl text-gray-600">Experience a modern platform built for the future of education</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {advancedFeatures.map((feature, index) => (
              <div key={index} className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
                <div className="mb-6 p-4 bg-gray-50 rounded-2xl inline-block">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* User Types Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-32"
        >
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Who Can Join?</h2>
            <p className="text-xl text-gray-600">Everyone in the education and employment ecosystem</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: <Users className="w-10 h-10" />,
                title: "Students",
                description: "Apply to institutions and find jobs after graduation",
                color: "from-blue-500 to-cyan-500",
                action: () => navigate('/register?role=student')
              },
              {
                icon: <Building2 className="w-10 h-10" />,
                title: "Institutions",
                description: "Manage admissions and publish programs",
                color: "from-purple-500 to-pink-500",
                action: () => navigate('/register?role=institute')
              },
              {
                icon: <Briefcase className="w-10 h-10" />,
                title: "Companies",
                description: "Post jobs and find qualified graduates",
                color: "from-orange-500 to-red-500",
                action: () => navigate('/register?role=company')
              },
              {
                icon: <TrendingUp className="w-10 h-10" />,
                title: "Administrators",
                description: "Oversee the entire platform ecosystem",
                color: "from-green-500 to-emerald-500",
                action: () => navigate('/login')
              }
            ].map((type, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -8 }}
                className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 cursor-pointer group"
                onClick={type.action}
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${type.color} flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
                  {type.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{type.title}</h3>
                <p className="text-gray-600 mb-4">{type.description}</p>
                <div className="flex items-center text-blue-600 group-hover:gap-2 transition-all">
                  <span className="text-sm font-medium">Learn more</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="mt-32 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-center text-white shadow-2xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <div className="relative z-10">
            <h2 className="text-4xl font-bold mb-6">Ready to Transform Your Future?</h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Join thousands of students, institutions, and companies already using Career Connect to shape the future of Lesotho.
            </p>
            <Button 
              size="lg" 
              className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-10 py-6 h-auto rounded-xl font-bold shadow-xl hover:shadow-2xl transition-all"
              onClick={() => navigate('/register')}
            >
              Get Started Now
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}
