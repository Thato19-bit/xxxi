import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Send, Users, Building2, Briefcase, Globe } from 'lucide-react';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { db } from '../../firebase/config';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { createNotification } from '../shared/NotificationsSystem';
import { toast } from 'sonner';

export default function BroadcastModal({ onClose }) {
  const [loading, setLoading] = useState(false);
  const [targetRole, setTargetRole] = useState('all');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  const handleSend = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let usersQuery;
      if (targetRole === 'all') {
        usersQuery = query(collection(db, 'users'));
      } else {
        usersQuery = query(collection(db, 'users'), where('role', '==', targetRole));
      }

      const snapshot = await getDocs(usersQuery);
      const users = snapshot.docs.map(doc => doc.id);

      // Send in batches to avoid overwhelming
      const BATCH_SIZE = 50;
      for (let i = 0; i < users.length; i += BATCH_SIZE) {
        const batch = users.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map(userId => 
          createNotification(userId, title, message, 'info')
        ));
      }

      toast.success(`Broadcast sent successfully to ${users.length} users`);
      onClose();
    } catch (error) {
      console.error('Broadcast error:', error);
      toast.error('Failed to send broadcast');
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
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full"
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Send className="w-6 h-6 text-blue-600" />
            System Broadcast
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSend} className="p-6 space-y-6">
          <div className="space-y-2">
            <Label>Target Audience</Label>
            <div className="grid grid-cols-2 gap-3">
              <div 
                className={`p-3 border rounded-lg cursor-pointer flex items-center gap-2 ${targetRole === 'all' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
                onClick={() => setTargetRole('all')}
              >
                <Globe className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium">All Users</span>
              </div>
              <div 
                className={`p-3 border rounded-lg cursor-pointer flex items-center gap-2 ${targetRole === 'student' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
                onClick={() => setTargetRole('student')}
              >
                <Users className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium">Students</span>
              </div>
              <div 
                className={`p-3 border rounded-lg cursor-pointer flex items-center gap-2 ${targetRole === 'institute' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
                onClick={() => setTargetRole('institute')}
              >
                <Building2 className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium">Institutions</span>
              </div>
              <div 
                className={`p-3 border rounded-lg cursor-pointer flex items-center gap-2 ${targetRole === 'company' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
                onClick={() => setTargetRole('company')}
              >
                <Briefcase className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-medium">Companies</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Message Title</Label>
            <Input
              id="title"
              placeholder="e.g., System Maintenance, Important Update"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message Content</Label>
            <Textarea
              id="message"
              placeholder="Type your announcement here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={5}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="bg-blue-600 hover:bg-blue-700"
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send Broadcast'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
