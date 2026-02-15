
import React, { useState, useMemo, useEffect } from 'react';
import { WARDS, MOCK_TANKERS, MOCK_SCHEDULE } from './constants.tsx';
import { Ward, Tanker, TankerStatus, Feedback, PlanningEntry } from './types.ts';
import MapView from './components/MapView.tsx';
import Assistant from './components/Assistant.tsx';
import { analyzeFeedback } from './services/geminiService.ts';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'tracking' | 'planning'>('tracking');
  
  const sortedWards = useMemo(() => {
    return [...WARDS].sort((a, b) => parseInt(a.id) - parseInt(b.id));
  }, []);

  const [selectedWard, setSelectedWard] = useState<Ward>(sortedWards[0]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [feedbackSummary, setFeedbackSummary] = useState<any>(null);
  
  const [planningEntries, setPlanningEntries] = useState<PlanningEntry[]>([]);
  const [planWardId, setPlanWardId] = useState(sortedWards[0].id);
  const [planTankerId, setPlanTankerId] = useState(MOCK_TANKERS[0].id);
  const [planTime, setPlanTime] = useState('');
  const [planNotes, setPlanNotes] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  const [phoneNumber, setPhoneNumber] = useState('');
  const [smsSubscribed, setSmsSubscribed] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const activeTanker = useMemo(() => {
    return MOCK_TANKERS.find(t => t.currentWardId === selectedWard.id);
  }, [selectedWard]);

  const wardSchedule = useMemo(() => {
    return MOCK_SCHEDULE.filter(s => s.wardId === selectedWard.id);
  }, [selectedWard]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    const feedback: Feedback = {
      id: Date.now().toString(),
      userName: 'Raipur Citizen',
      wardId: selectedWard.id,
      rating: newRating,
      comment: newComment,
      timestamp: new Date().toLocaleTimeString()
    };
    
    setFeedbacks(prev => [feedback, ...prev]);
    setNewComment('');
  };

  const handleSmsSubscription = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length < 10) return;
    setSmsSubscribed(true);
    triggerToast('SMS Alert Subscribed!');
  };

  const handleAddPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planTime) return;
    
    const newEntry: PlanningEntry = {
      id: Date.now().toString(),
      wardId: planWardId,
      tankerId: planTankerId,
      date: new Date().toLocaleDateString(),
      timeSlot: planTime,
      notes: planNotes,
      managerName: 'Admin',
      status: 'Draft'
    };
    
    setPlanningEntries([newEntry, ...planningEntries]);
    setPlanTime('');
    setPlanNotes('');
  };

  const handleBroadcast = async () => {
    if (planningEntries.length === 0) return;
    setIsBroadcasting(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setPlanningEntries(planningEntries.map(p => ({ ...p, status: 'Sent' })));
    setIsBroadcasting(false);
    triggerToast('Broadcast sent successfully!');
  };

  return (
    <div className="min-h-screen pb-12 relative bg-[#f8fafc] overflow-x-hidden">
      {showToast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] bg-blue-600 text-white px-6 py-3 rounded-full shadow-2xl animate-bounce flex items-center gap-2 border border-white/20">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span className="font-bold text-sm tracking-tight">{toastMessage}</span>
        </div>
      )}

      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-slate-200/60">
        <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2.5 rounded-2xl shadow-xl shadow-blue-200/50">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.628.285a2 2 0 01-1.963 0l-.628-.285a6 6 0 00-3.86-.517l-2.387.477a2 2 0 00-1.022.547V18a2 2 0 002 2h11a2 2 0 002-2v-2.572z" />
              </svg>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600 tracking-tight leading-none">Raipur Jal Aapurti</h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Municipal Water Tracker</p>
            </div>
          </div>
          
          <div className="flex bg-slate-200/50 p-1 rounded-2xl">
            <button 
              onClick={() => setActiveTab('tracking')}
              className={`px-5 py-2 rounded-xl text-xs font-black transition-all duration-300 ${activeTab === 'tracking' ? 'bg-white shadow-xl shadow-slate-200/50 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Tracking
            </button>
            <button 
              onClick={() => setActiveTab('planning')}
              className={`px-5 py-2 rounded-xl text-xs font-black transition-all duration-300 ${activeTab === 'planning' ? 'bg-white shadow-xl shadow-slate-200/50 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Planning
            </button>
          </div>
        </div>
      </header>

      <div className="transition-all duration-500 transform">
      {activeTab === 'tracking' ? (
        <main className="max-w-6xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="lg:col-span-8 space-y-8">
            <section className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 mb-8">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                     <span className="bg-indigo-600 text-white text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider">Zone {selectedWard.zone}</span>
                     <select 
                        value={selectedWard.id}
                        onChange={(e) => setSelectedWard(sortedWards.find(w => w.id === e.target.value) || sortedWards[0])}
                        className="bg-slate-100/80 border-none rounded-xl px-4 py-1.5 text-xs font-black focus:ring-2 focus:ring-blue-500 cursor-pointer text-slate-700"
                    >
                        {sortedWards.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                    </select>
                  </div>
                  <h2 className="text-3xl font-black text-slate-800 tracking-tight">{selectedWard.name}</h2>
                  {selectedWard.areas && (
                    <p className="mt-3 text-slate-500 text-sm font-medium leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <span className="font-black text-slate-400 uppercase text-[10px] block mb-1">Key Areas</span>
                      {selectedWard.areas}
                    </p>
                  )}
                </div>
                <div className="shrink-0">
                  <span className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${activeTanker ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-slate-100 text-slate-400'}`}>
                    {activeTanker && <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />}
                    {activeTanker ? 'Live Delivery' : 'Standby'}
                  </span>
                </div>
              </div>

              <MapView tanker={activeTanker} ward={selectedWard} />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
                {[
                  { label: 'Arrival ETA', value: activeTanker?.eta || '---', color: 'text-blue-600' },
                  { label: 'Vehicle No', value: activeTanker?.vehicleNo.split('-').pop() || '---', color: 'text-slate-700' },
                  { label: 'Ward ID', value: selectedWard.id, color: 'text-slate-700' },
                  { label: 'Ward Pop.', value: selectedWard.population, color: 'text-slate-700' }
                ].map((stat, i) => (
                  <div key={i} className="bg-slate-50/50 p-5 rounded-3xl border border-slate-100 flex flex-col justify-center">
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1.5">{stat.label}</p>
                    <p className={`text-xl font-black ${stat.color} tracking-tight`}>{stat.value}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-gradient-to-br from-blue-600 via-indigo-700 to-indigo-900 p-8 rounded-[2.5rem] shadow-2xl text-white relative overflow-hidden group">
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-[80px] group-hover:bg-white/20 transition-all duration-700" />
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-black tracking-tight">Priority SMS Alerts</h3>
                  </div>
                  <p className="text-blue-100 font-medium leading-relaxed max-w-md">Get an immediate alert on your phone the moment the tanker arrives at <strong>{selectedWard.name}</strong>.</p>
                </div>
                <div className="w-full md:w-auto">
                  {!smsSubscribed ? (
                    <form onSubmit={handleSmsSubscription} className="flex flex-col sm:flex-row gap-3">
                      <input 
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="10-digit mobile"
                        className="w-full sm:w-64 bg-white/10 border border-white/20 rounded-2xl px-5 py-4 text-sm font-bold placeholder-white/40 text-white focus:ring-4 focus:ring-white/10 outline-none transition-all"
                        required
                      />
                      <button type="submit" className="bg-white text-blue-800 px-8 py-4 rounded-2xl text-xs font-black uppercase hover:scale-105 transition-transform active:scale-95 shadow-xl">Notify Me</button>
                    </form>
                  ) : (
                    <div className="bg-white/20 backdrop-blur-xl px-8 py-5 rounded-[2rem] border border-white/30 flex items-center gap-4 animate-in zoom-in duration-300">
                      <div className="w-3 h-3 bg-emerald-400 rounded-full animate-ping" />
                      <div>
                        <p className="text-[10px] font-black uppercase text-blue-200 mb-0.5">Subscription Active</p>
                        <p className="text-sm font-black">+91 {phoneNumber}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>

          <div className="lg:col-span-4 space-y-8">
            <Assistant context={JSON.stringify({ city: "Raipur", selectedWard, activeTanker, wardSchedule })} />
            
            <section className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <h3 className="font-black text-slate-800 text-lg mb-6 flex items-center gap-2">
                <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                Public Reviews
              </h3>
              <form onSubmit={handleSubmitFeedback} className="space-y-4 mb-8">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share your experience..."
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-5 text-sm min-h-[120px] focus:ring-4 focus:ring-blue-500/5 outline-none font-medium placeholder-slate-400 transition-all"
                />
                <button type="submit" className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all hover:-translate-y-0.5 active:translate-y-0">Submit Feedback</button>
              </form>
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 scrollbar-hide">
                {feedbacks.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4 opacity-40">
                      <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                      </svg>
                    </div>
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No reviews yet</p>
                  </div>
                ) : feedbacks.map(f => (
                  <div key={f.id} className="p-5 bg-slate-50/50 rounded-2xl text-xs border border-slate-100 hover:border-blue-200 hover:bg-white transition-all group">
                    <div className="flex justify-between items-center mb-3">
                      <p className="font-black text-slate-800 uppercase tracking-tighter">{f.userName}</p>
                      <p className="text-[10px] text-slate-400 font-bold">{f.timestamp}</p>
                    </div>
                    <p className="text-slate-600 leading-relaxed font-medium">"{f.comment}"</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      ) : (
        <main className="max-w-6xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="lg:col-span-5">
              <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 sticky top-28">
                <div className="mb-8">
                  <h2 className="text-2xl font-black text-slate-800 tracking-tight">New Dispatch Task</h2>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Administrator Control Panel</p>
                </div>
                <form onSubmit={handleAddPlan} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Select Ward</label>
                    <select value={planWardId} onChange={(e) => setPlanWardId(e.target.value)} className="w-full bg-slate-100 border-none rounded-2xl px-5 py-4 text-sm font-bold">
                      {sortedWards.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Assign Vehicle</label>
                    <select value={planTankerId} onChange={(e) => setPlanTankerId(e.target.value)} className="w-full bg-slate-100 border-none rounded-2xl px-5 py-4 text-sm font-bold">
                      {MOCK_TANKERS.map(t => <option key={t.id} value={t.id}>{t.vehicleNo} ({t.driverName})</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Scheduled Time</label>
                    <input type="time" value={planTime} onChange={(e) => setPlanTime(e.target.value)} className="w-full bg-slate-100 border-none rounded-2xl px-5 py-4 text-sm font-bold" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Special Instructions</label>
                    <textarea value={planNotes} onChange={(e) => setPlanNotes(e.target.value)} placeholder="e.g. Near Community Center..." className="w-full bg-slate-100 border-none rounded-2xl px-5 py-4 text-sm font-bold min-h-[100px]" />
                  </div>
                  <button type="submit" className="w-full bg-blue-600 text-white font-black py-5 rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all active:scale-95">Queue Dispatch</button>
                </form>
              </section>
           </div>
           <div className="lg:col-span-7">
              <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8 min-h-[600px] flex flex-col">
                <div className="flex justify-between items-center mb-8 bg-slate-50 -m-8 p-8 rounded-t-[2.5rem] border-b border-slate-100">
                  <div>
                    <h3 className="font-black text-slate-800 text-xl tracking-tight">Active Queue</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{planningEntries.length} Items Pending</p>
                  </div>
                  <button 
                    onClick={handleBroadcast} 
                    disabled={planningEntries.length === 0 || isBroadcasting} 
                    className="bg-indigo-600 text-white px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-xl shadow-indigo-100 flex items-center gap-2"
                  >
                    {isBroadcasting && <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                    {isBroadcasting ? 'Processing...' : 'Broadcast to All'}
                  </button>
                </div>
                
                <div className="space-y-4 flex-1 mt-8">
                  {planningEntries.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center py-20 text-center opacity-40">
                      <svg className="w-20 h-20 text-slate-200 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      <p className="text-sm font-black text-slate-400 uppercase tracking-widest">No dispatch tasks in queue</p>
                    </div>
                  ) : planningEntries.map(entry => (
                    <div key={entry.id} className="p-6 bg-slate-50 border border-slate-100 rounded-[2rem] flex justify-between items-center group hover:bg-white hover:border-blue-200 transition-all duration-300">
                      <div className="flex gap-5 items-center">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center font-black text-blue-600 shadow-sm border border-slate-100">
                          {entry.wardId}
                        </div>
                        <div>
                          <p className="font-black text-slate-800">{WARDS.find(w => w.id === entry.wardId)?.name}</p>
                          <div className="flex gap-4 mt-1">
                            <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                              {entry.timeSlot}
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" /></svg>
                              {MOCK_TANKERS.find(t => t.id === entry.tankerId)?.vehicleNo}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span className={`text-[9px] font-black uppercase px-3 py-1.5 rounded-xl tracking-widest border transition-all ${entry.status === 'Sent' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>
                        {entry.status}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
           </div>
        </main>
      )}
      </div>

      <footer className="max-w-6xl mx-auto px-4 mt-20 text-center border-t border-slate-200/40 pt-12 pb-16">
        <div className="flex justify-center items-center gap-4 mb-4 opacity-30 grayscale">
          <div className="w-10 h-10 bg-slate-400 rounded-full" />
          <div className="h-4 w-32 bg-slate-400 rounded-full" />
        </div>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em]">Official Raipur Municipal Portal</p>
        <p className="text-slate-300 text-[10px] mt-2 font-medium italic">Empowering citizens through real-time resource transparency.</p>
      </footer>
    </div>
  );
};

export default App;
