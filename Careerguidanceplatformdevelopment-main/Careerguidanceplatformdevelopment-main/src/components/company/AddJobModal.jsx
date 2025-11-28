import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Loader2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import { collection, addDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import { createNotification, logActivity } from '../shared/NotificationsSystem';

export default function AddJobModal({ onClose }) {
  const { currentUser, userProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    qualifications: '',
    type: 'full-time',
    location: 'Maseru, Lesotho',
    salary: '',
    benefits: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await addDoc(collection(db, 'jobs'), {
        ...formData,
        companyId: currentUser.uid,
        companyName: userProfile?.companyName,
        industry: userProfile?.industry,
        createdAt: new Date().toISOString(),
        status: 'active'
      });

      toast.success('Job posted successfully!');
      await createNotification(
        currentUser.uid,
        'Job Posted',
        `Your job '${formData.title}' has been posted`,
        'success'
      );
      await logActivity(
        currentUser.uid,
        'company',
        'job_posted',
        'job',
        formData.title,
        { companyId: currentUser.uid }
      );
      onClose();
    } catch (error) {
      console.error('Error posting job:', error);
      toast.error('Failed to post job. Please try again.');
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
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Post New Job</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Job Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Job Title *</Label>
            <Input
              id="title"
              name="title"
              placeholder="e.g., Software Developer"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          {/* Type, Location, Experience */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Job Type *</Label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="experienceLevel">Experience Level</Label>
              <select
                id="experienceLevel"
                name="experienceLevel"
                value={formData.experienceLevel || 'Entry Level'}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Entry Level">Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior Level">Senior Level</option>
                <option value="Executive">Executive</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="closingDate">Closing Date</Label>
              <Input
                id="closingDate"
                name="closingDate"
                type="date"
                value={formData.closingDate || ''}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="location">Location *</Label>
            <Input
              id="location"
              name="location"
              placeholder="e.g., Maseru, Lesotho"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>

          {/* Salary */}
          <div className="space-y-2">
            <Label htmlFor="salary">Salary Range</Label>
            <Input
              id="salary"
              name="salary"
              placeholder="e.g., M10,000 - M15,000 per month"
              value={formData.salary}
              onChange={handleChange}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Job Description *</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Provide a detailed description of the role, responsibilities, and what the candidate will do..."
              value={formData.description}
              onChange={handleChange}
              required
              rows={5}
            />
          </div>

          {/* Requirements */}
          <div className="space-y-2">
            <Label htmlFor="requirements">Requirements *</Label>
            <Textarea
              id="requirements"
              name="requirements"
              placeholder="List the key requirements for this position (e.g., minimum education, experience, skills)..."
              value={formData.requirements}
              onChange={handleChange}
              required
              rows={4}
            />
          </div>

          {/* Qualifications */}
          <div className="space-y-2">
            <Label htmlFor="qualifications">
              Preferred Qualifications
              <span className="text-sm text-gray-500 ml-2">(One per line)</span>
            </Label>
            <Textarea
              id="qualifications"
              name="qualifications"
              placeholder="e.g.,&#10;Bachelor's degree in Computer Science&#10;3+ years of experience in web development&#10;Strong problem-solving skills"
              value={formData.qualifications}
              onChange={handleChange}
              rows={4}
            />
          </div>

          {/* Benefits */}
          <div className="space-y-2">
            <Label htmlFor="benefits">Benefits & Perks</Label>
            <Textarea
              id="benefits"
              name="benefits"
              placeholder="Describe the benefits and perks offered (e.g., health insurance, flexible hours, professional development)..."
              value={formData.benefits}
              onChange={handleChange}
              rows={3}
            />
          </div>

          {/* Info Box */}
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <p className="text-sm text-orange-700 font-medium mb-2">Automatic Candidate Filtering:</p>
            <ul className="text-xs text-orange-600 space-y-1 list-disc list-inside">
              <li>All registered students can view and apply for job postings</li>
              <li>Candidates are automatically filtered based on qualifications</li>
              <li>You'll receive interview-ready applicants only</li>
              <li>Review academic performance and certificates in applicant profiles</li>
            </ul>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Posting...
                </>
              ) : (
                'Post Job'
              )}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
