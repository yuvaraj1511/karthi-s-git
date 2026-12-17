import React, { useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Wrench } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GeoLocation, ServiceType } from '../types';
import { OSMLocationPicker } from './OSMLocationPicker';

const SERVICE_TYPES: Array<{ type: ServiceType; fee: number; summary: string }> = [
  {
    type: 'Filter & Membrane Replacement',
    fee: 1490,
    summary: 'Spun, Sediment, Carbon & RO Membrane flush check',
  },
  {
    type: 'Annual AMC Preventive Check',
    fee: 2999,
    summary: '3 scheduled visits/year + free spun & carbon consumables',
  },
  {
    type: 'New Purifier Installation',
    fee: 499,
    summary: 'Wall mounting, diverter plumbing & TDS calibration',
  },
  {
    type: 'TDS Calibration & Leak Repair',
    fee: 399,
    summary: 'Booster pump pressure test, solenoid & valve inspection',
  },
  {
    type: 'Commercial Plant Servicing',
    fee: 1990,
    summary: '25–100 LPH skid servicing, chemical wash & membrane CIP',
  },
];

const TIME_SLOTS = [
  '09:00 AM – 11:00 AM',
  '11:00 AM – 01:00 PM',
  '02:00 PM – 04:00 PM',
  '04:00 PM – 06:00 PM',
];

export const ServiceBookingView: React.FC = () => {
  const { products, currentUser, services, createServiceBooking } = useStore();
  const purifierModels = products.filter((p) => p.category === 'Purifiers' || p.category === 'Dispensers');

  const [purifierModel, setPurifierModel] = useState(purifierModels[0]?.name || 'AquaPure Pro Max RO');
  const [serviceType, setServiceType] = useState<ServiceType>('Filter & Membrane Replacement');
  const [preferredDate, setPreferredDate] = useState('2026-12-20');
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  const [phone, setPhone] = useState(currentUser.phone);
  const [address, setAddress] = useState(currentUser.address);
  const [city, setCity] = useState(currentUser.city);
  const [location, setLocation] = useState<GeoLocation>({
    lat: 12.9716,
    lng: 77.6412,
    label: currentUser.city || 'Bengaluru',
  });
  const [notes, setNotes] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const selectedPlan = SERVICE_TYPES.find((s) => s.type === serviceType) || SERVICE_TYPES[0];
  const myTickets =
    currentUser.role === 'admin'
      ? services
      : services.filter((s) => s.userId === currentUser.id || s.customerEmail === currentUser.email);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createServiceBooking({
      purifierModel,
      serviceType,
      preferredDate,
      preferredSlot,
      address,
      city,
      phone,
      location,
      notes: notes.trim() || 'Routine inspection requested.',
      estimatedFee: selectedPlan.fee,
    });
    setSubmittedId(created.id);
    setNotes('');
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left: Booking Form */}
      <div className="lg:col-span-7">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <Wrench className="h-5 w-5 text-sky-700" />
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Book Technician Service</h2>
              <p className="text-xs text-slate-500">
                Certified AquaPure engineers · Same-day & next-day slots
              </p>
            </div>
          </div>

          {submittedId && (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
              <div>
                <p className="font-semibold">Ticket {submittedId} Created</p>
                <p className="mt-0.5 text-emerald-800">
                  Our service desk will assign a technician shortly and send a push/SMS confirmation.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700">Service Type</label>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SERVICE_TYPES.map((plan) => {
                  const active = plan.type === serviceType;
                  return (
                    <button
                      key={plan.type}
                      type="button"
                      onClick={() => setServiceType(plan.type)}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        active
                          ? 'border-sky-700 bg-sky-50/70'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900">{plan.type}</span>
                        <span className="font-mono-tabular text-xs font-semibold text-sky-800">
                          ₹{plan.fee}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">{plan.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Purifier / Dispenser Model</label>
              <select
                value={purifierModel}
                onChange={(e) => setPurifierModel(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              >
                {purifierModels.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name} ({m.sku})
                  </option>
                ))}
                <option value="Other / Third-Party RO Purifier">Other / Third-Party RO Purifier</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">Preferred Date</label>
                <input
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Time Slot</label>
                <select
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">Contact Phone</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Visit Address</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <OSMLocationPicker
              value={location}
              onChange={setLocation}
              onAddressSuggest={(addr, c) => {
                if (addr) setAddress(addr);
                if (c) setCity(c);
              }}
            />

            <div>
              <label className="block text-xs font-medium text-slate-700">Issue / Water TDS Notes</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Describe flow rate drop, taste change, or inlet TDS reading..."
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="min-h-[46px] w-full rounded-xl bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-800"
            >
              Confirm Service Request · Est. ₹{selectedPlan.fee}
            </button>
          </form>
        </div>
      </div>

      {/* Right: Active & Past Service Tickets */}
      <div className="space-y-4 lg:col-span-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">Your Service Tickets</h3>
          <span className="font-mono-tabular text-xs text-slate-500">{myTickets.length} total</span>
        </div>

        {myTickets.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <Calendar className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-900">No service requests yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Schedule a filter change or installation using the form.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {myTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-tabular font-semibold text-slate-900">{ticket.id}</span>
                  <span
                    className={`font-medium ${
                      ticket.status === 'Completed'
                        ? 'text-emerald-700'
                        : ticket.status === 'Technician Assigned' || ticket.status === 'In Progress'
                        ? 'text-sky-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {ticket.status}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-slate-900">{ticket.serviceType}</h4>
                  <p className="text-xs text-slate-600">{ticket.purifierModel}</p>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span>{ticket.preferredDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ticket.preferredSlot}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">₹{ticket.estimatedFee}</span>
                </div>

                {ticket.assignedTechnician && (
                  <p className="rounded-lg bg-sky-50 px-3 py-2 text-xs font-medium text-sky-900">
                    Assigned: {ticket.assignedTechnician}
                  </p>
                )}

                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">
                    {ticket.address}, {ticket.city}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
