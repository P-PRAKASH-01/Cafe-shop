import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Calendar, Coffee } from 'lucide-react';
import api from '../services/api';

export const BlogDetails: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [blog, setBlog] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogDetail = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/blogs/${slug}`);
        setBlog(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogDetail();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Coffee className="h-10 w-10 text-coffee-dark dark:text-coffee-medium animate-float-slow mx-auto" />
          <p className="font-semibold text-text-primary/60 dark:text-gray-400">Loading journal article...</p>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold font-heading">Article Not Found</h2>
        <button onClick={() => navigate('/blog')} className="px-6 py-2 bg-coffee-dark text-white rounded-full">
          Back to Journal
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left">
      {/* Back button */}
      <button
        onClick={() => navigate('/blog')}
        className="inline-flex items-center space-x-2 text-text-primary/60 hover:text-coffee-dark dark:text-gray-400 dark:hover:text-coffee-medium mb-8 font-semibold transition-colors"
      >
        <ArrowLeft className="h-4.5 w-4.5" />
        <span>Back to Journal</span>
      </button>

      {/* Main Container */}
      <div className="bg-white dark:bg-coffee-deep rounded-3xl border border-coffee-medium/10 shadow-premium overflow-hidden p-6 sm:p-10 space-y-8">
        
        {/* Header Metadata */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {blog.tags?.map((tag: string, idx: number) => (
              <span
                key={idx}
                className="text-[9px] bg-coffee-light dark:bg-coffee-medium/10 text-coffee-dark dark:text-coffee-medium font-bold px-2.5 py-1 rounded-full uppercase"
              >
                {tag}
              </span>
            ))}
          </div>

          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-coffee-dark dark:text-coffee-medium leading-tight">
            {blog.title}
          </h1>

          <div className="flex items-center space-x-6 text-xs text-text-primary/50 dark:text-gray-400 font-semibold border-b border-coffee-medium/10 pb-4">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>Written by {blog.author}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>{new Date(blog.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
          </div>
        </div>

        {/* Hero image banner */}
        <div className="rounded-2xl overflow-hidden h-[40vh] w-full bg-coffee-light/10">
          <img
            src={blog.image || 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=800'}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>

        {/* Article Summary */}
        <p className="text-base sm:text-lg text-coffee-dark/80 dark:text-coffee-medium/85 italic leading-relaxed border-l-4 border-coffee-medium pl-6 py-1">
          {blog.summary}
        </p>

        {/* HTML Article content rendering */}
        <div 
          className="prose prose-coffee dark:prose-invert max-w-none text-sm sm:text-base text-text-primary/75 dark:text-gray-300 leading-relaxed font-light space-y-4"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />

      </div>
    </div>
  );
};
