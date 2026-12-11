import React from 'react';
import { Loader2 } from 'lucide-react';
import './PageLoader.css';

export const PageLoader = ({ message = 'Loading workspace...' }) => (
  <div className="page-loader" role="status" aria-live="polite">
    <Loader2 size={28} className="page-loader-spinner" />
    <span>{message}</span>
  </div>
);

export default PageLoader;
