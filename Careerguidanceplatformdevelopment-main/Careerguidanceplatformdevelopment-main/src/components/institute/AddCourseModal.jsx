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

export default function AddCourseModal({ faculties, onClose }) {
  const { currentUser, userProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    faculty: '',
    description: '',
    duration: '',
    requirements: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (faculties.length === 0) {
      toast.error('Please add at least one faculty before adding courses');
      return;
    }

    setLoading(true);

    try {
      await addDoc(collection(db, 'courses'), {
        ...formData,
        instituteId: currentUser.uid,
        institutionName: userProfile?.institutionName,
        createdAt: new Date().toISOString(),
        status: 'active'
      });

      toast.success('Course added successfully!');
      
      await logActivity(
        currentUser.uid,
        'institute',
        'course_added',
        'course',
        formData.name,
        { instituteId: currentUser.uid }
      );

      onClose();
    } catch (error) {
      console.error('Error adding course:', error);
      toast.error('Failed to add course. Please try again.');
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
          <h2 className="text-2xl font-bold">Add New Course</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Course Name *</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g., Bachelor of Science in Computer Science"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="faculty">Faculty *</Label>
              <select
                id="faculty"
                name="faculty"
                value={formData.faculty}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Faculty</option>
                {faculties.map((faculty) => (
                  <option key={faculty.id} value={faculty.name}>
                    {faculty.name}
                  </option>
                ))}
              </select>
              {faculties.length === 0 && (
                <p className="text-xs text-red-600">Please add a faculty first</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration *</Label>
              <Input
                id="duration"
                name="duration"
                placeholder="e.g., 3 Years / 4 Years"
                value={formData.duration}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tuitionFees">Tuition Fees (Per Year)</Label>
            <Input
              id="tuitionFees"
              name="tuitionFees"
              placeholder="e.g., M15,000"
              value={formData.tuitionFees || ''}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Course Description *</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Provide a detailed description of the course..."
              value={formData.description}
              onChange={handleChange}
              required
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="requirements">Entry Requirements *</Label>
            <Textarea
              id="requirements"
              name="requirements"
              placeholder="e.g., LGCSE with C or better in Mathematics, English, and Science"
              value={formData.requirements}
              onChange={handleChange}
              required
              rows={3}
            />
          </div>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700 font-medium mb-2">Note:</p>
            <ul className="text-xs text-blue-600 space-y-1 list-disc list-inside">
              <li>Students can apply to unlimited courses at your institution</li>
              <li>Make sure entry requirements are clear and accurate</li>
              <li>Course will be visible to all students immediately after creation</li>
            </ul>
          </div>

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
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              disabled={loading || faculties.length === 0}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                'Add Course'
              )}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
