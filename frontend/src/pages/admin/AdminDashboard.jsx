import React, { useState, useEffect, useRef } from 'react';
import { Shield, Users, Landmark, FileText, Star, MessageSquare, BarChart, Check, X, ShieldAlert, Send } from 'lucide-react';
import axios from 'axios';
import { useSocket } from '../../context/SocketContext.jsx';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('analytics');

  // Stats / Analytics
  const [analytics, setAnalytics] = useState(null);

  // Lists
  const [users, setUsers] = useState([]);
  const [pendingProperties, setPendingProperties] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [tickets, setTickets] = useState([]);

  // Active Support Chat dialogue states
  const [activeTicket, setActiveTicket] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [replyText, setReplyText] = useState('');

  const [loading, setLoading] = useState(false);

  const socket = useSocket();
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchTabData();
  }, [activeTab]);

  const fetchTabData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'analytics') {
        const res = await axios.get('/api/admin/analytics');
        setAnalytics(res.data.analytics);
      } else if (activeTab === 'users') {
        const res = await axios.get('/api/admin/users');
        setUsers(res.data.data);
      } else if (activeTab === 'properties') {
        // Fetch properties. We can query showAll=true
        const res = await axios.get('/api/properties?showAll=true');
        // Filter to only display 'pending' listings for approval
        const pending = res.data.data.filter((p) => p.status === 'pending');
        setPendingProperties(pending);
      } else if (activeTab === 'reviews') {
        const res = await axios.get('/api/reviews');
        setReviews(res.data.data);
      } else if (activeTab === 'support') {
        const res = await axios.get('/api/support/admin');
        setTickets(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Support Ticket socket connection setup
  useEffect(() => {
    if (activeTicket) {
      const fetchTicket = async () => {
        try {
          const res = await axios.get(`/api/support/${activeTicket._id}`);
          setChatMessages(res.data.data.messages);
        } catch (e) {
          console.error(e);
        }
      };
      fetchTicket();

      if (socket) {
        socket.emit('join_ticket', activeTicket._id);
      }
    }
  }, [activeTicket, socket]);

  useEffect(() => {
    if (socket) {
      const handleReceive = (data) => {
        if (activeTicket && data.ticketId === activeTicket._id) {
          setChatMessages((prev) => [...prev, {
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

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeTicket) return;

    try {
      const msg = replyText;
      setReplyText('');

      // Post API
      await axios.post(`/api/support/${activeTicket._id}/reply`, {
        message: msg,
      });

      // Socket Emit
      if (socket) {
        socket.emit('send_message', {
          ticketId: activeTicket._id,
          message: msg,
          senderId: 'admin_session_placeholder', // backend extracts details, but socket routes this
          senderName: 'Concierge Agent',
          senderRole: 'admin',
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Users Handlers
  const handleToggleBlock = async (userId) => {
    try {
      const res = await axios.put(`/api/admin/users/${userId}/block`);
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, isBlocked: res.data.data.isBlocked } : u))
      );
    } catch (e) {
      alert(e.response?.data?.message || 'Error updating block status');
    }
  };

  const handleChangeRole = async (userId, role) => {
    try {
      await axios.put(`/api/admin/users/${userId}/role`, { role });
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role } : u))
      );
    } catch (e) {
      alert(e.response?.data?.message || 'Error updating user role');
    }
  };

  // Properties Handlers
  const handleApproveProperty = async (propId, status) => {
    try {
      await axios.put(`/api/admin/properties/${propId}/status`, { status });
      setPendingProperties((prev) => prev.filter((p) => p._id !== propId));
    } catch (e) {
      console.error(e);
    }
  };

  // Review Handlers
  const handleModerateReview = async (reviewId, status) => {
    try {
      await axios.put(`/api/reviews/moderate/${reviewId}`, { status });
      setReviews((prev) =>
        prev.map((r) => (r._id === reviewId ? { ...r, status } : r))
      );
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="bg-dark min-h-screen text-white font-sans pt-28 pb-20 px-6 md:px-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sidebar Nav */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="border border-dark-border p-6 rounded bg-dark-lighter">
            <span className="text-[10px] text-gray-500 font-bold tracking-widest uppercase block mb-1">GLOBAL CONTROLS</span>
            <h2 className="font-serif text-lg text-white">Admin Dashboard</h2>
          </div>

          <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
            {[
              { id: 'analytics', label: 'Global Analytics', icon: BarChart },
              { id: 'users', label: 'Manage Users', icon: Users },
              { id: 'properties', label: 'Listing Approvals', icon: Landmark },
              { id: 'reviews', label: 'Moderate Reviews', icon: Star },
              { id: 'support', label: 'Support Tickets', icon: MessageSquare },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => { setActiveTab(t.id); setActiveTicket(null); }}
                  className={`w-full text-left px-5 py-3.5 rounded text-xs tracking-wider font-semibold font-sans flex items-center gap-3 flex-shrink-0 ${
                    activeTab === t.id
                      ? 'bg-gold text-dark'
                      : 'bg-dark-lighter hover:bg-dark-border border border-dark-border text-gray-300'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Content Box */}
        <main className="lg:col-span-9 glass-panel border border-dark-border p-8 rounded">
          {loading && !activeTicket ? (
            <div className="text-center py-20 text-xs text-gray-500 tracking-wider">LOADING DATA...</div>
          ) : (
            <>
              {/* Tab 1: Analytics */}
              {activeTab === 'analytics' && analytics && (
                <div className="space-y-8">
                  <h3 className="font-serif text-2xl text-white pb-3 border-b border-dark-border">System Overview</h3>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    <div className="border border-dark-border p-5 rounded bg-dark-card text-center">
                      <span className="text-[10px] text-gray-500 font-bold block uppercase mb-1">TOTAL USERS</span>
                      <span className="text-3xl text-gold font-serif font-light">{analytics.users.total}</span>
                      <span className="text-[9px] text-gray-400 block mt-1">Owners: {analytics.users.owners} | Clients: {analytics.users.customers}</span>
                    </div>

                    <div className="border border-dark-border p-5 rounded bg-dark-card text-center">
                      <span className="text-[10px] text-gray-500 font-bold block uppercase mb-1">TOTAL RESIDENCES</span>
                      <span className="text-3xl text-gold font-serif font-light">{analytics.properties.total}</span>
                      <span className="text-[9px] text-gray-400 block mt-1">Approved: {analytics.properties.approved} | Pending: {analytics.properties.pending}</span>
                    </div>

                    <div className="border border-dark-border p-5 rounded bg-dark-card text-center">
                      <span className="text-[10px] text-gray-500 font-bold block uppercase mb-1">ENQUIRIES SUBMITTED</span>
                      <span className="text-3xl text-gold font-serif font-light">{analytics.enquiries}</span>
                      <span className="text-[9px] text-gray-400 block mt-1">Total property contact form submissions</span>
                    </div>

                    <div className="border border-dark-border p-5 rounded bg-dark-card text-center">
                      <span className="text-[10px] text-gray-500 font-bold block uppercase mb-1">VIEWING SCHEDULES</span>
                      <span className="text-3xl text-gold font-serif font-light">{analytics.visits}</span>
                      <span className="text-[9px] text-gray-400 block mt-1">Total private show appointments</span>
                    </div>

                    <div className="border border-dark-border p-5 rounded bg-dark-card text-center">
                      <span className="text-[10px] text-gray-500 font-bold block uppercase mb-1">TOTAL PROPERTY VIEWS</span>
                      <span className="text-3xl text-gold font-serif font-light">{analytics.views}</span>
                      <span className="text-[9px] text-gray-400 block mt-1">Sum of view tracking indices</span>
                    </div>

                    <div className="border border-dark-border p-5 rounded bg-dark-card text-center">
                      <span className="text-[10px] text-gray-500 font-bold block uppercase mb-1">TOTAL REVIEWS</span>
                      <span className="text-3xl text-gold font-serif font-light">{analytics.reviews}</span>
                      <span className="text-[9px] text-gray-400 block mt-1">Ratings submitted across system</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Manage Users */}
              {activeTab === 'users' && (
                <div className="space-y-6">
                  <h3 className="font-serif text-2xl text-white pb-3 border-b border-dark-border">System Users Directory</h3>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-sans">
                      <thead>
                        <tr className="border-b border-dark-border text-gray-500 font-bold tracking-wider">
                          <th className="py-3.5 pr-4">NAME & EMAIL</th>
                          <th className="py-3.5 px-4">ROLE</th>
                          <th className="py-3.5 px-4">STATUS</th>
                          <th className="py-3.5 pl-4 text-right">ACTION</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u._id} className="border-b border-dark-border/40 hover:bg-dark-card/40 transition-colors">
                            <td className="py-4 pr-4">
                              <p className="font-semibold text-white">{u.name}</p>
                              <span className="text-gray-500 text-[10px]">{u.email}</span>
                            </td>
                            <td className="py-4 px-4">
                              <select
                                value={u.role}
                                onChange={(e) => handleChangeRole(u._id, e.target.value)}
                                className="bg-dark border border-dark-border text-gray-300 p-1.5 rounded cursor-pointer capitalize"
                              >
                                <option value="customer">Customer</option>
                                <option value="owner">Owner</option>
                                <option value="admin">Admin</option>
                              </select>
                            </td>
                            <td className="py-4 px-4">
                              <span className={`px-2 py-0.5 rounded font-bold text-[9px] uppercase ${
                                u.isBlocked ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'
                              }`}>
                                {u.isBlocked ? 'Blocked' : 'Active'}
                              </span>
                            </td>
                            <td className="py-4 pl-4 text-right">
                              {u.role !== 'admin' && (
                                <button
                                  onClick={() => handleToggleBlock(u._id)}
                                  className={`px-3 py-1.5 rounded text-[10px] font-bold tracking-wider uppercase border ${
                                    u.isBlocked
                                      ? 'bg-emerald-950/20 border-emerald-900/50 text-emerald-400'
                                      : 'bg-red-950/20 border-red-900/50 text-red-400'
                                  }`}
                                >
                                  {u.isBlocked ? 'UNBLOCK' : 'SUSPEND'}
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab 3: Listing Approvals */}
              {activeTab === 'properties' && (
                <div className="space-y-6">
                  <h3 className="font-serif text-2xl text-white pb-3 border-b border-dark-border">Pending Residence Listings</h3>

                  {pendingProperties.length === 0 ? (
                    <div className="text-center py-20 text-xs text-gray-500">There are no property listings currently pending moderation.</div>
                  ) : (
                    <div className="space-y-4">
                      {pendingProperties.map((prop) => (
                        <div key={prop._id} className="border border-dark-border rounded bg-dark-card p-5 space-y-4">
                          <div>
                            <span className="text-[10px] text-gold tracking-widest font-bold block uppercase">{prop.type}</span>
                            <h4 className="font-bold text-white text-sm mt-1">{prop.title}</h4>
                            <p className="text-gray-400 text-xs">{prop.location}</p>
                            <span className="text-gold font-serif text-sm font-light mt-1 block">${prop.price.toLocaleString()}</span>
                          </div>

                          <div className="flex gap-2 justify-end pt-3 border-t border-dark-border/40">
                            <button
                              onClick={() => handleApproveProperty(prop._id, 'approved')}
                              className="px-4 py-2 bg-emerald-950/20 text-emerald-400 border border-emerald-900/40 text-[10px] font-bold rounded flex items-center gap-1"
                            >
                              <Check className="h-3.5 w-3.5" /> APPROVE
                            </button>
                            <button
                              onClick={() => handleApproveProperty(prop._id, 'rejected')}
                              className="px-4 py-2 bg-red-950/20 text-red-400 border border-red-900/40 text-[10px] font-bold rounded flex items-center gap-1"
                            >
                              <X className="h-3.5 w-3.5" /> REJECT
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 4: Moderate Reviews */}
              {activeTab === 'reviews' && (
                <div className="space-y-6">
                  <h3 className="font-serif text-2xl text-white pb-3 border-b border-dark-border">System Reviews Moderation</h3>

                  {reviews.length === 0 ? (
                    <div className="text-center py-20 text-xs text-gray-500">No reviews have been logged in the system.</div>
                  ) : (
                    <div className="space-y-4">
                      {reviews.map((rev) => (
                        <div key={rev._id} className="border border-dark-border rounded bg-dark-card p-5 space-y-3">
                          <div className="flex justify-between items-baseline border-b border-dark-border/40 pb-2">
                            <div>
                              <span className="text-[9px] text-gray-500 block">AUTHOR</span>
                              <span className="text-xs font-bold text-white uppercase">{rev.user?.name}</span>
                            </div>
                            <span className="text-[10px] text-gold font-sans font-bold">{rev.property?.title}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[9px] text-gray-500 font-bold block uppercase">RATING:</span>
                            <div className="flex text-gold">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} className={`h-3 w-3 ${s <= rev.rating ? 'fill-current' : 'text-gray-700'}`} />
                              ))}
                            </div>
                          </div>

                          <p className="text-xs text-gray-400 font-sans leading-relaxed italic">" {rev.comment} "</p>

                          <div className="flex gap-2 justify-between items-center pt-2.5 border-t border-dark-border/40">
                            <span className={`text-[10px] font-bold uppercase ${
                              rev.status === 'approved' ? 'text-emerald-400' : rev.status === 'pending' ? 'text-amber-400' : 'text-red-400'
                            }`}>
                              STATUS: {rev.status}
                            </span>
                            {rev.status === 'pending' && (
                              <div className="flex gap-1.5">
                                <button
                                  onClick={() => handleModerateReview(rev._id, 'approved')}
                                  className="p-1 px-2.5 bg-emerald-950/20 text-emerald-400 border border-emerald-900/40 text-[10px] font-bold rounded flex items-center gap-1"
                                >
                                  APPROVE
                                </button>
                                <button
                                  onClick={() => handleModerateReview(rev._id, 'rejected')}
                                  className="p-1 px-2.5 bg-red-950/20 text-red-400 border border-red-900/40 text-[10px] font-bold rounded flex items-center gap-1"
                                >
                                  REJECT
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 5: Support Tickets */}
              {activeTab === 'support' && (
                <div className="space-y-6">
                  {activeTicket ? (
                    /* Ticket Chat Dialogue view */
                    <div className="space-y-4">
                      <div className="flex justify-between items-center border-b border-dark-border pb-3">
                        <div>
                          <h4 className="text-sm font-bold text-white">Ticket details: {activeTicket.subject}</h4>
                          <span className="text-[10px] text-gray-500">Client: {activeTicket.customer?.name} &bull; {activeTicket.customer?.email}</span>
                        </div>
                        <button
                          onClick={() => setActiveTicket(null)}
                          className="px-3.5 py-1.5 border border-dark-border hover:border-gold hover:text-gold text-xs font-bold rounded"
                        >
                          BACK
                        </button>
                      </div>

                      {/* Chat log */}
                      <div className="h-96 border border-dark-border rounded bg-dark/40 p-4 overflow-y-auto space-y-3">
                        {chatMessages.map((m, idx) => {
                          const isAdmin = m.sender.role === 'admin';
                          return (
                            <div key={idx} className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}>
                              <div className={`p-3 max-w-[80%] rounded text-xs leading-relaxed ${
                                isAdmin ? 'bg-gold text-dark font-medium rounded-br-none' : 'bg-dark-lighter border border-dark-border text-gray-200 rounded-bl-none'
                              }`}>
                                <p>{m.message}</p>
                              </div>
                              <span className="text-[9px] text-gray-500 mt-1">
                                {isAdmin ? 'You (Concierge)' : m.sender.name} &bull; {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          );
                        })}
                        <div ref={chatEndRef} />
                      </div>

                      {/* Reply form */}
                      <form onSubmit={handleSendReply} className="flex gap-2">
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Type response back to client..."
                          className="flex-grow bg-dark border border-dark-border rounded px-4 py-3 text-xs text-white focus:outline-none focus:border-gold"
                        />
                        <button
                          type="submit"
                          className="bg-gold text-dark hover:bg-gold-light p-3 px-5 rounded flex items-center justify-center gap-1.5"
                        >
                          <Send className="h-4 w-4" /> SEND
                        </button>
                      </form>
                    </div>
                  ) : (
                    /* Ticket list */
                    <div className="space-y-4">
                      <h3 className="font-serif text-2xl text-white pb-3 border-b border-dark-border">Inbound Support Tickets</h3>

                      {tickets.length === 0 ? (
                        <div className="text-center py-20 text-xs text-gray-500">No open tickets logged.</div>
                      ) : (
                        <div className="space-y-3">
                          {tickets.map((t) => (
                            <div
                              key={t._id}
                              onClick={() => setActiveTicket(t)}
                              className="p-4 bg-dark-card hover:bg-dark-border border border-dark-border hover:border-gold/20 rounded cursor-pointer transition-all flex items-center justify-between"
                            >
                              <div>
                                <p className="text-xs text-white font-semibold">{t.subject}</p>
                                <span className="text-[10px] text-gray-500 block mt-1">
                                  Client: {t.customer?.name} &bull; Status: <span className={`capitalize ${
                                    t.status === 'open' ? 'text-amber-400' : 'text-emerald-400'
                                  }`}>{t.status}</span>
                                </span>
                              </div>
                              <span className="text-[10px] text-gold font-bold flex items-center gap-1 font-sans">
                                OPEN CHAT <MessageSquare className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </main>

      </div>
    </div>
  );
};

export default AdminDashboard;
