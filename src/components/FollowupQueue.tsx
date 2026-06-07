import React, { useState } from 'react';
import { 
  Clock, 
  Send, 
  CheckCircle2, 
  XSquare, 
  Check, 
  User, 
  ShieldAlert, 
  AlertCircle,
  HelpCircle,
  MessageSquare
} from 'lucide-react';
import { Followup, Donor, BloodRequest } from '../types';
import { Badge } from '../../components/ui/badge';

interface FollowupQueueProps {
  followups: Followup[];
  donors: Donor[];
  requests: BloodRequest[];
  onTriggerFollowup: (fId: string) => Promise<void>;
  onRespondFollowup: (fId: string, value: 'yes' | 'unable') => Promise<void>;
}

export default function FollowupQueue({
  followups,
  donors,
  requests,
  onTriggerFollowup,
  onRespondFollowup
}: FollowupQueueProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleTrigger = async (fId: string) => {
    setLoadingId(fId);
    try {
      await onTriggerFollowup(fId);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingId(null);
    }
  };

  const handleRespond = async (fId: string, value: 'yes' | 'unable') => {
    setLoadingId(fId);
    try {
      await onRespondFollowup(fId, value);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans" id="followups-tab">
      
      {/* Background instruction banner */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-soft">
        <h3 className="text-base font-bold text-gray-900">Post-Acceptance Follow-Up Agent Staging</h3>
        <p className="text-xs text-gray-500">Scheduled checks to verify physical hospital check-ins and lock in success indicators.</p>
      </div>

      <div className="space-y-4">
        {followups.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-200 text-gray-400">
            <Clock className="w-12 h-12 stroke-1 mx-auto text-gray-300 mb-3" />
            <p className="text-sm font-medium">No follow-ups currently in staging.</p>
            <p className="text-xs text-slate-400 mt-1">Staging starts automatically as soon as a donor completes their acceptance link.</p>
          </div>
        ) : (
          followups.map(item => {
            const donorObj = donors.find(d => d.id === item.donorId);
            const reqObj = requests.find(r => r.id === item.requestId);

            return (
              <div 
                key={item.id} 
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                {/* Details Section */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-500 uppercase font-bold">
                      Job ID: {item.id}
                    </span>
                    <Badge 
                      variant="outline" 
                      className={
                        item.status === 'scheduled' 
                          ? 'bg-amber-50 text-amber-700 border-amber-200' 
                          : item.status === 'sent'
                          ? 'bg-blue-50 text-blue-700 border-blue-200 animate-pulse'
                          : item.status === 'completed_yes'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 font-bold'
                          : 'bg-red-50 text-red-800 border-red-200'
                      }
                    >
                      {item.status === 'scheduled' ? 'Scheduled (1 Hour Stage)' : 
                       item.status === 'sent' ? 'Question Out' :
                       item.status === 'completed_yes' ? 'Donation Confirmed' : 'Unable to Complete'}
                    </Badge>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center font-bold text-slate-800 flex-shrink-0">
                      {donorObj ? donorObj.bloodGroup : 'O+'}
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-gray-900">
                        Donor: {donorObj ? donorObj.name : 'Unknown Donor'}
                      </h4>
                      <p className="text-xs text-gray-500 font-mono">
                        Phone: {donorObj ? donorObj.phone : ''} | Hospital Target: <strong className="text-slate-800">{reqObj ? reqObj.hospital : 'Indus'}</strong>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Staging Execution console (Interactive mock clicks) */}
                <div className="border-t md:border-t-0 pt-4 md:pt-0 border-slate-50 flex flex-wrap items-center gap-3">
                  
                  {item.status === 'scheduled' && (
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400 font-mono">
                        Target Time: {new Date(item.scheduledFor).toLocaleTimeString()}
                      </span>
                      <button
                        onClick={() => handleTrigger(item.id)}
                        disabled={loadingId === item.id}
                        className="bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold px-4.5 py-2 rounded-xl transition-all shadow shadow-rose-600/10 flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5 cursor-pointer" />
                        Fire 1-Hr Check (SMS)
                      </button>
                    </div>
                  )}

                  {item.status === 'sent' && (
                    <div className="space-y-2">
                      <span className="text-[10px] text-gray-400 font-semibold block uppercase tracking-wider text-right md:text-left">Simulate Donor Reply:</span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleRespond(item.id, 'yes')}
                          disabled={loadingId === item.id}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3 h-3" /> ✅ Yes, Completed
                        </button>
                        <button
                          onClick={() => handleRespond(item.id, 'unable')}
                          disabled={loadingId === item.id}
                          className="bg-slate-100 hover:bg-slate-200 border text-slate-600 font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                        >
                          <XSquare className="w-3 h-3" /> ❌ Unable
                        </button>
                      </div>
                    </div>
                  )}

                  {item.status === 'completed_yes' && (
                    <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-xl text-emerald-800 text-xs font-semibold select-none">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Donor database status updated successfully!</span>
                    </div>
                  )}

                  {item.status === 'completed_unable' && (
                    <div className="flex items-center gap-2 bg-slate-100 border px-4 py-2 rounded-xl text-slate-600 text-xs font-medium select-none">
                      <AlertCircle className="w-4 h-4 text-slate-400" />
                      <span>Logged default fallback. Matching re-routed.</span>
                    </div>
                  )}

                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
