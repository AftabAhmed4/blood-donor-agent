import React, { useState } from 'react';
import { 
  Plus, 
  Brain, 
  MessageSquare, 
  ChevronRight, 
  Clock, 
  Filter, 
  ChevronDown, 
  FileText,
  Hospital,
  Droplet
} from 'lucide-react';
import { BloodRequest, AIQueueEvent } from '../types';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';

interface ActiveRequestsProps {
  requests: BloodRequest[];
  onSelectRequest: (rId: string) => void;
  onIntakeSubmit: (text: string) => Promise<void>;
  aiQueueEvents: AIQueueEvent[];
}

export default function ActiveRequests({ 
  requests, 
  onSelectRequest, 
  onIntakeSubmit,
  aiQueueEvents
}: ActiveRequestsProps) {
  const [filter, setFilter] = useState<'All' | 'In Progress' | 'Completed' | 'Cancelled'>('All');
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [creationMode, setCreationMode] = useState<'ai' | 'manual'>('ai');

  // Manual Creation Fields
  const [manualBG, setManualBG] = useState('O+');
  const [manualUnits, setManualUnits] = useState(2);
  const [manualHospital, setManualHospital] = useState('Indus Hospital');
  const [manualUrgency, setManualUrgency] = useState<'Low' | 'Medium' | 'High'>('High');

  const handleSimulateWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    setLoading(true);
    try {
      await onIntakeSubmit(inputText);
      setInputText('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleManualCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Craft a literal simulation text to invoke intake for manual structured creation
      const simulatedText = `Please manually record a need of ${manualUnits} units of ${manualBG} blood at ${manualHospital} with ${manualUrgency} status.`;
      await onIntakeSubmit(simulatedText);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredRequests = requests.filter(r => {
    if (filter === 'All') return true;
    return r.status === filter;
  });

  // Pre-load simulator presets
  const presets = [
    { label: "Need 2 O+ at Indus urg", text: "Need 2 O+ donors at Indus Hospital urgent" },
    { label: "1 B- donor at JPMC ASAP", text: "Urgent need of 1 unit B- negative blood donor at JPMC (Jinnah Hospital) today before 8 PM. Case is critical." },
    { label: "3 AB+ Aga Khan Hospital", text: "Lapor! Require 3 donors with blood group AB+ for patient at Aga Khan University Hospital." }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in" id="requests-tab">
      
      {/* Left Columns: List and Filter */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Filters and List Title */}
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-soft flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-rose-500" />
            <span className="text-xs font-semibold uppercase text-gray-500">Filter Status</span>
          </div>
          <div className="flex gap-2">
            {(['All', 'In Progress', 'Completed', 'Cancelled'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                  filter === tab 
                    ? 'bg-rose-50 text-rose-700 shadow-xs' 
                    : 'text-gray-600 hover:bg-slate-50'
                }`}
              >
                {tab === 'In Progress' ? 'Active' : tab}
              </button>
            ))}
          </div>
        </div>

        {/* Requests Render List */}
        <div className="space-y-4">
          {filteredRequests.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-dashed border-gray-200 text-center text-gray-400">
              <Droplet className="w-12 h-12 stroke-1 text-gray-300 mx-auto mb-3" />
              <p className="text-sm font-medium">No blood requests match this status</p>
              <p className="text-xs mt-1">Simulate or add an entry in the AI Queue on the right side panel.</p>
            </div>
          ) : (
            filteredRequests.map(req => {
              // Calculate real-time acceptance metrics
              const realIntEvents = aiQueueEvents.filter(q => q.requestId === req.id);
              return (
                <div 
                  key={req.id}
                  onClick={() => onSelectRequest(req.id)}
                  className="bg-white p-6 rounded-2xl border border-gray-100 shadow-soft shadow-card-hover cursor-pointer duration-200 block group"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="font-mono text-[10px] bg-slate-100 px-2 py-0.5 rounded-md font-bold">REQ #{req.id}</span>
                        <span>•</span>
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{new Date(req.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="flex items-center gap-3 pt-1">
                        <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center font-bold text-rose-600 font-mono text-base border border-rose-100">
                          {req.bloodGroup}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900 group-hover:text-rose-600 transition-colors">
                            {req.hospital}
                          </h4>
                          <p className="text-xs text-gray-500">
                            Required Donors: <strong className="text-gray-800">{req.units} units</strong>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 text-right">
                      <Badge 
                        variant="secondary"
                        className={
                          req.status === 'Completed' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : req.status === 'Cancelled'
                            ? 'bg-slate-100 text-slate-600 border-slate-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                        }
                      >
                        {req.status === 'In Progress' ? 'Active Matching' : req.status}
                      </Badge>

                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md uppercase ${
                        req.urgency === 'High' 
                          ? 'text-red-700 bg-red-100/70' 
                          : req.urgency === 'Medium'
                          ? 'text-amber-700 bg-amber-100/70'
                          : 'text-slate-700 bg-slate-100'
                      }`}>
                        {req.urgency} Urgency
                      </span>
                    </div>
                  </div>

                  {/* Wave Progress Micro-indicator */}
                  <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-1.5 font-sans">
                      <Brain className="w-4 h-4 text-rose-500" />
                      <span>Matching Queue:</span>
                      <strong className="text-slate-800">{realIntEvents.find(e => e.title.includes('Wave'))?.title || 'Wave 1 Launched'}</strong>
                    </div>

                    <div className="flex items-center gap-1 font-semibold text-rose-600 group-hover:translate-x-1 transition-transform">
                      <span>Review match pipeline</span>
                      <ChevronRight className="w-3 h-3" />
                    </div>
                  </div>

                  {req.rawText && (
                    <div className="mt-2.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100/60 text-slate-500 text-[11px] font-sans italic truncate">
                      "{req.rawText}"
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Dynamic Intake Console */}
      <div className="space-y-6">
        
        <div className="bg-white rounded-2xl border border-rose-100 shadow-soft overflow-hidden">
          {/* Header */}
          <div className="bg-rose-50/50 p-6 border-b border-rose-100 flex items-center gap-2">
            <Brain className="w-5 h-5 text-rose-600 fill-rose-100 animate-pulse" />
            <div>
              <h3 className="text-sm font-bold text-gray-900">Intelligent Request Intake</h3>
              <p className="text-[10px] text-gray-500">Simulate incoming emergency SMS/WhatsApp</p>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {/* Mode Select */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl text-xs font-semibold">
              <button 
                onClick={() => setCreationMode('ai')}
                className={`py-1.5 rounded-lg transition-all ${creationMode === 'ai' ? 'bg-white text-rose-600 shadow-xs' : 'text-slate-500'}`}
              >
                AI NLP Mode
              </button>
              <button 
                onClick={() => setCreationMode('manual')}
                className={`py-1.5 rounded-lg transition-all ${creationMode === 'manual' ? 'bg-white text-rose-600 shadow-xs' : 'text-slate-500'}`}
              >
                Manual Form
              </button>
            </div>

            {/* AI EXTRACT MODE */}
            {creationMode === 'ai' ? (
              <form onSubmit={handleSimulateWhatsApp} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block">Raw Incoming Text</label>
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="e.g., Need 2 O+ donors at Indus Hospital urgently."
                    rows={4}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-sans text-gray-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-rose-500 focus:bg-white"
                  />
                </div>

                {/* Simulated Presets Grid */}
                <div className="space-y-2">
                  <span className="text-[10px] font-semibold text-gray-500 uppercase block">Presets</span>
                  <div className="flex flex-wrap gap-1.5">
                    {presets.map(ps => (
                      <button
                        key={ps.label}
                        type="button"
                        onClick={() => setInputText(ps.text)}
                        className="text-[10px] bg-slate-100 hover:bg-slate-200 hover:text-slate-900 px-2 py-1 rounded text-slate-700 transition-colors text-left truncate max-w-full font-mono font-medium"
                      >
                        {ps.label}
                      </button>
                    ))}
                  </div>
                </div>

                <Button 
                  type="submit" 
                  disabled={loading || !inputText.trim()}
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-md shadow-rose-600/10 flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-4 h-4 cursor-pointer" />
                  {loading ? 'AI Parsing Request...' : 'Trigger Incoming Webhook'}
                </Button>
              </form>
            ) : (
              /* MANUAL FORM MODE */
              <form onSubmit={handleManualCreate} className="space-y-4">
                {/* Blood Group */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-gray-500 uppercase block">Blood Group</label>
                    <select
                      value={manualBG}
                      onChange={(e) => setManualBG(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs focus:ring-1 focus:ring-rose-500 font-bold"
                    >
                      {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-gray-500 uppercase block">Donors Needed</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={manualUnits}
                      onChange={(e) => setManualUnits(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs focus:ring-1 focus:ring-rose-500 font-mono font-semibold"
                    />
                  </div>
                </div>

                {/* Hospital selection */}
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-gray-500 uppercase block">Hospital Target</label>
                  <select
                    value={manualHospital}
                    onChange={(e) => setManualHospital(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs focus:ring-1 focus:ring-rose-500"
                  >
                    <option value="Indus Hospital">Indus Hospital (Korangi)</option>
                    <option value="JPMC (Jinnah Hospital)">JPMC (Saddar)</option>
                    <option value="Liaquat National Hospital">Liaquat National (Stadium Road)</option>
                    <option value="Civil Hospital Karachi">Civil Hospital (Saddar)</option>
                    <option value="Aga Khan University Hospital">Aga Khan (Stadium Road)</option>
                  </select>
                </div>

                {/* Urgency */}
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-gray-500 uppercase block">Urgency</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Low', 'Medium', 'High'] as const).map(urg => (
                      <button
                        key={urg}
                        type="button"
                        onClick={() => setManualUrgency(urg)}
                        className={`py-1.5 rounded-lg border text-xs font-semibold uppercase transition-all ${
                          manualUrgency === urg 
                            ? 'bg-rose-500 text-white border-rose-600' 
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {urg}
                      </button>
                    ))}
                  </div>
                </div>

                <Button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-md shadow-rose-600/10 flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4 cursor-pointer" />
                  {loading ? 'Creating request...' : 'Submit Manual Match'}
                </Button>
              </form>
            )}

            {/* Note about automated agency */}
            <div className="mt-4 pt-4 border-t border-slate-100 p-2 text-[10px] text-slate-500 leading-relaxed bg-slate-50/50 rounded-lg">
              <strong>Match Automation Active</strong>: Submitting a request instantly initiates the AI Queue, computes scores for geographical proximity and fatigue, and creates simulated outreach.
            </div>
          </div>
        </div>
        
      </div>

    </div>
  );
}
