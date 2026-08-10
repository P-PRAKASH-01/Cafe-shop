import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  Calendar as CalendarIcon, Clock, Users, MessageSquare, Check, AlertCircle, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Reservations: React.FC = () => {
  const { user } = useAuth();

  // Booking states
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [guests, setGuests] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');

  // Statuses
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [bookedNumber, setBookedNumber] = useState<number | null>(null);

  const timeslots = [
    '08:00 AM', '10:00 AM', '12:00 PM', '02:00 PM', '04:00 PM', '06:00 PM', '08:00 PM', '10:00 PM'
  ];

  // Simulated availability check
  const handleCheckAvailability = () => {
    if (!date || !time) {
      setError('Please choose a date and time slot first.');
      return;
    }
    setChecking(true);
    setError('');
    setAvailable(null);

    // Mock network lag
    setTimeout(() => {
      setChecking(false);
      setAvailable(true); // Always available in sandboxed mock for best customer experience!
    }, 1200);
  };

  const handleBookTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone || !date || !time || !guests) {
      setError('All fields are required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.post('/reservations', {
        name,
        email,
        phone,
        date,
        time,
        guests,
        specialRequests,
        userId: user?.id || null
      });

      setBookedNumber(res.data.tableNumber);
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit reservation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        
        {/* Left Side: Copywriting details */}
        <div className="space-y-6">
          <span className="text-coffee-accent font-semibold uppercase tracking-wider text-xs">Exquisite Dining</span>
          <h1 className="text-4xl sm:text-5xl font-heading font-extrabold text-coffee-dark dark:text-coffee-medium leading-tight">
            Reserve a Table <br />
            & Stay Cozy
          </h1>
          <p className="text-sm sm:text-base text-text-primary/70 dark:text-gray-300 leading-relaxed font-light">
            Skip the morning rush or schedule a premium workspace layout. Whether you are hosting a business brunch, a study group session, or a peaceful coffee tasting, we reserve the perfect spot for you.
          </p>

          <div className="space-y-4">
            {[
              { title: 'Premium Single-Origin Tastings', desc: 'Reserved seating at our brew bar with expert barista tutorials.' },
              { title: 'High-Speed Workstations', desc: 'Equipped with multiple power ports, ergonomic seats, and quiet spaces.' },
              { title: 'Family & Group Lounges', desc: 'Comfortable glass-morphic couches suitable for groups up to 10 guests.' }
            ].map((feature, i) => (
              <div key={i} className="flex items-start space-x-3 text-sm">
                <div className="p-1 bg-coffee-medium/20 text-coffee-dark dark:text-coffee-medium rounded-full mt-0.5">
                  <Check className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold">{feature.title}</h4>
                  <p className="text-text-primary/60 dark:text-gray-400 font-light text-xs mt-0.5">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Interactive Reservation Booking Form Card */}
        <div className="bg-white dark:bg-coffee-deep p-6 sm:p-8 rounded-3xl border border-coffee-medium/10 shadow-premium">
          <AnimatePresence mode="wait">
            {!success ? (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <h2 className="text-xl font-heading font-bold border-b border-coffee-medium/10 pb-3 flex items-center space-x-2">
                  <Sparkles className="h-5 w-5 text-coffee-medium" />
                  <span>Table Reservation Form</span>
                </h2>

                <form onSubmit={handleBookTable} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* Name */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/65 dark:text-gray-400">Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your Name"
                        className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark"
                      />
                    </div>

                    {/* Email */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/65 dark:text-gray-400">Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@email.com"
                        className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark"
                      />
                    </div>

                    {/* Phone */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/65 dark:text-gray-400">Phone</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. +1 555-0199"
                        className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark"
                      />
                    </div>

                    {/* Guest Count */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/65 dark:text-gray-400 flex items-center space-x-1">
                        <Users className="h-4 w-4 text-text-primary/40" />
                        <span>Guests Count</span>
                      </label>
                      <select
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                          <option key={n} value={n}>{n} Guests</option>
                        ))}
                      </select>
                    </div>

                    {/* Date Picker */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/65 dark:text-gray-400 flex items-center space-x-1">
                        <CalendarIcon className="h-4 w-4 text-text-primary/40" />
                        <span>Date Selection</span>
                      </label>
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={date}
                        onChange={(e) => { setDate(e.target.value); setAvailable(null); }}
                        className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none"
                      />
                    </div>

                    {/* Time Slot Picker */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/65 dark:text-gray-400 flex items-center space-x-1">
                        <Clock className="h-4 w-4 text-text-primary/40" />
                        <span>Time Slot</span>
                      </label>
                      <select
                        value={time}
                        onChange={(e) => { setTime(e.target.value); setAvailable(null); }}
                        required
                        className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none"
                      >
                        <option value="">Choose Slot</option>
                        {timeslots.map(ts => (
                          <option key={ts} value={ts}>{ts}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Special Requests */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-text-primary/65 dark:text-gray-400 flex items-center space-x-1">
                      <MessageSquare className="h-4 w-4 text-text-primary/40" />
                      <span>Special Requests / Notes</span>
                    </label>
                    <textarea
                      rows={2}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="e.g. Window seat, silent zone, wheelchair access..."
                      className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none"
                    />
                  </div>

                  {/* Availability Checker button */}
                  {available === null && (
                    <button
                      type="button"
                      onClick={handleCheckAvailability}
                      disabled={checking}
                      className="w-full py-2.5 bg-coffee-medium text-coffee-deep font-bold rounded-xl text-xs hover:bg-coffee-dark hover:text-white transition-colors"
                    >
                      {checking ? 'Checking Slots...' : 'Check Availability'}
                    </button>
                  )}

                  {/* Availability Feedback & Final Submit */}
                  {available && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-3 pt-3 border-t border-coffee-medium/10"
                    >
                      <p className="text-xs text-green-600 font-semibold flex items-center space-x-1 bg-green-50 dark:bg-green-950/20 p-2.5 rounded-xl">
                        <Check className="h-4 w-4" />
                        <span>Tables are available! Ready to lock your booking.</span>
                      </p>
                      
                      {error && (
                        <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl flex items-center space-x-2">
                          <AlertCircle className="h-4 w-4" />
                          <span>{error}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-coffee-dark hover:bg-coffee-accent text-white font-bold rounded-xl text-xs shadow-md transition-colors"
                      >
                        {loading ? 'Confirming Reservation...' : 'Confirm Table Booking'}
                      </button>
                    </motion.div>
                  )}
                </form>
              </motion.div>
            ) : (
              // Success card
              <motion.div
                key="success"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="py-10 text-center space-y-6"
              >
                <div className="h-20 w-20 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg">
                  <Check className="h-10 w-10" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-heading font-extrabold text-coffee-dark dark:text-coffee-medium">Table Reserved!</h2>
                  <p className="text-sm text-text-primary/60 dark:text-gray-400">
                    Your table reservation is logged. A confirmation notification has been sent.
                  </p>
                </div>

                <div className="bg-coffee-light/60 dark:bg-coffee-medium/5 p-4 rounded-2xl border border-coffee-medium/10 text-xs text-left max-w-xs mx-auto space-y-2">
                  <div className="flex justify-between"><span>Date:</span> <span className="font-bold">{date}</span></div>
                  <div className="flex justify-between"><span>Time Slot:</span> <span className="font-bold">{time}</span></div>
                  <div className="flex justify-between"><span>Guests:</span> <span className="font-bold">{guests} People</span></div>
                  <div className="flex justify-between border-t border-coffee-medium/10 pt-2 font-bold text-coffee-dark dark:text-coffee-medium">
                    <span>Table Assigned:</span> <span>Table #{bookedNumber}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setName(user?.name || '');
                    setEmail(user?.email || '');
                    setPhone(user?.phone || '');
                    setDate('');
                    setTime('');
                    setGuests(2);
                    setSpecialRequests('');
                    setAvailable(null);
                    setSuccess(false);
                  }}
                  className="px-6 py-2.5 bg-coffee-dark text-white rounded-full text-xs font-semibold hover:bg-coffee-accent transition-colors"
                >
                  Book Another Table
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};
