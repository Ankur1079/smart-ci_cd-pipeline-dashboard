import { tutorialSteps, TutorialSection } from "./tutorialData";

interface Props {
  activeTutorialSection: TutorialSection;
  setActiveTutorialSection: (section: TutorialSection) => void;
}

export default function TutorialSidebar({
  activeTutorialSection,
  setActiveTutorialSection,
}: Props) {
  return (
    <div className="md:col-span-4 space-y-1.5">
      <h3 className="text-xs font-extrabold text-white-400 uppercase tracking-widest px-3 mb-2">
        Project Architecture Steps
      </h3>

      {tutorialSteps.map((step) => {
        const Icon = step.icon;

        return (
          <button
            key={step.id}
            onClick={() => setActiveTutorialSection(step.id)}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTutorialSection === step.id
                ? "bg-indigo-600 text-white shadow-md"
                : "text-gray-400 hover:text-gray-200 hover:bg-slate-900/60"
            }`}
          >
            <Icon className="h-4 w-4" />
            {step.title}
          </button>
        );
      })}
    </div>
  );
}