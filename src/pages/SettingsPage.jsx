import { useAdmin } from "../context/AdminContext";

export default function SettingsPage() {
  const { settings, updatePlatformSettings } = useAdmin();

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
      desc: "Allow new organizations to submit verification requests.",
      locked: false,
    },
    {
      key: "autoRequireInternshipReview",
      title: "Mandatory Internship Moderation",
      desc: "Require admin approval before any internship goes live.",
      locked: false,
    },
    {
      key: "jobsModuleEnabled",
      title: "Jobs Module",
      desc: "Coming Soon — locked until Phase 2 launch.",
      locked: true,
    },
    {
      key: "freelanceModuleEnabled",
      title: "Freelance Module",
      desc: "Coming Soon — locked until Phase 2 launch.",
      locked: true,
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
                {item.locked ? "COMING SOON" : enabled ? "ON" : "OFF"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
