import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle, Coffee, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setName('');
      setEmail('');
      setMessage('');
    }, 1000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
        <span className="text-coffee-accent font-semibold uppercase tracking-wider text-xs">Stay Connected</span>
        <h1 className="text-4xl font-heading font-extrabold text-coffee-dark dark:text-coffee-medium">Visit Brew Haven</h1>
        <p className="text-sm text-text-primary/60 dark:text-gray-400 font-light">
          Drop by for freshly roasted pour-overs, or write us a note about corporate events, catering packages, or feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Side: Contact details & Hours */}
        <div className="space-y-8">
          <div className="bg-white dark:bg-coffee-deep p-6 sm:p-8 rounded-3xl border border-coffee-medium/10 shadow-premium space-y-6">
            <h2 className="text-xl font-heading font-bold border-b border-coffee-medium/10 pb-3 flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-coffee-medium" />
              <span>Contact Information</span>
            </h2>

            <div className="space-y-4 text-sm font-semibold">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-coffee-light dark:bg-coffee-medium/10 text-coffee-dark dark:text-coffee-medium rounded-2xl">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs text-text-primary/50 dark:text-gray-400 block font-normal">OUR CAFE</span>
                  <span>456 Artisans Lane, Seattle, WA 98101</span>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="p-3 bg-coffee-light dark:bg-coffee-medium/10 text-coffee-dark dark:text-coffee-medium rounded-2xl">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs text-text-primary/50 dark:text-gray-400 block font-normal">CALL US</span>
                  <span>+1 (206) 555-0188</span>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="p-3 bg-coffee-light dark:bg-coffee-medium/10 text-coffee-dark dark:text-coffee-medium rounded-2xl">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs text-text-primary/50 dark:text-gray-400 block font-normal">EMAIL US</span>
                  <span>hello@brewhavencafe.com</span>
                </div>
              </div>
            </div>
          </div>

          {/* Opening hours */}
          <div className="bg-white dark:bg-coffee-deep p-6 sm:p-8 rounded-3xl border border-coffee-medium/10 shadow-premium space-y-4">
            <h2 className="text-lg font-heading font-bold border-b border-coffee-medium/10 pb-3 flex items-center space-x-2">
              <Clock className="h-5 w-5 text-coffee-dark dark:text-coffee-medium" />
              <span>Hours of Operation</span>
            </h2>
            <div className="text-sm space-y-2 text-text-primary/75 dark:text-gray-300">
              <p className="flex justify-between"><span>Monday - Friday:</span> <span className="font-semibold">07:00 AM - 10:00 PM</span></p>
              <p className="flex justify-between"><span>Saturday:</span> <span className="font-semibold">08:00 AM - 11:00 PM</span></p>
              <p className="flex justify-between"><span>Sunday:</span> <span className="font-semibold">08:00 AM - 09:00 PM</span></p>
            </div>
          </div>
        </div>

        {/* Right Side: Inquiry Form */}
        <div className="bg-white dark:bg-coffee-deep p-6 sm:p-8 rounded-3xl border border-coffee-medium/10 shadow-premium space-y-6">
          <h2 className="text-xl font-heading font-bold border-b border-coffee-medium/10 pb-3">Send Us a Message</h2>

          {success ? (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="py-12 text-center space-y-4"
            >
              <div className="h-16 w-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto shadow">
                <CheckCircle className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-heading font-bold">Message Sent!</h3>
              <p className="text-xs sm:text-sm text-text-primary/60 dark:text-gray-400 max-w-sm mx-auto">
                Thank you for contacting Brew Haven. We review all messages and get back to you within 24 hours.
              </p>
              <button
                onClick={() => setSuccess(false)}
                className="px-6 py-2.5 bg-coffee-dark text-white rounded-full text-xs font-semibold hover:bg-coffee-accent transition-colors"
              >
                Send Another Message
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-primary/65 dark:text-gray-400">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Liam Gallagher"
                  className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-primary/65 dark:text-gray-400">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. liam@email.com"
                  className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-text-primary/65 dark:text-gray-400">Your Message</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help you?"
                  className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-coffee-dark hover:bg-coffee-accent text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center space-x-2"
              >
                <Send className="h-4 w-4" />
                <span>{loading ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Embedded Location Map Mock */}
      <section className="mt-16 bg-white dark:bg-coffee-deep rounded-3xl border border-coffee-medium/10 overflow-hidden shadow-premium h-96 relative">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=1200"
            alt="Seattle City Map Mock"
            className="w-full h-full object-cover filter brightness-75 contrast-90"
          />
        </div>
        <div className="absolute top-6 left-6 z-10 bg-white/95 dark:bg-coffee-deep/95 backdrop-blur-xs p-5 rounded-2xl shadow-lg border border-coffee-medium/10 max-w-xs space-y-3">
          <div className="flex items-center space-x-2 text-coffee-dark dark:text-coffee-medium">
            <Coffee className="h-5 w-5" />
            <h4 className="font-heading font-bold text-sm">Brew Haven Seattle</h4>
          </div>
          <p className="text-xs text-text-primary/70 dark:text-gray-300 font-light leading-relaxed">
            456 Artisans Lane, Seattle, WA 98101. Situated right opposite the public library. Free parking available.
          </p>
        </div>
      </section>

    </div>
  );
};
