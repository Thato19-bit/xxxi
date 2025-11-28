import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { GraduationCap, Mail, Lock, User, Building2, Briefcase, Users, ArrowLeft, Eye, EyeOff, Loader2, Phone, MapPin, FileText } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';
import CompactFooter from '../shared/CompactFooter';

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signup } = useAuth();
  
  const roleParam = searchParams.get('role');
  const [selectedRole, setSelectedRole] = useState(roleParam || null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    // Common fields
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    
    // Student fields
    fullName: '',
    idNumber: '',
    dateOfBirth: '',
    gender: '',
    
    // Institute fields
    institutionName: '',
    registrationNumber: '',
    institutionType: '',
    website: '',
    description: '',
    
    // Company fields
    companyName: '',
    industry: '',
    companySize: '',
    companyDescription: ''
  });

  const roles = [
    {
      id: 'student',
      icon: <Users className="w-10 h-10" />,
      title: 'Student',
      description: 'Apply to institutions and find career opportunities',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'institute',
      icon: <Building2 className="w-10 h-10" />,
      title: 'Institution',
      description: 'Manage admissions and publish programs',
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 'company',
      icon: <Briefcase className="w-10 h-10" />,
      title: 'Company',
      description: 'Post jobs and recruit qualified graduates',
      color: 'from-orange-500 to-red-500'
    }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      let userData = {
        email: formData.email,
        phone: formData.phone,
        address: formData.address
      };

      // Add role-specific data
      if (selectedRole === 'student') {
        userData = {
          ...userData,
          fullName: formData.fullName,
          idNumber: formData.idNumber,
          dateOfBirth: formData.dateOfBirth,
          gender: formData.gender
        };
      } else if (selectedRole === 'institute') {
        userData = {
          ...userData,
          institutionName: formData.institutionName,
          registrationNumber: formData.registrationNumber,
          institutionType: formData.institutionType,
          website: formData.website,
          description: formData.description
        };
      } else if (selectedRole === 'company') {
        userData = {
          ...userData,
          companyName: formData.companyName,
          industry: formData.industry,
          companySize: formData.companySize,
          companyDescription: formData.companyDescription
        };
      }

      const result = await signup(formData.email, formData.password, userData, selectedRole);
      
      if (result.success) {
        toast.success('Registration successful! Please check your email to verify your account.');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        toast.error(result.message || 'Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('An error occurred during registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 flex flex-col">
      <div className="flex-1 py-12 px-6">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={() => selectedRole ? setSelectedRole(null) : navigate('/')}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {selectedRole ? 'Choose Different Role' : 'Back to Home'}
          </Button>

          {/* Registration Card */}
          <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-200">
            {/* Logo */}
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <GraduationCap className="w-10 h-10 text-white" />
              </div>
            </div>

            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-2">Create Your Account</h1>
              <p className="text-gray-600">Join the Career Connect community</p>
            </div>

            <AnimatePresence mode="wait">
              {!selectedRole ? (
                /* Role Selection */
                <motion.div
                  key="role-selection"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-4"
                >
                  <p className="text-center text-gray-700 mb-6">Select your account type:</p>
                  <div className="grid md:grid-cols-3 gap-4">
                    {roles.map((role) => (
                      <motion.button
                        key={role.id}
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedRole(role.id)}
                        className="p-6 rounded-2xl border-2 border-gray-200 hover:border-transparent hover:shadow-xl transition-all group bg-white"
                      >
                        <div className={`w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br ${role.color} flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
                          {role.icon}
                        </div>
                        <h3 className="font-bold mb-2">{role.title}</h3>
                        <p className="text-sm text-gray-600">{role.description}</p>
                      </motion.button>
                    ))}
                  </div>

                  <div className="text-center mt-8">
                    <p className="text-gray-600 mb-4">Already have an account?</p>
                    <Link to="/login">
                      <Button variant="outline" className="w-full md:w-auto">
                        Sign In Instead
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              ) : (
                /* Registration Form */
                <motion.form
                  key="registration-form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >
                  {/* Role Badge */}
                  <div className="flex justify-center">
                    <div className={`px-6 py-3 rounded-full bg-gradient-to-r ${roles.find(r => r.id === selectedRole)?.color} text-white font-medium`}>
                      Registering as {roles.find(r => r.id === selectedRole)?.title}
                    </div>
                  </div>

                  {/* Common Fields */}
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Email */}
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          placeholder="your.email@example.com"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="pl-10"
                        />
                      </div>
                    </div>

                    {/* Phone */}
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number *</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          id="phone"
                          name="phone"
                          type="tel"
                          placeholder="+266 XXXX XXXX"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Role-Specific Fields */}
                  {selectedRole === 'student' && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name (Sesotho/English) *</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <Input
                            id="fullName"
                            name="fullName"
                            placeholder="e.g., Thabo Mokoena / Palesa Mohale"
                            value={formData.fullName}
                            onChange={handleChange}
                            required
                            className="pl-10"
                          />
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="idNumber">National ID Number *</Label>
                          <Input
                            id="idNumber"
                            name="idNumber"
                            placeholder="XXXXXXXXX"
                            value={formData.idNumber}
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                          <Input
                            id="dateOfBirth"
                            name="dateOfBirth"
                            type="date"
                            value={formData.dateOfBirth}
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="gender">Gender *</Label>
                        <select
                          id="gender"
                          name="gender"
                          value={formData.gender}
                          onChange={handleChange}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select Gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </>
                  )}

                  {selectedRole === 'institute' && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="institutionName">Institution Name *</Label>
                        <div className="relative">
                          <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <Input
                            id="institutionName"
                            name="institutionName"
                            placeholder="e.g., National University of Lesotho"
                            value={formData.institutionName}
                            onChange={handleChange}
                            required
                            className="pl-10"
                          />
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="registrationNumber">Registration Number *</Label>
                          <Input
                            id="registrationNumber"
                            name="registrationNumber"
                            placeholder="REG-XXXX"
                            value={formData.registrationNumber}
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="institutionType">Institution Type *</Label>
                          <select
                            id="institutionType"
                            name="institutionType"
                            value={formData.institutionType}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Type</option>
                            <option value="university">University</option>
                            <option value="polytechnic">Polytechnic</option>
                            <option value="college">College</option>
                            <option value="vocational">Vocational Training</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="website">Website (Optional)</Label>
                        <Input
                          id="website"
                          name="website"
                          type="url"
                          placeholder="https://www.example.ls"
                          value={formData.website}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="description">Institution Description *</Label>
                        <Textarea
                          id="description"
                          name="description"
                          placeholder="Brief description of your institution..."
                          value={formData.description}
                          onChange={handleChange}
                          required
                          rows={4}
                        />
                      </div>
                    </>
                  )}

                  {selectedRole === 'company' && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="companyName">Company Name *</Label>
                        <div className="relative">
                          <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <Input
                            id="companyName"
                            name="companyName"
                            placeholder="e.g., Lesotho Communications"
                            value={formData.companyName}
                            onChange={handleChange}
                            required
                            className="pl-10"
                          />
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="industry">Industry *</Label>
                          <select
                            id="industry"
                            name="industry"
                            value={formData.industry}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Industry</option>
                            <option value="technology">Technology</option>
                            <option value="finance">Finance & Banking</option>
                            <option value="healthcare">Healthcare</option>
                            <option value="education">Education</option>
                            <option value="manufacturing">Manufacturing</option>
                            <option value="retail">Retail</option>
                            <option value="telecommunications">Telecommunications</option>
                            <option value="agriculture">Agriculture</option>
                            <option value="other">Other</option>
                          </select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="companySize">Company Size *</Label>
                          <select
                            id="companySize"
                            name="companySize"
                            value={formData.companySize}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Size</option>
                            <option value="1-10">1-10 employees</option>
                            <option value="11-50">11-50 employees</option>
                            <option value="51-200">51-200 employees</option>
                            <option value="201-500">201-500 employees</option>
                            <option value="500+">500+ employees</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="companyDescription">Company Description *</Label>
                        <Textarea
                          id="companyDescription"
                          name="companyDescription"
                          placeholder="Brief description of your company..."
                          value={formData.companyDescription}
                          onChange={handleChange}
                          required
                          rows={4}
                        />
                      </div>
                    </>
                  )}

                  {/* Address */}
                  <div className="space-y-2">
                    <Label htmlFor="address">Physical Address *</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                      <Textarea
                        id="address"
                        name="address"
                        placeholder="Full physical address in Lesotho"
                        value={formData.address}
                        onChange={handleChange}
                        required
                        rows={2}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  {/* Password Fields */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="password">Password *</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          id="password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Min. 6 characters"
                          value={formData.password}
                          onChange={handleChange}
                          required
                          className="pl-10 pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm Password *</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Re-enter password"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          required
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      'Create Account'
                    )}
                  </Button>

                  {/* Terms */}
                  <p className="text-xs text-center text-gray-600">
                    By registering, you agree to our{' '}
                    <Link to="/terms" className="text-blue-600 hover:text-blue-700 underline">
                      Terms of Service
                    </Link>
                    {' '}and{' '}
                    <Link to="/privacy" className="text-blue-600 hover:text-blue-700 underline">
                      Privacy Policy
                    </Link>
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
      </div>

      {/* Compact Footer */}
      <CompactFooter />
    </div>
  );
}
