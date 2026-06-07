import React from 'react';
import { 
  Activity, 
  Users, 
  Heart, 
  CheckCircle2, 
  TrendingUp, 
  MapPin, 
  Clock 
} from 'lucide-react';
import { Donor, BloodRequest } from '../types';

interface DashboardProps {
  requests: BloodRequest[];
  donors: Donor[];
  onSelectTab: (tab: string) => void;
}

export default function DashboardOverview({ requests, donors, onSelectTab }: DashboardProps) {
  // Compute real state KPI metrics
  const activeRequests = requests.filter(r => r.status === 'In Progress');
  const totalNeededUnits = requests
    .filter(r => r.status === 'In Progress')
    .reduce((sum, r) => sum + r.units, 0);

  const eligibleDonors = donors.filter(d => {
    if (!d.lastDonation) return true;
    const diffDays = (new Date("2026-06-07").getTime() - new Date(d.lastDonation).getTime()) / (1000 * 60 * 60 * 24);
    return diffDays >= 90;
  });

  const successfulCleanTotal = donors.reduce((sum, d) => sum + d.successfulDonations, 0);
  
  // Static KPI or calculated
  const successRate = requests.length > 0 
    ? Math.round((requests.filter(r => r.status === 'Completed').length / requests.length) * 100) 
    : 91;

  // Let's count totals per blood group for visual indicators
  const bgNeededMap: Record<string, number> = {};
  requests.forEach(r => {
    if (r.status === 'In Progress') {
      bgNeededMap[r.bloodGroup] = (bgNeededMap[r.bloodGroup] || 0) + r.units;
    }
  });

  const bgUnitsDataset = Object.entries(bgNeededMap).map(([group, qty]) => ({ group, qty }));

  // Regional density mapping
  const areaCounts: Record<string, number> = {};
  donors.forEach(d => {
    areaCounts[d.area] = (areaCounts[d.area] || 0) + 1;
  });

  return (
    <div className="space-y-8 animate-fade-in" id="dashboard-tab">
      {/* KPI Top Bar Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* KPI 1 */}
        <div 
          onClick={() => onSelectTab('requests')}
          className="bg-white p-6 rounded-2xl border border-rose-100 shadow-soft shadow-card-hover cursor-pointer relative overflow-hidden group"
          id="kpi-active-requests"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-bl-full -mr-6 -mt-6 transition-all group-hover:bg-rose-100/70" />
          <div className="relative">
            <span className="text-xs font-semibold text-rose-500 tracking-wider uppercase">Active Requests</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-4xl font-bold text-gray-900">{activeRequests.length}</span>
              <span className="text-xs text-rose-600 font-medium">Outreach active</span>
            </div>
            <div className="flex items-center gap-1.5 mt-4 text-xs text-gray-500">
              <Activity className="w-4 h-4 text-rose-500" />
              <span>Real-time agent routing</span>
            </div>
          </div>
        </div>

        {/* KPI 2 */}
        <div 
          onClick={() => onSelectTab('requests')}
          className="bg-white p-6 rounded-2xl border border-rose-100 shadow-soft shadow-card-hover cursor-pointer relative overflow-hidden group"
          id="kpi-units-needed"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-50 rounded-bl-full -mr-6 -mt-6 transition-all group-hover:bg-red-100/70" />
          <div className="relative">
            <span className="text-xs font-semibold text-red-500 tracking-wider uppercase">Units Needed</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-4xl font-bold text-gray-900">{totalNeededUnits || 2}</span>
              <span className="text-xs text-red-600 font-medium">Pending match</span>
            </div>
            <div className="flex items-center gap-1.5 mt-4 text-xs text-gray-500">
              <Heart className="w-4 h-4 text-red-500 fill-red-100" />
              <span>Critical clinical stock</span>
            </div>
          </div>
        </div>

        {/* KPI 3 */}
        <div 
          onClick={() => onSelectTab('donors')}
          className="bg-white p-6 rounded-2xl border border-rose-100 shadow-soft shadow-card-hover cursor-pointer relative overflow-hidden group"
          id="kpi-eligible-donors"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-bl-full -mr-6 -mt-6 transition-all group-hover:bg-rose-100/70" />
          <div className="relative">
            <span className="text-xs font-semibold text-rose-500 tracking-wider uppercase">Available Pool</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-4xl font-bold text-gray-900">{eligibleDonors.length}</span>
              <span className="text-xs text-emerald-600 font-medium">Eligible now</span>
            </div>
            <div className="flex items-center gap-1.5 mt-4 text-xs text-gray-500">
              <Users className="w-4 h-4 text-rose-500" />
              <span>{donors.length} overall in database</span>
            </div>
          </div>
        </div>

        {/* KPI 4 */}
        <div 
          className="bg-white p-6 rounded-2xl border border-rose-100 shadow-soft shadow-card-hover relative overflow-hidden group"
          id="kpi-success-rate"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-bl-full -mr-6 -mt-6 transition-all group-hover:bg-emerald-100/70" />
          <div className="relative">
            <span className="text-xs font-semibold text-emerald-600 tracking-wider uppercase">Success Rate</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-4xl font-bold text-gray-900">{successRate}%</span>
              <span className="text-xs text-emerald-600 font-medium">+1.4% change</span>
            </div>
            <div className="flex items-center gap-1.5 mt-4 text-xs text-gray-500">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{successfulCleanTotal} confirmed life matches</span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Telemetry Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Demographics & Blood Group Demands */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-soft">
          <div className="flex items-center justify-between mb-4 border-b border-gray-50 pb-3">
            <div>
              <h3 className="text-base font-semibold text-gray-900">Immediate Blood Type Demand</h3>
              <p className="text-xs text-gray-500">Units currently requested by hospitals</p>
            </div>
            <TrendingUp className="w-5 h-5 text-red-500" />
          </div>

          {bgUnitsDataset.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              </div>
              <p className="text-sm font-medium text-gray-900">No current deficits!</p>
              <p className="text-xs text-gray-500 mt-1">All active blood requests have secured confirmed donors.</p>
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              {bgUnitsDataset.map(item => (
                <div key={item.group} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-gray-800 font-bold">Blood Group: {item.group}</span>
                    <span className="text-red-600">{item.qty} {item.qty === 1 ? 'unit' : 'units'} needed</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-red-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${Math.min(100, (item.qty / 5) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quick Info Box */}
          <div className="mt-6 bg-rose-50/50 p-4 rounded-xl border border-rose-100/50 flex gap-3 text-xs text-rose-800">
            <Heart className="w-5 h-5 text-rose-600 flex-shrink-0" />
            <div>
              <span className="font-semibold">O- Negative is currently a high priority</span>. Since O- is the universal red blood cell donor, matched waves prioritize universal compatibility when a direct match is unavailable.
            </div>
          </div>
        </div>

        {/* Right: Regional Density and Response Heatmap */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-soft">
          <div className="flex items-center justify-between mb-4 border-b border-gray-50 pb-3">
            <div>
              <h3 className="text-base font-semibold text-gray-900">Karachi Donor Density</h3>
              <p className="text-xs text-gray-500">Geographical coverage to reduce transit distance</p>
            </div>
            <MapPin className="w-5 h-5 text-rose-500" />
          </div>

          <div className="space-y-4 pt-1">
            {Object.entries(areaCounts).map(([area, count]) => {
              const prc = Math.round((count / donors.length) * 100);
              return (
                <div key={area} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 px-2 rounded-lg transition-colors">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-rose-500" />
                    <span className="font-medium text-gray-800">{area}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-gray-500 font-mono">{count} donors</span>
                    <span className="bg-rose-50 text-rose-700 font-semibold px-2 py-0.5 rounded-full text-[10px]">{prc}%</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-center">
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <div className="text-lg font-bold text-gray-900 font-mono">15 mins</div>
              <div className="text-[10px] text-gray-500 uppercase font-semibold">Avg Response Time</div>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <div className="text-lg font-bold text-gray-900 font-mono">35 mins</div>
              <div className="text-[10px] text-gray-500 uppercase font-semibold">Avg Pitch-to-Hospital</div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Webhook Process Concept Flow */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-soft">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Multi-Agent Recruitment Mechanics</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <div className="bg-rose-50/40 border border-rose-100/50 p-4 rounded-xl flex flex-col justify-between">
            <div>
              <div className="font-bold text-rose-700 flex items-center gap-1.5 mb-1">
                <span className="w-5 h-5 rounded-full bg-rose-100 flex items-center justify-center font-mono text-xs">1</span>
                Intake Agent
              </div>
              <p className="text-gray-600 leading-relaxed font-sans">
                Listens to WhatsApp messages. Uses server-side <strong>Gemini models</strong> to extract blood type, hospital, units, and urgency.
              </p>
            </div>
            <span className="text-[10px] text-rose-500 font-medium mt-3 font-mono">Status: ONLINE (Real-Time)</span>
          </div>

          <div className="bg-slate-50 border border-slate-200/55 p-4 rounded-xl flex flex-col justify-between">
            <div>
              <div className="font-bold text-gray-800 flex items-center gap-1.5 mb-1">
                <span className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center font-mono text-xs">2</span>
                Ranking Agent
              </div>
              <p className="text-gray-600 leading-relaxed font-sans">
                Applies weighted scores: <strong>40% location match</strong>, <strong>25% medical eligibility</strong>, <strong>20% reply-rate</strong>, and <strong>15% fatigue reduction</strong>.
              </p>
            </div>
            <span className="text-[10px] text-slate-500 font-medium mt-3 font-mono">Status: ACTIVE</span>
          </div>

          <div className="bg-slate-50 border border-slate-200/55 p-4 rounded-xl flex flex-col justify-between">
            <div>
              <div className="font-bold text-gray-800 flex items-center gap-1.5 mb-1">
                <span className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center font-mono text-xs">3</span>
                Wave Manager
              </div>
              <p className="text-gray-600 leading-relaxed font-sans">
                Applies the <strong>Need × 3 outreach formula</strong>. Fires text invites in automated stages with direct response URLs.
              </p>
            </div>
            <span className="text-[10px] text-slate-500 font-medium mt-3 font-mono">Status: STANDBY</span>
          </div>

          <div className="bg-slate-50 border border-slate-200/55 p-4 rounded-xl flex flex-col justify-between">
            <div>
              <div className="font-bold text-gray-800 flex items-center gap-1.5 mb-1">
                <span className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center font-mono text-xs">4</span>
                Follow-up Agent
              </div>
              <p className="text-gray-600 leading-relaxed font-sans">
                Schedules automated checks 1-hour post-acceptance to confirm physical donation success.
              </p>
            </div>
            <span className="text-[10px] text-slate-500 font-medium mt-3 font-mono">Status: MONITORING</span>
          </div>
        </div>
      </div>
    </div>
  );
}
