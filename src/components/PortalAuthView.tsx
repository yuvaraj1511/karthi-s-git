import React, { useState } from 'react';
import { Building2, CheckCircle2, Clock, Shield, UserCheck, UserPlus, XCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface PortalAuthViewProps {
  onNavigateToShop: () => void;
  onNavigateToAdmin: () => void;
}

export const PortalAuthView: React.FC<PortalAuthViewProps> = ({
  onNavigateToShop,
  onNavigateToAdmin,
}) => {
  const {
    users,
    currentUser,
    isApprovedDealer,
    switchAccount,
    registerAccount,
    updateCurrentUserProfile,
    resetDemoData,
  } = useStore();

  const [mode, setMode] = useState<'profile' | 'register'>('profile');
  const [profileSaved, setProfileSaved] = useState(false);

  // Profile edit state synced via key/reset on user switch
  const [name, setName] = useState(currentUser.name);
  const [phone, setPhone] = useState(currentUser.phone);
  const [city, setCity] = useState(currentUser.city);
  const [address, setAddress] = useState(currentUser.address);

  // New Registration state
  const [regRole, setRegRole] = useState<'customer' | 'dealer'>('dealer');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regBusiness, setRegBusiness] = useState('');
  const [regGstin, setRegGstin] = useState('');

  const handleSelectAccount = (id: string) => {
    switchAccount(id);
    const next = users.find((u) => u.id === id);
    if (next) {
      setName(next.name);
      setPhone(next.phone);
      setCity(next.city);
      setAddress(next.address);
    }
    setMode('profile');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUserProfile({ name, phone, city, address });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const created = registerAccount({
      name: regName,
      email: regEmail,
      phone: regPhone,
      role: regRole,
      city: regCity,
      address: regAddress,
      businessName: regBusiness,
      gstin: regGstin,
    });
    setName(created.name);
    setPhone(created.phone);
    setCity(created.city);
    setAddress(created.address);
    setRegName('');
    setRegEmail('');
    setRegPhone('');
    setRegCity('');
    setRegAddress('');
    setRegBusiness('');
    setRegGstin('');
    setMode('profile');
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left Column: Account Switcher & Role Selector */}
      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Account & Role Access</h2>
              <p className="text-xs text-slate-500">
                Switch between Customer, Dealer, and Admin roles
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMode(mode === 'profile' ? 'register' : 'profile')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              <UserPlus className="h-3.5 w-3.5" />
              {mode === 'profile' ? 'New Account' : 'View Profile'}
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {users.map((u) => {
              const active = u.id === currentUser.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleSelectAccount(u.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-sky-700 bg-sky-50/70'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold uppercase tracking-wide text-sky-800">
                        {u.role}
                      </span>
                      {u.role === 'dealer' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              u.dealerStatus === 'approved'
                                ? 'font-medium text-emerald-700'
                                : u.dealerStatus === 'rejected'
                                ? 'font-medium text-rose-700'
                                : 'font-medium text-amber-700'
                            }
                          >
                            {u.dealerStatus}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">
                      {u.businessName || u.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">{u.email}</p>
                  </div>
                  {active && <UserCheck className="h-4 w-4 shrink-0 text-sky-700" />}
                </button>
              );
            })}
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 flex items-center justify-between">
            <span className="text-xs text-slate-500">Restore default seed catalog & accounts</span>
            <button
              type="button"
              onClick={resetDemoData}
              className="text-xs font-medium text-slate-600 underline hover:text-slate-900"
            >
              Reset Demo Data
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Active Profile / Dealer Status / Registration */}
      <div className="lg:col-span-7">
        {mode === 'register' ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <h3 className="text-xl font-semibold text-slate-900">Create Customer or Dealer Account</h3>
            <p className="mt-1 text-xs text-slate-500">
              New Dealer registrations enter Pending KYC status until approved in the Admin Desk.
            </p>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setRegRole('dealer')}
                className={`min-h-[42px] flex-1 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                  regRole === 'dealer'
                    ? 'border-sky-700 bg-sky-700 text-white'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                Wholesale Dealer (GSTIN)
              </button>
              <button
                type="button"
                onClick={() => setRegRole('customer')}
                className={`min-h-[42px] flex-1 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                  regRole === 'customer'
                    ? 'border-sky-700 bg-sky-700 text-white'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                Retail Customer
              </button>
            </div>

            <form onSubmit={handleRegister} className="mt-5 space-y-4">
              {regRole === 'dealer' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Business / Firm Name</label>
                    <input
                      type="text"
                      required
                      value={regBusiness}
                      onChange={(e) => setRegBusiness(e.target.value)}
                      placeholder="e.g. Narmada Aqua Traders"
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">GSTIN</label>
                    <input
                      type="text"
                      required
                      value={regGstin}
                      onChange={(e) => setRegGstin(e.target.value)}
                      placeholder="29ABCDE1234F1Z5"
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 font-mono-tabular text-sm uppercase focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Full Name</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Email Address</label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">City</label>
                  <input
                    type="text"
                    required
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Address</label>
                <input
                  type="text"
                  required
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="min-h-[46px] w-full rounded-xl bg-sky-700 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-800"
              >
                {regRole === 'dealer' ? 'Submit Dealer Application' : 'Create Customer Account'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Role Status Banner */}
            {currentUser.role === 'dealer' && (
              <div
                className={`rounded-2xl border p-5 ${
                  isApprovedDealer
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : currentUser.dealerStatus === 'rejected'
                    ? 'border-rose-200 bg-rose-50/50'
                    : 'border-amber-200 bg-amber-50/50'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    {isApprovedDealer ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                    ) : currentUser.dealerStatus === 'rejected' ? (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
                    ) : (
                      <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                    )}
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {currentUser.businessName} ·{' '}
                        {isApprovedDealer
                          ? 'Approved Wholesale Partner'
                          : currentUser.dealerStatus === 'rejected'
                          ? 'Dealer Application Rejected'
                          : 'Verification Pending Admin Approval'}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {isApprovedDealer
                          ? 'Wholesale partner pricing (22%–34% below retail) and MOQ bulk ordering are active across the catalog.'
                          : currentUser.dealerStatus === 'rejected'
                          ? 'GSTIN verification did not pass. Switch to Admin to re-evaluate or update profile.'
                          : 'You can browse retail pricing now. Switch to the Admin role to approve this dealer account and unlock wholesale rates immediately.'}
                      </p>
                      <p className="mt-2 font-mono-tabular text-xs text-slate-700">
                        GSTIN: {currentUser.gstin || 'N/A'}
                      </p>
                    </div>
                  </div>

                  {isApprovedDealer && (
                    <button
                      type="button"
                      onClick={onNavigateToShop}
                      className="min-h-[40px] rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      Wholesale Catalog
                    </button>
                  )}
                </div>
              </div>
            )}

            {currentUser.role === 'admin' && (
              <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Shield className="mt-0.5 h-5 w-5 shrink-0 text-sky-700" />
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Operations Admin Privileges Active
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Manage retail & bulk orders, approve/reject dealers, and assign service technicians.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onNavigateToAdmin}
                  className="min-h-[40px] rounded-xl bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 whitespace-nowrap shrink-0"
                >
                  Open Admin Desk
                </button>
              </div>
            )}

            {/* Profile Edit Form */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                <Building2 className="h-5 w-5 text-sky-700" />
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Profile Details</h3>
                  <p className="text-xs text-slate-500">
                    Used for checkout prefill, GST invoices, and technician dispatch
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Contact Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Phone</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">City</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Email</label>
                    <input
                      type="email"
                      disabled
                      value={currentUser.email}
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">Saved Address</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  {profileSaved ? (
                    <span className="text-xs font-medium text-emerald-700">Profile saved</span>
                  ) : (
                    <span className="text-xs text-slate-400">Stored locally on this device</span>
                  )}
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
