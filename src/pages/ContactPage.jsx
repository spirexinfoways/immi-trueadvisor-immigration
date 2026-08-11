import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import heroimg from '../assets/about.jpg';
import { EMAIL, CONTACT_ENDPOINT } from '../data/site';

const EMPTY_FORM = { firstName: '', lastName: '', email: '', subject: '', message: '', company: '' };

const ContactPage = () => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const [feedback, setFeedback] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  };

  const validate = () => {
    const errors = {};
    if (!form.firstName.trim()) errors.firstName = 'First name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errors.email = 'Enter a valid email address.';
    if (!form.message.trim()) errors.message = 'Please tell us how we can help.';
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;

    const errors = validate();
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      setStatus('error');
      setFeedback('Please correct the highlighted fields.');
      return;
    }

    setStatus('sending');
    setFeedback('');
    setFieldErrors({});

    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, type: 'contact' }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        setFieldErrors(data.errors || {});
        throw new Error(data.error || 'Something went wrong. Please try again.');
      }

      setForm(EMPTY_FORM);
      setStatus('success');
      setFeedback('Thank you! Your message has been sent — our team will get back to you shortly.');
    } catch (err) {
      setStatus('error');
      setFeedback(err.message || `Something went wrong. Please email us at ${EMAIL}.`);
    }
  };

  const inputClass = (field) =>
    `w-full px-5 py-4 rounded-xl border focus:ring-2 focus:ring-red-600 focus:border-transparent outline-none transition bg-gray-50/50 ${
      fieldErrors[field] ? 'border-red-500' : 'border-gray-200'
    }`;

  return (
    <div className="relative bg-[#0a1e5e]">
      {/* Hero Section */}
      <section className="sticky top-0 h-[70vh] w-full flex flex-col justify-center px-6 md:px-20 lg:px-32 text-white overflow-hidden bg-[#0a1e5e]">
        <img 
          src={heroimg} 
          alt="Contact Us"
          loading="eager"
          onLoad={(e) => e.target.classList.remove('opacity-0')}
          className="absolute inset-0 w-full h-full object-cover z-[-2] opacity-0 transition-opacity duration-1000 ease-in-out"
        />
        <div className="absolute inset-0 bg-[#0a1e5e]/50 mix-blend-multiply z-[-1]"></div>

        <div className="w-full max-w-6xl z-10 -mt-20">
          <motion.h1 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-[70px] font-bold mb-6 leading-[1.15] tracking-tight pt-48"
          >
            Contact Us
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="text-[15px] sm:text-lg md:text-[19px] font-medium max-w-2xl text-gray-200 mb-8 leading-relaxed"
          >
            Get in touch with our team of immigration experts.
          </motion.p>
        </div>
      </section>

      {/* Content Section */}
      <section className="relative z-10 -mt-16 md:-mt-24 bg-white rounded-t-[3rem] md:rounded-t-[4rem] min-h-screen pt-20 md:pt-32 pb-16 md:pb-24 shadow-[0_-15px_40px_rgba(0,0,0,0.15)]">
        <div className="w-full mx-auto px-6 md:px-20 lg:px-32 ">
          
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-start">
            
            {/* Left: Contact Info */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-[#0a1e5e] mb-6">
                Get In Touch
              </h2>
              <p className="text-[15px] md:text-[16px] text-gray-600 leading-relaxed mb-12 max-w-md">
                We are here to help you with your immigration journey. Reach out to our team of experts and let us guide you step by step.
              </p>
              
              <div className="space-y-10">
                <div className="flex items-start group">
                  <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center flex-shrink-0 mr-6 transition-colors duration-300 group-hover:bg-red-600 group-hover:text-white">
                    <MapPin size={24} />
                  </div>
                  <div className="pt-1">
                    <h4 className="text-xl font-bold text-[#0a1e5e] mb-2">Office Addresses</h4>
                    <p className="text-[15px] md:text-[16px] text-gray-600 leading-relaxed mb-4">
                      <strong>Immi True Advisor</strong><br/>
                      8293 Boul. Henri-Bourassa,<br/>
                      Québec, QC G1G 5X1, Canada
                    </p>
                    <p className="text-[15px] md:text-[16px] text-gray-600 leading-relaxed">
                      <strong>Immi True Advisor</strong><br/>
                      1586 S 42th St W, Billings,<br/>
                      Montana MT 59102, United States
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start group">
                  <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center flex-shrink-0 mr-6 transition-colors duration-300 group-hover:bg-red-600 group-hover:text-white">
                    <Phone size={24} />
                  </div>
                  <div className="pt-1">
                    <h4 className="text-xl font-bold text-[#0a1e5e] mb-2">Phone Numbers</h4>
                    <p className="text-[15px] md:text-[16px] text-gray-600 leading-relaxed">+1 289 902 6698<br/>+1 458 279 9266</p>
                  </div>
                </div>
                
                <div className="flex items-start group">
                  <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center flex-shrink-0 mr-6 transition-colors duration-300 group-hover:bg-red-600 group-hover:text-white">
                    <Mail size={24} />
                  </div>
                  <div className="pt-1">
                    <h4 className="text-xl font-bold text-[#0a1e5e] mb-2">Email Address</h4>
                    <p className="text-[15px] md:text-[16px] text-gray-600 leading-relaxed">
                      <a href={`mailto:${EMAIL}`} className="hover:text-red-600 transition-colors">{EMAIL}</a>
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start group">
                  <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center flex-shrink-0 mr-6 transition-colors duration-300 group-hover:bg-red-600 group-hover:text-white">
                    <Clock size={24} />
                  </div>
                  <div className="pt-1">
                    <h4 className="text-xl font-bold text-[#0a1e5e] mb-2">Working Hours</h4>
                    <p className="text-[15px] md:text-[16px] text-gray-600 leading-relaxed">Monday - Friday: 9:00 AM - 6:00 PM<br/>Saturday & Sunday: Closed</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right: Contact Form */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="bg-white rounded-[2rem] shadow-[0_8px_40px_rgba(0,0,0,0.08)] border border-gray-100 p-8 md:p-12"
            >
              <h3 className="text-2xl md:text-3xl font-bold text-[#0a1e5e] mb-8">Send us a Message</h3>
              <form className="space-y-6" onSubmit={handleSubmit} noValidate>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-bold text-[#0a1e5e] mb-2">First Name</label>
                    <input
                      id="firstName"
                      name="firstName"
                      type="text"
                      value={form.firstName}
                      onChange={handleChange}
                      autoComplete="given-name"
                      className={inputClass('firstName')}
                      placeholder="John"
                    />
                    {fieldErrors.firstName && <p className="mt-2 text-sm text-red-600">{fieldErrors.firstName}</p>}
                  </div>
                  <div>
                    <label htmlFor="lastName" className="block text-sm font-bold text-[#0a1e5e] mb-2">Last Name</label>
                    <input
                      id="lastName"
                      name="lastName"
                      type="text"
                      value={form.lastName}
                      onChange={handleChange}
                      autoComplete="family-name"
                      className={inputClass('lastName')}
                      placeholder="Doe"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-bold text-[#0a1e5e] mb-2">Email Address</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    className={inputClass('email')}
                    placeholder="john@example.com"
                  />
                  {fieldErrors.email && <p className="mt-2 text-sm text-red-600">{fieldErrors.email}</p>}
                </div>
                <div>
                  <label htmlFor="subject" className="block text-sm font-bold text-[#0a1e5e] mb-2">Subject</label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    value={form.subject}
                    onChange={handleChange}
                    className={inputClass('subject')}
                    placeholder="How can we help?"
                  />
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-bold text-[#0a1e5e] mb-2">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    rows="4"
                    value={form.message}
                    onChange={handleChange}
                    className={`${inputClass('message')} resize-none`}
                    placeholder="Your message here..."
                  ></textarea>
                  {fieldErrors.message && <p className="mt-2 text-sm text-red-600">{fieldErrors.message}</p>}
                </div>

                {/* Honeypot — hidden from real visitors, filled in by bots */}
                <input
                  type="text"
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-400 disabled:cursor-not-allowed text-white font-bold text-lg py-4 rounded-xl transition shadow-md hover:shadow-lg mt-4 flex items-center justify-center gap-2"
                >
                  {status === 'sending' && <Loader2 size={20} className="animate-spin" />}
                  {status === 'sending' ? 'Sending...' : 'Send Message'}
                </button>

                {feedback && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`flex items-start gap-3 rounded-xl p-4 text-[15px] ${
                      status === 'success'
                        ? 'bg-green-50 text-green-800 border border-green-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {status === 'success'
                      ? <CheckCircle2 size={20} className="flex-shrink-0 mt-0.5" />
                      : <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />}
                    <span>{feedback}</span>
                  </div>
                )}
              </form>
            </motion.div>
          </div>
          
          {/* Map Section */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="mt-24 w-full h-[400px] md:h-[500px] rounded-[2rem] overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.08)] border border-gray-100"
          >
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2887.166418464673!2d-79.38927958450284!3d43.64468647912163!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882b34d68bf33a9b%3A0x15edd8c4de1c7581!2sCN%20Tower!5e0!3m2!1sen!2sca!4v1680000000000!5m2!1sen!2sca" 
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen="" 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </motion.div>

        </div>
      </section>
    </div>
  );
};

export default ContactPage;
