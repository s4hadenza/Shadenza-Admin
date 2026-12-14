import { useAdmin } from "../context/AdminContext";

export default function SettingsPage() {
  const { settings, dataError, refreshAdminData, updatePlatformSettings } = useAdmin();

  const toggles = [
    {
      key: "studentRegistrationOpen",
      title: "Student Registration",
      desc: "Allow new students to register accounts on SHADENZA.",
      locked: false,
    },
    {
      key: "organizationRegistrationOpen",
      title: "Organization Registration",
      desc: "Always open with mandatory admin verification before publishing.",
      locked: true,
      lockedLabel: "ENFORCED",
    },
    {
      key: "autoRequireInternshipReview",
      title: "Mandatory Internship Moderation",
      desc: "Admin approval is always required by backend policy before internships go live.",
      locked: true,
      lockedLabel: "ENFORCED",
    },
    {
      key: "jobsModuleEnabled",
      title: "Jobs Module",
      desc: "Coming Soon — locked until Phase 2 launch.",
      locked: true,
      lockedLabel: "COMING SOON",
    },
    {
      key: "freelanceModuleEnabled",
      title: "Freelance Module",
      desc: "Coming Soon — locked until Phase 2 launch.",
      locked: true,
      lockedLabel: "COMING SOON",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Platform Settings
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Administrative controls for registrations, moderation, and module availability
        </p>
      </div>

      {dataError && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <span>{dataError}</span>
          <button type="button" onClick={refreshAdminData} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      <div className="admin-card divide-y divide-slate-100">
        {toggles.map((item) => {
          const enabled = Boolean(settings[item.key]);
          return (
            <div
              key={item.key}
              className="flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{item.desc}</p>
              </div>
              <button
                type="button"
                disabled={item.locked}
                onClick={() => updatePlatformSettings({ [item.key]: !enabled })}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors disabled:opacity-50 ${
                  enabled
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {item.locked ? item.lockedLabel || "LOCKED" : enabled ? "ON" : "OFF"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
