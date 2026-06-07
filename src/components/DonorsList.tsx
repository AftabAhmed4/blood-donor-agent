import React, { useState } from 'react';
import { 
  Search, 
  MapPin, 
  Calendar, 
  UserPlus, 
  ChevronDown, 
  CheckCircle2, 
  AlertTriangle,
  Heart,
  UserCheck
} from 'lucide-react';
import { Donor } from '../types';
import { Badge } from '../../components/ui/badge';

interface DonorsListProps {
  donors: Donor[];
  onAddDonor: (d: Partial<Donor>) => Promise<void>;
}

export default function DonorsList({ donors, onAddDonor }: DonorsListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('All');
  const [selectedArea, setSelectedArea] = useState('All');

  // Input fields for adding donors
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [area, setArea] = useState('Korangi');
  const [lastDonation, setLastDonation] = useState('');
  const [responseRate, setResponseRate] = useState(85);
  const [submitting, setSubmitting] = useState(false);

  const handleCreateDonor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    setSubmitting(true);
    try {
      await onAddDonor({
        name,
        phone,
        bloodGroup,
        area,
        lastDonation,
        responseRate: Number(responseRate)
      });
      setName('');
      setPhone('');
      setLastDonation('');
      setResponseRate(85);
      setShowAddForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredDonors = donors.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          d.phone.includes(searchTerm);
    const matchesBG = selectedBloodGroup === 'All' || d.bloodGroup === selectedBloodGroup;
    const matchesArea = selectedArea === 'All' || d.area === selectedArea;
    return matchesSearch && matchesBG && matchesArea;
  });

  return (
    <div className="space-y-6 animate-fade-in font-sans" id="donors-tab">
      
      {/* Top action and Search Filter Bar */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-soft space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-gray-900">Donors Directory Master</h3>
            <p className="text-xs text-gray-500">Search and monitor Karachi compatible blood pools.</p>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-rose-600 hover:bg-rose-705 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-rose-600/10 flex items-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add New Donor Core</span>
          </button>
        </div>

        {/* Add Donor form details modal toggle drawer inline */}
        {showAddForm && (
          <form onSubmit={handleCreateDonor} className="bg-slate-50/50 p-6 rounded-xl border border-rose-100/40 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs animate-fade-in">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ahmed Ali / Rehan"
                className="w-full bg-white border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-rose-500 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Mobile Phone (WhatsApp ID)</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 1234567"
                className="w-full bg-white border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-rose-500 text-xs"
              />
            </div>

            <div className="space-y-1 col-span-1">
              <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Blood Group</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-rose-500 text-xs text-gray-800"
              >
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Karachi Area Geographic</label>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-rose-500 text-xs text-slate-705"
              >
                {['Korangi', 'Saddar', 'Stadium Road', 'Gulshan', 'Nazimabad', 'Clifton'].map(ar => (
                  <option key={ar} value={ar}>{ar}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wide text-slate-505">Last Donation Date</label>
              <input
                type="date"
                value={lastDonation}
                onChange={(e) => setLastDonation(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg p-1.5 focus:ring-1 focus:ring-rose-500 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Historic Reply Rate %</label>
              <input
                type="number"
                min={0}
                max={100}
                value={responseRate}
                onChange={(e) => setResponseRate(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-rose-500 text-xs"
              />
            </div>

            <div className="col-span-1 md:col-span-3 pt-2 text-right">
              <button
                type="submit"
                disabled={submitting}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-lg shadow-sm"
              >
                {submitting ? 'Submitting...' : 'Register New Active Donor'}
              </button>
            </div>
          </form>
        )}

        {/* Filters Select row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search donor name or phone ID..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 hover:bg-slate-100/50 focus:outline-none focus:ring-1 focus:ring-rose-500 focus:bg-white text-xs"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 p-1.5 pl-3 rounded-xl">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Blood Group</span>
            <select
              value={selectedBloodGroup}
              onChange={(e) => setSelectedBloodGroup(e.target.value)}
              className="w-full bg-transparent border-0 focus:ring-0 font-bold text-slate-700"
            >
              <option value="All">All Groups</option>
              {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 p-1.5 pl-3 rounded-xl">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Location Area</span>
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="w-full bg-transparent border-0 focus:ring-0 font-semibold text-slate-700 text-xs"
            >
              <option value="All">All Areas</option>
              {['Korangi', 'Saddar', 'Stadium Road', 'Gulshan', 'Nazimabad', 'Clifton'].map(ar => (
                <option key={ar} value={ar}>{ar}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid List View */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDonors.length === 0 ? (
          <div className="col-span-full bg-white p-12 text-center rounded-2xl border text-gray-400">
            No donors found in targeted query. Try adding one inside.
          </div>
        ) : (
          filteredDonors.map(donor => {
            // Determine clinical eligibility (date >90 days out from 2026-06-07)
            let isEligible = true;
            let statusText = "Eligible Now";
            if (donor.lastDonation) {
              const diffDays = (new Date("2026-06-07").getTime() - new Date(donor.lastDonation).getTime()) / (1000 * 60 * 60 * 24);
              if (diffDays < 90) {
                isEligible = false;
                statusText = `${Math.ceil(90 - diffDays)} days until eligible`;
              }
            }

            return (
              <div 
                key={donor.id}
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-soft relative overflow-hidden flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Top line ID with group */}
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center font-mono font-bold text-rose-600 border border-slate-200">
                      {donor.bloodGroup}
                    </div>

                    <div className="text-right">
                      {isEligible ? (
                        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 font-bold text-[10px] px-2 py-0.5 rounded-full border border-emerald-100">
                          <UserCheck className="w-3 h-3" /> {statusText}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-800 font-bold text-[10px] px-2 py-0.5 rounded-full border border-amber-100">
                          <AlertTriangle className="w-3 h-3" /> {statusText}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body elements */}
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-gray-900">{donor.name}</h4>
                    <p className="text-xs font-mono text-gray-500">{donor.phone}</p>
                  </div>

                  {/* Location and donations metrics bar */}
                  <div className="grid grid-cols-2 gap-2 pt-2 text-xs border-t border-slate-50">
                    <div className="flex items-center gap-1 text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{donor.area}</span>
                    </div>

                    <div className="flex items-center gap-1 text-slate-505">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{donor.lastDonation ? donor.lastDonation : 'Never'}</span>
                    </div>
                  </div>
                </div>

                {/* Score and history section */}
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-gray-500">
                  <div>
                    <span>Reply Success rate: </span>
                    <strong className="text-emerald-700 font-bold font-mono">{donor.responseRate}%</strong>
                  </div>

                  <div className="flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-red-500 fill-red-100" />
                    <strong>{donor.successfulDonations} don.</strong>
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
