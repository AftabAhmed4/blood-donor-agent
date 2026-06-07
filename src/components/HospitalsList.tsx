import React from 'react';
import { Hospital } from '../types';
import { MapPin, Building, Activity, ShieldCheck } from 'lucide-react';

interface HospitalListProps {
  hospitals: Hospital[];
}

export default function HospitalsList({ hospitals }: HospitalListProps) {
  return (
    <div className="space-y-6 animate-fade-in" id="hospitals-tab">
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-soft">
        <h3 className="text-base font-bold text-gray-900">Hospital Master Registry</h3>
        <p className="text-xs text-gray-500">Geographical reference catalog for emergency delivery networks in Karachi.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {hospitals.map(hospital => (
          <div key={hospital.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-soft flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center border border-rose-100">
                  <Building className="w-5 h-5 text-rose-600" />
                </div>
                <span className="text-[10px] font-mono bg-slate-100 text-slate-500 px-2 py-0.5 rounded uppercase font-bold">
                  {hospital.id}
                </span>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-bold text-gray-900">{hospital.name}</h4>
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <MapPin className="w-4 h-4 text-rose-500" />
                  <span>Karachi Area: <strong>{hospital.area}</strong></span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Verified Partner</span>
              </div>
              <span className="font-semibold text-rose-600">Active Node</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
