import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Brain, 
  ChevronRight, 
  TrendingUp, 
  MessageSquare, 
  Info, 
  Play, 
  HelpCircle, 
  CheckCircle2, 
  X, 
  Sparkles,
  RefreshCw,
  Send,
  ExternalLink
} from 'lucide-react';
import { 
  BloodRequest, 
  Donor, 
  RequestDonor, 
  Wave, 
  MessageLog, 
  AIQueueEvent 
} from '../types';
import { Badge } from '../../components/ui/badge';

interface RequestDetailsProps {
  requestId: string;
  requests: BloodRequest[];
  donors: Donor[];
  requestDonors: RequestDonor[];
  waves: Wave[];
  messages: MessageLog[];
  aiQueueEvents: AIQueueEvent[];
  onBack: () => void;
  onLaunchNextWave: (rId: string) => Promise<void>;
  onSimulateInteraction: (requestId: string, donorId: string, action: 'accept' | 'decline') => Promise<void>;
  onOpenPortal: (requestId: string, donorId: string) => void;
}

export default function RequestDetails({
  requestId,
  requests,
  donors,
  requestDonors,
  waves,
  messages,
  aiQueueEvents,
  onBack,
  onLaunchNextWave,
  onSimulateInteraction,
  onOpenPortal
}: RequestDetailsProps) {
  const reqObj = requests.find(r => r.id === requestId);
  if (!reqObj) {
    return (
      <div className="bg-white p-8 rounded-2xl border text-center">
        <p className="text-gray-500 text-sm">Target blood request not found.</p>
        <button onClick={onBack} className="text-rose-600 font-bold mt-2">Go back</button>
      </div>
    );
  }

  // Filter state scoped to this request
  const reqDonors = requestDonors.filter(rd => rd.requestId === requestId);
  const reqWaves = waves.filter(w => w.requestId === requestId);
  const reqLogs = messages.filter(m => m.requestId === requestId);
  const reqAIQueue = aiQueueEvents.filter(q => q.requestId === requestId);

  // Stats computed
  const acceptedDonorsCount = reqDonors.filter(rd => rd.status === 'accepted').length;
  const remainingNeeded = Math.max(0, reqObj.units - acceptedDonorsCount);

  const [activeSubTab, setActiveSubTab] = useState<'scoring' | 'waves' | 'timeline'>('scoring');
  const [waveActionLoading, setWaveActionLoading] = useState(false);

  const handleWaveLaunch = async () => {
    setWaveActionLoading(true);
    try {
      await onLaunchNextWave(requestId);
    } catch (e) {
      alert("No additional O+ donors found!");
    } finally {
      setWaveActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in" id={`details-request-${requestId}`}>
      {/* Top action header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-soft">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Requests List</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">Auto matching engine status:</span>
          <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-[10px] font-bold border border-emerald-100 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-ping" />
            Live listening
          </span>
        </div>
      </div>

      {/* Main Request ID Card banner */}
      <div className="bg-white p-6 rounded-2xl border border-rose-100 shadow-soft relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50/75 rounded-bl-full -mr-4 -mt-4 opacity-50" />
        
        <div className="flex flex-wrap md:flex-nowrap justify-between gap-6 relative">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-700 font-mono text-xl font-bold border border-red-200 shadow-inner">
              {reqObj.bloodGroup}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-gray-900">Request {reqObj.hospital}</h2>
                <Badge variant="outline" className="font-mono text-[9px] px-1.5 text-gray-500">#{reqObj.id}</Badge>
              </div>

              <p className="text-xs text-gray-500">
                Created: <strong>{new Date(reqObj.createdAt).toLocaleString()}</strong>
              </p>

              {reqObj.rawText && (
                <div className="mt-2 text-xs text-rose-700 italic bg-rose-50/50 border border-rose-100/40 px-3 py-1.5 rounded-xl font-sans">
                  " {reqObj.rawText} "
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-row md:flex-col items-start md:items-end justify-between md:justify-center gap-4 border-t md:border-t-0 pt-4 md:pt-0 border-gray-100 w-full md:w-auto">
            <div className="text-left md:text-right">
              <span className="text-[10px] font-semibold uppercase text-gray-400 block">Progress</span>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-2xl font-black text-gray-900 font-mono">{acceptedDonorsCount}</span>
                <span className="text-gray-400 font-medium">/</span>
                <span className="text-lg font-bold text-gray-500 font-mono">{reqObj.units}</span>
                <span className="text-xs text-slate-500 ml-1">Confirmed</span>
              </div>
            </div>

            <Badge 
              className={
                reqObj.status === 'Completed' 
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                  : 'bg-rose-100 text-rose-800 border-rose-200 shadow-rose-200/50 animate-pulse'
              }
            >
              {reqObj.status === 'In Progress' ? 'Outreach active' : reqObj.status}
            </Badge>
          </div>
        </div>

        {/* Dynamic target tracking strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-800">Total Contacts Contacted:</span>
            <span className="bg-slate-100 px-2 py-0.5 rounded font-mono font-bold">{reqDonors.length} donors</span>
          </div>
          <div className="flex items-center gap-2 font-sans text-rose-700">
            <span className="font-semibold">Matching Wave Status:</span>
            <span className="bg-rose-50 border border-rose-100 px-2 py-0.5 rounded font-bold">Wave {reqWaves.length} Active</span>
          </div>
          <div className="flex items-center gap-2 text-emerald-700">
            <span className="font-semibold">Match Gap Remaining:</span>
            <span className="bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded font-bold font-mono">
              {remainingNeeded === 0 ? 'Fully Matched!' : `${remainingNeeded} needed`}
            </span>
          </div>
        </div>
      </div>

      {/* Grid: AI Process Queue (Left/Top) vs Tabs (Right/Bottom) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column: AI Queue Tracker & Step progress */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-soft">
            <div className="flex items-center gap-1.5 mb-4 pb-3 border-b border-gray-50">
              <Brain className="w-5 h-5 text-rose-500 fill-rose-50" />
              <div>
                <h3 className="text-sm font-bold text-gray-900">AI Queue Tracker</h3>
                <p className="text-[10px] text-gray-500">Live multi-agent decision steps</p>
              </div>
            </div>

            {/* Stepper rendering of real-time pipeline events */}
            <div className="relative border-l border-rose-100 pl-4 ml-2.5 space-y-6">
              {reqAIQueue.length === 0 ? (
                <div className="text-xs text-gray-400">No agent actions registered yet.</div>
              ) : (
                reqAIQueue.map((item, idx) => {
                  const isCompleted = item.status === 'completed';
                  return (
                    <div key={item.id} className="relative">
                      {/* Interactive dot indicator */}
                      <span className={`absolute -left-[25px] top-1 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        isCompleted 
                          ? 'bg-rose-500 border-rose-200' 
                          : 'bg-white border-rose-500 animate-ping'
                      }`} />
                      
                      <div className="space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs font-bold leading-none ${isCompleted ? 'text-gray-900' : 'text-rose-600'}`}>
                            {item.title}
                          </span>
                          <span className="text-[9px] font-mono text-gray-400">
                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 leading-relaxed pt-0.5 font-sans">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Middle/Right: Detail Tabs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-soft">
            {/* Headers for Tab sections */}
            <div className="flex border-b border-gray-100">
              <button
                onClick={() => setActiveSubTab('scoring')}
                className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 ${
                  activeSubTab === 'scoring' 
                    ? 'border-rose-600 text-rose-600' 
                    : 'border-transparent text-gray-500 hover:text-gray-900'
                }`}
              >
                1. Scored Prospects ({reqDonors.length})
              </button>
              <button
                onClick={() => setActiveSubTab('waves')}
                className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 ${
                  activeSubTab === 'waves' 
                    ? 'border-rose-600 text-rose-600' 
                    : 'border-transparent text-gray-500 hover:text-gray-900'
                }`}
              >
                2. Waves Management ({reqWaves.length})
              </button>
              <button
                onClick={() => setActiveSubTab('timeline')}
                className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 ${
                  activeSubTab === 'timeline' 
                    ? 'border-rose-600 text-rose-600' 
                    : 'border-transparent text-gray-500 hover:text-gray-900'
                }`}
              >
                3. WhatsApp Log ({reqLogs.length})
              </button>
            </div>

            <div className="p-6">
              
              {/* TAB 1: SCORING MODEL */}
              {activeSubTab === 'scoring' && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-gray-600 flex gap-2.5">
                    <Info className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-800">Dynamic Matching Core Evaluation Model</p>
                      <p className="leading-relaxed mt-1">
                        Compatible pool sorting takes place as soon as incoming requests register. The system scores matching O+ donor records based on: <strong>40% travel distance</strong>, <strong>25% eligibility check (90-day window)</strong>, <strong>20% historic reply behavior</strong>, and <strong>15% donor fatigue score limiters</strong>.
                      </p>
                    </div>
                  </div>

                  {/* Donor Score details list */}
                  <div className="space-y-3">
                    {reqDonors.map(rd => {
                      const dInfo = donors.find(d => d.id === rd.donorId);
                      return (
                        <div key={rd.donorId} className="p-4 rounded-xl border border-slate-100 flex items-center justify-between gap-4 bg-white hover:bg-slate-50/50 transition-colors">
                          <div className="space-y-1">
                            <span className="font-bold text-xs text-gray-900">{dInfo?.name || 'Unnamed'}</span>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-gray-500">
                              <span className="font-semibold text-slate-700 bg-slate-100 px-1 rounded">{dInfo?.area}</span>
                              <span>•</span>
                              <span>Last donation: {dInfo?.lastDonation || 'Never'}</span>
                              <span>•</span>
                              <span className="text-emerald-700">Reply rate: {dInfo?.responseRate}%</span>
                            </div>
                          </div>

                          <div className="text-right space-y-1 flex-shrink-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs text-slate-400">Score:</span>
                              <span className="text-sm font-bold text-rose-600 font-mono">{rd.score} / 100</span>
                            </div>
                            <span className="text-[10px] bg-rose-50 text-rose-800 font-mono block px-2 py-0.5 rounded">
                              Wave {rd.waveNum} Target
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 2: ACTIVE WAVES OUTREACH CONSOLE */}
              {activeSubTab === 'waves' && (
                <div className="space-y-6">
                  {/* Wave automated rule badge */}
                  <div className="bg-rose-50/60 border border-rose-100 p-4 rounded-xl flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-rose-600 mt-0.5 flex-shrink-0" />
                    <div className="text-xs">
                      <p className="font-bold text-rose-800">Rule Implemented: Wave Multiplier (Need × 3)</p>
                      <p className="text-rose-700 leading-relaxed mt-1">
                        To lock in needed volume safely, recruitment notifications don't fire to only {reqObj.units} candidate. We target 3x multiplier to optimize response probability: **{reqObj.units} units × 3 multiplier = {reqObj.units * 3} contacted**.
                      </p>
                    </div>
                  </div>

                  {/* Waves Registry and Rollover buttons */}
                  <div className="space-y-4">
                    {reqWaves.map(waveObj => {
                      // Wave recipients
                      const waveTargets = reqDonors.filter(rd => rd.waveNum === waveObj.waveNum);
                      return (
                        <div key={waveObj.id} className="border border-slate-100 rounded-xl p-4 bg-white space-y-3">
                          <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-gray-900">Wave #{waveObj.waveNum} Outbox</span>
                              <Badge className="bg-emerald-50 text-emerald-800 border-emerald-100 uppercase text-[9px]">Launched</Badge>
                            </div>
                            <span className="text-[10px] text-gray-400">
                              Launched: {new Date(waveObj.launchedAt).toLocaleTimeString()}
                            </span>
                          </div>

                          {/* Recipients with Direct Click Simulator button */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {waveTargets.map(rd => {
                              const dInfo = donors.find(d => d.id === rd.donorId);
                              return (
                                <div key={rd.donorId} className="bg-slate-50 px-3 py-2.5 rounded-lg flex items-center justify-between text-xs border border-slate-100">
                                  <div>
                                    <div className="font-bold text-gray-800">{dInfo?.name}</div>
                                    <div className="text-[10px] text-gray-400 mt-0.5">{dInfo?.phone}</div>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    {rd.status === 'pending' ? (
                                      <div className="flex items-center gap-1">
                                        <Badge variant="outline" className="text-[9px] bg-white border-yellow-200 text-yellow-700 font-bold uppercase animate-pulse">Pending</Badge>
                                        
                                        {/* Trigger Donor Link Simulation Console */}
                                        <button 
                                          onClick={() => onOpenPortal(requestId, rd.donorId)}
                                          title="Open donor interactive mock link web portal"
                                          className="text-[10px] bg-rose-600 hover:bg-rose-700 text-white font-semibold font-sans px-1.5 py-1 rounded transition-colors flex items-center gap-1"
                                        >
                                          <ExternalLink className="w-3 h-3" />
                                          Sim Link
                                        </button>
                                      </div>
                                    ) : rd.status === 'accepted' ? (
                                      <Badge className="text-[9px] bg-emerald-100 border-emerald-200 text-emerald-800 uppercase font-extrabold flex items-center gap-1">
                                        <CheckCircle2 className="w-2.5 h-2.5" /> Accept
                                      </Badge>
                                    ) : (
                                      <Badge className="text-[9px] bg-slate-100 border-slate-200 text-slate-600 uppercase font-bold">Decline</Badge>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Wave Rollover Action footer button */}
                  {remainingNeeded > 0 && (
                    <div className="bg-slate-50 p-4 border border-dashed rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="text-xs text-slate-500">
                        Need {remainingNeeded} more donors? Fire Wave {reqWaves.length + 1} with fresh prospects.
                      </div>
                      <button
                        onClick={handleWaveLaunch}
                        disabled={waveActionLoading}
                        className="bg-rose-600 hover:bg-rose-700 disabled:bg-slate-300 text-white font-bold text-xs px-4 py-2 rounded-lg shadow transition-colors flex items-center gap-1.5"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${waveActionLoading ? 'animate-spin' : ''}`} />
                        Launch Wave {reqWaves.length + 1} ({reqObj.units * 3} targets)
                      </button>
                    </div>
                  )}

                </div>
              )}

              {/* TAB 3: WHATSAPP SMS LOG TRAIL */}
              {activeSubTab === 'timeline' && (
                <div className="space-y-4">
                  <div className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50">
                    <div className="bg-slate-100 p-3 text-xs font-bold text-slate-700">Simulated WhatsApp SMS Logs</div>
                    
                    <div className="divide-y divide-slate-100 p-2 space-y-2">
                      {reqLogs.length === 0 ? (
                        <div className="p-4 text-xs text-gray-400 text-center">No texts logged.</div>
                      ) : (
                        reqLogs.map(log => (
                          <div key={log.id} className="p-3 text-xs leading-relaxed bg-white rounded-lg space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className={`font-bold ${log.direction === 'sent' ? 'text-rose-600' : 'text-emerald-600'}`}>
                                {log.direction === 'sent' ? '📤 Outgoing Text' : '📥 Input Response'}
                              </span>
                              <span className="text-[9px] font-mono text-gray-400">
                                {new Date(log.timestamp).toLocaleTimeString()}
                              </span>
                            </div>
                            <div className="font-mono text-[10px] text-gray-500">
                              Recipient: {log.phone}
                            </div>
                            <div className="text-slate-700 bg-slate-50/50 p-2.5 rounded-lg border border-slate-100 font-mono whitespace-pre-wrap text-[11px]">
                              {log.text}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
