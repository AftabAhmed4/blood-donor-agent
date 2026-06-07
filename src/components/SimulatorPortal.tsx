import React, { useState } from 'react';
import { 
  Heart, 
  MapPin, 
  Clock, 
  AlertOctagon, 
  CheckCircle2, 
  ChevronRight, 
  ShieldCheck, 
  X,
  Smartphone,
  Info
} from 'lucide-react';
import { Donor, BloodRequest } from '../types';

interface SimulatorPortalProps {
  requestId: string;
  donorId: string;
  requests: BloodRequest[];
  donors: Donor[];
  onInteract: (requestId: string, donorId: string, action: 'accept' | 'decline') => Promise<void>;
  onClose: () => void;
}

export default function SimulatorPortal({
  requestId,
  donorId,
  requests,
  donors,
  onInteract,
  onClose
}: SimulatorPortalProps) {
  const reqObj = requests.find(r => r.id === requestId);
  const donorObj = donors.find(d => d.id === donorId);
  
  const [loading, setLoading] = useState(false);
  const [completeState, setCompleteState] = useState<'accepted' | 'declined' | null>(null);

  if (!reqObj || !donorObj) {
    return (
      <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
        <div className="bg-white p-6 rounded-2xl border max-w-sm text-center">
          <p className="text-sm text-gray-500">Could not resolve donor interactive shortlink parameters.</p>
          <button onClick={onClose} className="mt-4 bg-rose-600 text-white text-xs px-4 py-2 rounded-xl font-bold">Close Portal</button>
        </div>
      </div>
    );
  }

  const handleAction = async (action: 'accept' | 'decline') => {
    setLoading(true);
    try {
      await onInteract(requestId, donorId, action);
      setCompleteState(action);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="donor-sim-portal">
      
      {/* Simulation Device Frame Container wrapper */}
      <div className="bg-white rounded-[32px] border-8 border-slate-800 shadow-2xl w-full max-w-[375px] h-[680px] overflow-hidden flex flex-col justify-between relative bg-slate-50">
        
        {/* Device camera notch/speaker */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-40 h-5 bg-slate-800 rounded-b-xl z-20 flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-slate-900 mr-2" />
          <div className="w-12 h-1 bg-slate-705 rounded-full" />
        </div>

        {/* Device status header wrapper */}
        <div className="bg-rose-600 text-white pt-6 pb-4 px-6 text-center shadow-md relative z-10 flex-shrink-0">
          <button 
            onClick={onClose} 
            className="absolute top-6 right-4 p-1 rounded-full bg-rose-700/50 hover:bg-rose-700 text-white"
            title="Cancel Simulation"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <Heart className="w-8 h-8 mx-auto fill-white/20 text-white animate-pulse" />
          <h2 className="text-sm font-black tracking-wider uppercase mt-1">Alkhidmat Medical Port</h2>
          <span className="text-[9px] font-semibold text-rose-100 uppercase tracking-widest block">Karachi Blood Mobilize</span>
        </div>

        {/* Main Body (Simulated Screen Area) */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-gray-800">
          
          {completeState ? (
            /* Success Response State Screen */
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-8 animate-fade-in">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                completeState === 'accepted' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
              }`}>
                {completeState === 'accepted' ? (
                  <CheckCircle2 className="w-10 h-10 stroke-2" />
                ) : (
                  <X className="w-10 h-10 stroke-2" />
                )}
              </div>

              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {completeState === 'accepted' ? 'Thank you so much!' : 'Request Declined'}
                </h3>
                <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                  {completeState === 'accepted' 
                    ? `Ahmed, your commitment to donate ${reqObj.bloodGroup} at ${reqObj.hospital} is logged. Our coordinator is informed.` 
                    : "We've registered your status. You won't receive further reminder notifications for this case."
                  }
                </p>
              </div>

              {completeState === 'accepted' && (
                <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 text-[11px] text-emerald-800 text-left font-sans space-y-1.5">
                  <span className="font-bold flex items-center gap-1.5 text-emerald-900">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Simulated Follow-up Active
                  </span>
                  <p className="leading-relaxed">
                    A follow-up checker is scheduled to touch base with you shortly to confirm the direct hospital check-in status.
                  </p>
                </div>
              )}

              <button 
                onClick={onClose}
                className="w-full bg-slate-800 text-white text-xs font-bold py-2.5 rounded-xl block transition-all hover:bg-slate-905"
              >
                Return to Coordinator Portal
              </button>
            </div>
          ) : (
            /* Standard Accept/Decline details screen */
            <div className="space-y-4 pt-2">
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-soft space-y-3">
                <div className="flex items-center gap-1.5 text-red-600 text-[10px] font-bold uppercase tracking-wider">
                  <AlertOctagon className="w-3.5 h-3.5 fill-red-50" />
                  <span>EMERGENCY DONATION NEEDED</span>
                </div>

                <div className="space-y-1 pt-1">
                  <span className="text-xs text-slate-400 block uppercase font-medium">Dear Donor</span>
                  <h3 className="text-base font-black text-gray-900">{donorObj.name}</h3>
                  <span className="text-xs text-slate-500 font-mono block">Registered Phone: {donorObj.phone}</span>
                </div>
              </div>

              {/* Patient request values card */}
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-soft space-y-3.5">
                <div className="flex items-center justify-between text-xs py-1 border-b border-slate-50">
                  <span className="text-slate-400 font-medium">Required Blood Type</span>
                  <span className="font-mono text-base font-black text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-md border border-rose-100">
                    {reqObj.bloodGroup}
                  </span>
                </div>

                <div className="flex items-start justify-between text-xs py-1 border-b border-slate-50 gap-4">
                  <span className="text-slate-400 font-medium flex-shrink-0">Target Hospital</span>
                  <div className="text-right">
                    <span className="font-bold text-gray-900 block">{reqObj.hospital}</span>
                    <span className="text-[10px] text-slate-400 inline-block font-sans">{reqObj.hospital.includes('Indus') ? 'Korangi, Karachi' : 'Karachi Central'}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs py-1">
                  <span className="text-slate-400 font-medium">Reporting Time Limit</span>
                  <span className="font-bold text-red-600 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Today before 8:00 PM
                  </span>
                </div>
              </div>

              {/* Informative advice */}
              <div className="bg-slate-100 p-3.5 rounded-xl border text-[10px] text-gray-500 leading-relaxed flex items-start gap-2">
                <Info className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" />
                <p>
                  By clicking accept, our team will instantly establish a physical slot reserve for you at the hospital checkout area.
                </p>
              </div>

              {/* Live clickable submit actions */}
              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleAction('accept')}
                  className="w-full bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-extrabold text-xs py-3 rounded-xl transition-all shadow-md shadow-rose-600/10 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                >
                  {loading ? 'Processing...' : '✅ Yes, I am coming'}
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleAction('decline')}
                  className="w-full bg-white hover:bg-slate-55 border border-slate-205 text-slate-600 font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  ❌ Decline invitation
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Home navigation bar layout representation */}
        <div className="bg-white py-4 px-6 border-t border-slate-100 flex items-center justify-center flex-shrink-0">
          <div className="w-20 h-1 bg-slate-300 rounded-full" />
        </div>

      </div>

    </div>
  );
}
