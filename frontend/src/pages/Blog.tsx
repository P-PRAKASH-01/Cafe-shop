import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, ArrowRight } from 'lucide-react';
import api from '../services/api';

export const Blog: React.FC = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await api.get('/blogs');
        setBlogs(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
        <span className="text-coffee-accent font-semibold uppercase tracking-wider text-xs">Aromas & Insights</span>
        <h1 className="text-4xl font-heading font-extrabold text-coffee-dark dark:text-coffee-medium">The Coffee Journal</h1>
        <p className="text-sm text-text-primary/60 dark:text-gray-400 font-light">
          Expand your sensory coffee wisdom. Explore brewing tutorials, drink recipes, milk guides, and direct trade agricultural news.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-text-primary/50">Loading articles...</div>
      ) : blogs.length === 0 ? (
        <div className="py-12 text-center text-sm text-text-primary/50">No journal entries logged.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {blogs.map((blog) => (
            <article
              key={blog._id}
              className="bg-white dark:bg-coffee-deep rounded-3xl overflow-hidden shadow-premium hover:shadow-premium-hover border border-coffee-medium/10 transition-all flex flex-col h-full"
            >
              {/* Image banner */}
              <div className="relative pt-[60%] bg-coffee-light/10 overflow-hidden">
                <img
                  src={blog.image || 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=400'}
                  alt={blog.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>

              {/* Body */}
              <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  {/* Meta tag details */}
                  <div className="flex flex-wrap gap-2">
                    {blog.tags?.map((tag: string, idx: number) => (
                      <span
                        key={idx}
                        className="text-[9px] bg-coffee-light dark:bg-coffee-medium/10 text-coffee-dark dark:text-coffee-medium font-bold px-2 py-0.5 rounded-full uppercase"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h3 className="font-heading text-lg font-bold hover:text-coffee-dark dark:hover:text-coffee-medium transition-colors cursor-pointer" onClick={() => navigate(`/blog/${blog.slug}`)}>
                    {blog.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-text-primary/60 dark:text-gray-400 font-light leading-relaxed line-clamp-3">
                    {blog.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-coffee-medium/10 flex items-center justify-between text-[11px] text-text-primary/50 dark:text-gray-400 font-semibold">
                  <div className="flex items-center space-x-2">
                    <User className="h-3.5 w-3.5" />
                    <span>{blog.author}</span>
                  </div>
                  <button
                    onClick={() => navigate(`/blog/${blog.slug}`)}
                    className="inline-flex items-center space-x-1 text-coffee-dark dark:text-coffee-medium hover:text-coffee-accent font-bold"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
