'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Link as LinkIcon, ArrowRight } from 'lucide-react';

export function SearchBar() {
  const [url, setUrl] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    try {
      const urlObj = new URL(url);
      const domain = urlObj.hostname;
      const path = urlObj.pathname;
      // Redirect to /domain/path
      router.push(`/${domain}${path}`);
    } catch (error) {
      alert('Please enter a valid URL');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full flex items-center group">
      <div className="absolute left-4 text-gray-400 pointer-events-none group-focus-within:text-blue-500 transition-colors">
        <LinkIcon className="w-5 h-5" />
      </div>
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Paste product link (Amazon, Flipkart, Myntra)"
        className="w-full pl-12 pr-14 py-4 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none text-base font-medium placeholder:font-light"
        autoFocus
      />
      <button 
        type="submit" 
        disabled={!url}
        className="absolute right-2 p-2.5 bg-gray-900 rounded-lg text-white hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg active:scale-95"
      >
        <ArrowRight className="w-5 h-5" />
      </button>
    </form>
  );
}
