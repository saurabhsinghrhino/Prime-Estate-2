import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, ChevronLeft, PlusCircle, ArrowRight } from 'lucide-react';
import axios from 'axios';
import { useSocket } from '../context/SocketContext.jsx';

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [activeTicket, setActiveTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [subject, setSubject] = useState('');
  const [initialMessage, setInitialMessage] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const socket = useSocket();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const messageEndRef = useRef(null);

  // Fetch customer's tickets
  const fetchTickets = async () => {
    if (!isAuthenticated || user?.role !== 'customer') return;
    try {
      const res = await axios.get('/api/support/customer');
      setTickets(res.data.data);
    } catch (err) {
      console.error('Error fetching tickets:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchTickets();
    }
  }, [isOpen, isAuthenticated]);

  // Handle active ticket change and join room
  useEffect(() => {
    if (activeTicket) {
      // Get full details
      const fetchDetails = async () => {
        try {
          const res = await axios.get(`/api/support/${activeTicket._id}`);
          setMessages(res.data.data.messages);
        } catch (err) {
          console.error(err);
        }
      };

      fetchDetails();

      if (socket) {
        socket.emit('join_ticket', activeTicket._id);
      }
    }
  }, [activeTicket, socket]);

  // Listen for socket messages
  useEffect(() => {
    if (socket) {
      const handleReceive = (data) => {
        if (activeTicket && data.ticketId === activeTicket._id) {
          setMessages((prev) => [...prev, {
            sender: { _id: data.senderId, name: data.senderName, role: data.senderRole },
            message: data.message,
            createdAt: new Date(),
          }]);
        }
      };

      socket.on('receive_message', handleReceive);

      return () => {
        socket.off('receive_message', handleReceive);
      };
    }
  }, [socket, activeTicket]);

  // Scroll to bottom
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeTicket) return;

    try {
      const msgText = newMessage;
      setNewMessage('');
      
      // Save message in database
      await axios.post(`/api/support/${activeTicket._id}/reply`, {
        message: msgText,
      });

      // Emit live via socket
      if (socket) {
        socket.emit('send_message', {
          ticketId: activeTicket._id,
          message: msgText,
          senderId: user._id,
          senderName: user.name,
          senderRole: user.role,
        });
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !initialMessage.trim()) return;

    try {
      setLoading(true);
      const res = await axios.post('/api/support', {
        subject,
        message: initialMessage,
      });
      setActiveTicket(res.data.data);
      setSubject('');
      setInitialMessage('');
      setShowCreateForm(false);
      fetchTickets();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-4 bg-gold hover:bg-gold-light text-dark rounded-full shadow-2xl hover:scale-105 transition-transform"
        aria-label="Open support chat"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
      </button>

      {/* Chat Box */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="absolute bottom-18 right-0 w-96 h-[500px] glass-panel-gold rounded-lg shadow-2xl border border-gold/30 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-dark p-4 border-b border-gold/20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {activeTicket && (
                  <button onClick={() => setActiveTicket(null)} className="text-gold p-1 hover:bg-dark-border rounded">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                )}
                <span className="font-serif text-sm tracking-widest text-white">CONCIERGE SUPPORT</span>
              </div>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>

            {/* Content area */}
            <div className="flex-grow overflow-y-auto p-4 flex flex-col">
              {!isAuthenticated ? (
                <div className="my-auto text-center space-y-4 px-4">
                  <p className="text-gray-400 text-xs">Please sign in to access our private digital concierge and raise support tickets.</p>
                  <a href="/login" className="inline-block bg-gold text-dark font-bold text-xs tracking-widest px-6 py-2.5 rounded">SIGN IN</a>
                </div>
              ) : user?.role !== 'customer' ? (
                <div className="my-auto text-center space-y-2 px-4">
                  <p className="text-gray-400 text-xs">Chat assistance is available for clients and buyers. Dashboards have separate panel logs.</p>
                </div>
              ) : activeTicket ? (
                /* Ticket Chat screen */
                <div className="flex-grow flex flex-col justify-between h-full">
                  <div className="flex-grow overflow-y-auto space-y-3 pb-4 max-h-[340px]">
                    <div className="p-3 border border-dark-border rounded bg-dark-lighter text-[11px] mb-2">
                      <span className="font-bold text-gold">Subject: {activeTicket.subject}</span>
                    </div>
                    
                    {messages.map((m, idx) => {
                      const isMe = m.sender._id === user._id;
                      return (
                        <div key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                          <div className={`p-3 max-w-[80%] rounded text-xs leading-relaxed ${
                            isMe ? 'bg-gold text-dark rounded-br-none' : 'bg-dark-lighter border border-dark-border text-gray-200 rounded-bl-none'
                          }`}>
                            <p>{m.message}</p>
                          </div>
                          <span className="text-[9px] text-gray-500 mt-1">
                            {isMe ? 'You' : m.sender.name} &bull; {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      );
                    })}
                    <div ref={messageEndRef} />
                  </div>

                  <form onSubmit={handleSend} className="flex gap-2 border-t border-dark-border pt-3">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type your message..."
                      className="flex-grow bg-dark-lighter border border-dark-border rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-gold"
                    />
                    <button type="submit" className="p-2 bg-gold hover:bg-gold-light text-dark rounded">
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              ) : showCreateForm ? (
                /* Create ticket form */
                <form onSubmit={handleCreateTicket} className="space-y-4 my-auto">
                  <h4 className="text-sm font-bold text-white tracking-wide">Create Support Request</h4>
                  <div>
                    <label className="text-[10px] text-gray-400 tracking-wider block mb-1">SUBJECT</label>
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Schedule inspection question"
                      className="w-full bg-dark border border-dark-border rounded p-2.5 text-xs text-white focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 tracking-wider block mb-1">MESSAGE</label>
                    <textarea
                      required
                      rows={3}
                      value={initialMessage}
                      onChange={(e) => setInitialMessage(e.target.value)}
                      placeholder="Explain your request in detail..."
                      className="w-full bg-dark border border-dark-border rounded p-2.5 text-xs text-white focus:outline-none focus:border-gold resize-none"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="flex-1 bg-dark-lighter text-white font-bold text-[10px] tracking-widest py-2.5 rounded border border-dark-border"
                    >
                      CANCEL
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-gold text-dark font-bold text-[10px] tracking-widest py-2.5 rounded hover:bg-gold-light"
                    >
                      SUBMIT
                    </button>
                  </div>
                </form>
              ) : (
                /* Ticket List Screen */
                <div className="flex-grow flex flex-col justify-between">
                  <div className="space-y-2.5 overflow-y-auto max-h-[320px] pr-1">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-bold text-gray-400 tracking-wider">YOUR TICKETS</span>
                      <button
                        onClick={() => setShowCreateForm(true)}
                        className="flex items-center gap-1 text-[10px] text-gold font-bold"
                      >
                        <PlusCircle className="h-3 w-3" />
                        NEW REQUEST
                      </button>
                    </div>

                    {tickets.length === 0 ? (
                      <div className="text-center py-12 text-xs text-gray-500">You have no open tickets.</div>
                    ) : (
                      tickets.map((t) => (
                        <div
                          key={t._id}
                          onClick={() => setActiveTicket(t)}
                          className="p-3 bg-dark-lighter hover:bg-dark-border border border-dark-border hover:border-gold/20 rounded cursor-pointer transition-all flex items-center justify-between"
                        >
                          <div>
                            <p className="text-xs text-white font-semibold truncate max-w-[200px]">{t.subject}</p>
                            <span className="text-[9px] text-gray-500 mt-1 block">Status: <span className={`capitalize ${
                              t.status === 'open' ? 'text-amber-400' : t.status === 'in_progress' ? 'text-blue-400' : 'text-emerald-400'
                            }`}>{t.status}</span></span>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 text-gold" />
                        </div>
                      ))
                    )}
                  </div>
                  <p className="text-[10px] text-gray-500 text-center mt-4 border-t border-dark-border pt-3">
                    Concierge answers within 24 hours.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChatWidget;
