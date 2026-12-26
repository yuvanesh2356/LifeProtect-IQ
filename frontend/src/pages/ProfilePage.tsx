import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { api } from "../services/api";
import { useDemo } from "../context/DemoContext";
import { ErrorState, LoadingState } from "../components/StateFeedback";

export function ProfilePage() {
  const { user, loadingUser, refreshUser, showToast } = useDemo();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState(32);
  const [annualIncome, setAnnualIncome] = useState(1200000);
  const [dependentsCount, setDependentsCount] = useState(2);
  const [preferredLanguage, setPreferredLanguage] = useState<"en" | "ta">("en");
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifSms, setNotifSms] = useState(true);
  const [notifWhatsapp, setNotifWhatsapp] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name);
      setPhone(user.phone);
      setAge(user.age);
      setAnnualIncome(user.annual_income);
      setDependentsCount(user.dependents_count);
      setPreferredLanguage(user.preferred_language);
      setNotifEmail(user.notification_email);
      setNotifSms(user.notification_sms);
      setNotifWhatsapp(user.notification_whatsapp);
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.updateProfile({
        full_name: fullName,
        phone,
        age: Number(age),
        annual_income: Number(annualIncome),
        dependents_count: Number(dependentsCount),
        preferred_language: preferredLanguage,
        notification_email: notifEmail,
        notification_sms: notifSms,
        notification_whatsapp: notifWhatsapp,
      });
      await refreshUser();
      showToast("Profile and notification preferences saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  if (loadingUser) return <LoadingState label="Loading profile preferences..." />;
  if (!user) return <ErrorState message="Profile unavailable" onRetry={refreshUser} />;

  return (
    <div className="space-y-6">
      <div className="card-surface p-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-teal-dark">
          Account &amp; Preferences
        </span>
        <h1 className="mt-1 text-2xl font-bold text-navy">Profile &amp; Notification Settings</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Manage your synthetic demo profile, preferred language, and PolicyPulse notification
          channels.
        </p>
      </div>

      {error && <ErrorState message={error} />}

      <form onSubmit={handleSave} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-surface space-y-4 p-6">
          <h2 className="text-base font-bold text-navy">Personal Details (Synthetic Demo)</h2>
          <div>
            <label className="mb-1 block text-xs font-medium text-navy">Full Name</label>
            <input
              type="text"
              required
              minLength={2}
              className="input-field"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-navy">Email (Read-only Demo)</label>
            <input type="email" disabled className="input-field bg-[#F5F2EA]" value={user.email} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">Phone</label>
              <input
                type="text"
                required
                className="input-field"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">Age</label>
              <input
                type="number"
                min={18}
                max={85}
                className="input-field"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">Annual Income (₹)</label>
              <input
                type="number"
                min={0}
                className="input-field"
                value={annualIncome}
                onChange={(e) => setAnnualIncome(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">Dependents</label>
              <input
                type="number"
                min={0}
                max={20}
                className="input-field"
                value={dependentsCount}
                onChange={(e) => setDependentsCount(Number(e.target.value))}
              />
            </div>
          </div>
        </div>

        <div className="card-surface flex flex-col justify-between space-y-4 p-6">
          <div className="space-y-4">
            <h2 className="text-base font-bold text-navy">Language &amp; Notifications</h2>
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">Preferred Language</label>
              <select
                className="input-field"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as "en" | "ta")}
              >
                <option value="en">English</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
            </div>

            <div className="space-y-2.5 pt-2">
              <label className="flex items-center justify-between rounded-xl border border-[#E6E3DA] p-3.5">
                <span className="text-sm font-medium text-navy">Email Reminders</span>
                <input
                  type="checkbox"
                  checked={notifEmail}
                  onChange={(e) => setNotifEmail(e.target.checked)}
                  className="h-4 w-4 accent-teal"
                />
              </label>
              <label className="flex items-center justify-between rounded-xl border border-[#E6E3DA] p-3.5">
                <span className="text-sm font-medium text-navy">SMS Due-Date Alerts</span>
                <input
                  type="checkbox"
                  checked={notifSms}
                  onChange={(e) => setNotifSms(e.target.checked)}
                  className="h-4 w-4 accent-teal"
                />
              </label>
              <label className="flex items-center justify-between rounded-xl border border-[#E6E3DA] p-3.5">
                <span className="text-sm font-medium text-navy">WhatsApp Continuity Updates</span>
                <input
                  type="checkbox"
                  checked={notifWhatsapp}
                  onChange={(e) => setNotifWhatsapp(e.target.checked)}
                  className="h-4 w-4 accent-teal"
                />
              </label>
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-full">
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Preferences"}
          </button>
        </div>
      </form>
    </div>
  );
}
