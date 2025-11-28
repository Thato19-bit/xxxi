import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/button';

export default function TermsOfService() {
  return (
    <div className="container mx-auto px-6 py-12 max-w-4xl">
      <Link to="/">
        <Button variant="ghost" className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>
      </Link>
      <h1 className="text-3xl font-bold mb-6">Terms of Service</h1>
      <p>Content coming soon...</p>
    </div>
  );
}
