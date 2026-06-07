import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Activity, 
  Users, 
  Building, 
  Clock, 
  RotateCcw, 
  Smartphone,
  CheckCircle2,
  AlertOctagon,
  Sparkles,
  RefreshCw,
  Cpu
} from 'lucide-react';

import { 
  Donor, 
  BloodRequest, 
  RequestDonor, 
  Wave, 
  MessageLog, 
  Followup, 
  Hospital, 
  AIQueueEvent 
} from './types';

// Import our modular subcomponents
import DashboardOverview from './components/DashboardOverview';
import ActiveRequests from './components/ActiveRequests';
import RequestDetails from './components/RequestDetails';
import DonorsList from './components/DonorsList';
import HospitalsList from './components/HospitalsList';
import SimulatorPortal from './components/SimulatorPortal';
import FollowupQueue from './components/FollowupQueue';

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Drill-down selected Blood Request state
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);

  // Database States
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [donors, setDonors] = useState<Donor[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [requestDonors, setRequestDonors] = useState<RequestDonor[]>([]);
  const [waves, setWaves] = useState<Wave[]>([]);
  const [messages, setMessages] = useState<MessageLog[]>([]);
  const [followups, setFollowups] = useState<Followup[]>([]);
  const [aiQueueEvents, setAiQueueEvents] = useState<AIQueueEvent[]>([]);

  // Simulator Screen Overlay Toggle State
  const [simPortalOpen, setSimPortalOpen] = useState(false);
  const [simTargetRequestId, setSimTargetRequestId] = useState<string>('');
  const [simTargetDonorId, setSimTargetDonorId] = useState<string>('');

  // Page reload spinners
  const [globalLoading, setGlobalLoading] = useState(true);
  const [alertMessage, setAlertMessage] = useState<{ type: 'success' | 'info'; text: string } | null>(null);

  // Sync state with server
  const fetchServerState = async () => {
    try {
      const res = await fetch('/api/state');
      const data = await res.json();
      setHospitals(data.hospitals || []);
      setDonors(data.donors || []);
      setRequests(data.requests || []);
      setRequestDonors(data.requestDonors || []);
      setWaves(data.waves || []);
      setMessages(data.messages || []);
      setFollowups(data.followups || []);
      setAiQueueEvents(data.aiQueueEvents || []);
    } catch (e) {
      console.error("Error refreshing dashboard state:", e);
    } finally {
      setGlobalLoading(false);
    }
  };

  useEffect(() => {
    fetchServerState();
    // Refresh state periodically
    const tracker = setInterval(fetchServerState, 3500);
    return () => clearInterval(tracker);
  }, []);

  const triggerAlert = (type: 'success' | 'info', text: string) => {
    setAlertMessage({ type, text });
    setTimeout(() => setAlertMessage(null), 4000);
  };

  // Reset simulation DB to default seeds
  const handleResetState = async () => {
    if (!window.confirm("Are you sure you want to reset all simulated waves and logs back to defaults?")) return;
    setGlobalLoading(true);
    try {
      const res = await fetch('/api/state/reset', { method: 'POST' });
      await res.json();
      setSelectedRequestId(null);
      await fetchServerState();
      triggerAlert('info', 'Platform reset back to initial clinical seeds.');
    } catch (err) {
      console.error(err);
    } finally {
      setGlobalLoading(false);
    }
  };

  // Submit new text intake via simulated webhook SMS/WhatsApp
  const handleIntakeSubmit = async (text: string) => {
    try {
      const res = await fetch('/api/request/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      const data = await res.json();
      if (data.success) {
        await fetchServerState();
        triggerAlert('success', `Intake complete! Need ${data.request.units} units of ${data.request.bloodGroup} at ${data.request.hospital}. Wave 1 of ${data.waveSize} targets dispatched.`);
        setSelectedRequestId(data.request.id);
        setActiveTab('requests');
      }
    } catch (e) {
      console.error("Failed to parse request text:", e);
    }
  };

  // Create Donor manual insert
  const handleAddDonor = async (donorData: Partial<Donor>) => {
    try {
      const res = await fetch('/api/donors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(donorData)
      });
      const data = await res.json();
      if (data.success) {
        await fetchServerState();
        triggerAlert('success', `Donor ${donorData.name} registered and scored.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Launch manually subsequent Waves (e.g. Wave 2)
  const handleLaunchNextWave = async (rId: string) => {
    try {
      const res = await fetch(`/api/request/${rId}/launch-wave`, { method: 'POST' });
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }
      await fetchServerState();
      triggerAlert('success', `Outreach Rollover: Wave #${data.waveNum} launched to ${data.count} fresh O+ candidates.`);
    } catch (err: any) {
      throw err;
    }
  };

  // Click simulation values within Portal Frame (Accept/Decline actions)
  const handleSimulateInteraction = async (rId: string, dId: string, action: 'accept' | 'decline') => {
    try {
      const res = await fetch('/api/donor-interaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId: rId, donorId: dId, action })
      });
      await res.json();
      await fetchServerState();
    } catch (err) {
      console.error(err);
    }
  };

  // Trigger 1-Hr post-acceptance check SMS
  const handleTriggerFollowup = async (fId: string) => {
    try {
      const res = await fetch(`/api/followup/${fId}/trigger`, { method: 'POST' });
      await res.json();
      await fetchServerState();
      triggerAlert('info', 'Simulated 1-Hour Follow-up text pushed to donor.');
    } catch (err) {
      console.error(err);
    }
  };

  // Simulate Donor reply from scheduled post-acceptance questions
  const handleRespondFollowup = async (fId: string, value: 'yes' | 'unable') => {
    try {
      const res = await fetch(`/api/followup/${fId}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ responseValue: value })
      });
      await res.json();
      await fetchServerState();
      triggerAlert('success', value === 'yes' ? 'Physical donation success logged for donor database.' : 'Unable callback recorded.');
    } catch (err) {
      console.error(err);
    }
  };

  // Open the smartphone interactive simulator
  const handleOpenSimPortal = (rId: string, dId: string) => {
    setSimTargetRequestId(rId);
    setSimTargetDonorId(dId);
    setSimPortalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-800 antialiased flex flex-col justify-between" id="applet-root">
      
      {/* 1. Header Navigation Bar */}
      <header className="bg-white border-b border-rose-100/60 sticky top-0 z-40" id="header-platform">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-md shadow-red-600/20">
              <Heart className="w-5.5 h-5.5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-slate-900 tracking-tight text-sm">ALKHIDMAT CO-OP</span>
                <span className="bg-red-50 text-red-600 font-black px-1.5 py-0.5 rounded text-[8px] uppercase tracking-wider">Agent v1.0</span>
              </div>
              <h1 className="text-xs text-slate-500 font-medium">WhatsApp Blood Routing Matching Platform</h1>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            {/* Dynamic Simulated Global Date */}
            <div className="hidden md:flex items-center gap-1.5 bg-slate-100/50 border border-slate-205 px-3.5 py-1.5 rounded-xl font-mono text-slate-600 shadow-inner">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Simulated: Jun 7, 2026 - 10:26 AM</span>
            </div>

            {/* Quick reset database button */}
            <button
              onClick={handleResetState}
              className="text-slate-650 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 px-3.5 py-1.5 rounded-xl transition-all shadow-soft flex items-center gap-1.5"
              title="Reset Simulated Outbox Logs"
              id="btn-platform-reset"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset State</span>
            </button>
          </div>

        </div>
      </header>

      {/* 2. Toast alerts popup notification widget */}
      {alertMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white border border-slate-800 text-xs px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 animate-fade-in max-w-sm">
          <Activity className="w-5 h-5 text-rose-500 fill-rose-500 animate-pulse flex-shrink-0" />
          <p className="leading-relaxed">{alertMessage.text}</p>
        </div>
      )}

      {/* 3. Central Application layout Body */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* LEFT: Sidebar Navigation Rail */}
          <div className="lg:col-span-1 space-y-4" id="navigation-rail">
            <div className="bg-white p-2 rounded-2xl border border-rose-100 shadow-soft space-y-1">
              {[
                { id: 'dashboard', label: 'Dashboard', icon: Activity },
                { id: 'requests', label: 'Blood Requests', icon: Heart, badge: requests.filter(r => r.status === 'In Progress').length },
                { id: 'donors', label: 'Active Donors', icon: Users, badge: donors.length },
                { id: 'hospitals', label: 'Hospital Master', icon: Building },
                { id: 'followups', label: 'Follow-ups', icon: Clock, badge: followups.filter(f => f.status === 'scheduled' || f.status === 'sent').length }
              ].map(item => {
                const isSelected = activeTab === item.id;
                const IconComponent = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      if (item.id === 'requests') {
                        setSelectedRequestId(null); // Return to standard lists
                      }
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all font-bold text-xs ${
                      isSelected 
                        ? 'bg-rose-500 text-white shadow-md shadow-rose-500/10' 
                        : 'text-slate-650 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <IconComponent className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>

                    {item.badge !== undefined && item.badge > 0 && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono font-black ${
                        isSelected ? 'bg-white text-rose-600' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Simulated Live Telemetry Feed */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-soft text-xs space-y-3 hidden lg:block">
              <span className="text-[10.5px] font-bold text-gray-400 uppercase tracking-widest block">System Diagnostics</span>
              <div className="space-y-2 font-mono text-[10.5px] text-gray-500">
                <div className="flex items-center justify-between">
                  <span>Gemini API Node:</span>
                  <span className={process.env.GEMINI_API_KEY ? "text-emerald-700 font-bold" : "text-amber-600"}>
                    {process.env.GEMINI_API_KEY ? "ACTIVE" : "LOCAL CACHE"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>SQLite Simulator:</span>
                  <span className="text-emerald-700 font-bold">ONLINE</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Followup Cron:</span>
                  <span className="text-emerald-700 font-bold">ACTIVE</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT/CENTER: Core Dashboard Render Section */}
          <div className="lg:col-span-4 space-y-6" id="viewspace-viewport">
            {globalLoading ? (
              <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border">
                <RefreshCw className="w-8 h-8 text-rose-500 animate-spin" />
                <p className="text-xs text-gray-500 mt-3 font-semibold">Synchronizing with system database pipeline...</p>
              </div>
            ) : (
              <>
                {activeTab === 'dashboard' && (
                  <DashboardOverview 
                    requests={requests} 
                    donors={donors} 
                    onSelectTab={(tab) => {
                      setActiveTab(tab);
                      setSelectedRequestId(null);
                    }} 
                  />
                )}

                {activeTab === 'requests' && (
                  <>
                    {selectedRequestId ? (
                      <RequestDetails 
                        requestId={selectedRequestId}
                        requests={requests}
                        donors={donors}
                        requestDonors={requestDonors}
                        waves={waves}
                        messages={messages}
                        aiQueueEvents={aiQueueEvents}
                        onBack={() => setSelectedRequestId(null)}
                        onLaunchNextWave={handleLaunchNextWave}
                        onSimulateInteraction={handleSimulateInteraction}
                        onOpenPortal={handleOpenSimPortal}
                      />
                    ) : (
                      <ActiveRequests 
                        requests={requests}
                        onSelectRequest={(rId) => setSelectedRequestId(rId)}
                        onIntakeSubmit={handleIntakeSubmit}
                        aiQueueEvents={aiQueueEvents}
                      />
                    )}
                  </>
                )}

                {activeTab === 'donors' && (
                  <DonorsList 
                    donors={donors} 
                    onAddDonor={handleAddDonor} 
                  />
                )}

                {activeTab === 'hospitals' && (
                  <HospitalsList 
                    hospitals={hospitals} 
                  />
                )}

                {activeTab === 'followups' && (
                  <FollowupQueue 
                    followups={followups}
                    donors={donors}
                    requests={requests}
                    onTriggerFollowup={handleTriggerFollowup}
                    onRespondFollowup={handleRespondFollowup}
                  />
                )}
              </>
            )}
          </div>

        </div>
      </main>

      {/* 4. Overlay Mobile Simulator Portal Frame */}
      {simPortalOpen && (
        <SimulatorPortal 
          requestId={simTargetRequestId}
          donorId={simTargetDonorId}
          requests={requests}
          donors={donors}
          onInteract={handleSimulateInteraction}
          onClose={() => setSimPortalOpen(false)}
        />
      )}

      {/* 5. humble footer credits info label */}
      <footer className="bg-white border-t py-6 border-slate-100 text-center text-[10.5px] text-slate-400 font-medium">
        Alkhidmat Smart Donor Matching Registry System • Created for Pakistan Emergency Blood Outreach Node
      </footer>

    </div>
  );
}
