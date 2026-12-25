import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Lock } from 'lucide-react';
import { DesignerWorkspace } from './components/DesignerWorkspace';
import { DeveloperWorkspace } from './components/DeveloperWorkspace';
import { EntryScreen } from './components/EntryScreen';
import { LessonScenarioModal } from './components/LessonScenarioModal';
import { MentorSecretModal } from './components/MentorSecretModal';
import { FestiveGarlandLine, FestiveTreeMark, WinterBackdrop } from './components/WinterBackdrop';
import { DESIGNER_STEPS, DEVELOPER_STEPS } from './lib/curriculum';
import {
  clearLabState,
  createDefaultState,
  getRoleLabel,
  loadLabState,
  saveLabState,
} from './lib/storage';
import type {
  DesignerState,
  DesignerStepId,
  DeveloperState,
  DeveloperStepId,
  GameAssetKey,
  LabProfile,
  LabState,
  PythonTopicId,
  ReflectionState,
} from './types/lab';

export default function App() {
  const [state, setState] = useState<LabState>(() => loadLabState());
  const [showEntry, setShowEntry] = useState<boolean>(() => !loadLabState().profile);
  const [scenarioOpen, setScenarioOpen] = useState(false);
  const [mentorOpen, setMentorOpen] = useState(false);
  const [mentorUnlocked, setMentorUnlocked] = useState(false);

  useEffect(() => {
    saveLabState(state);
  }, [state]);

  const profile = state.profile;
  const role = profile?.role ?? 'developer';

  const handleEnter = (newProfile: LabProfile) => {
    setState((prev) => ({
      ...prev,
      profile: newProfile,
    }));
    setShowEntry(false);
  };

  const handleResetAll = () => {
    clearLabState();
    setState(createDefaultState());
    setShowEntry(true);
  };

  const goDesignerStep = (step: DesignerStepId) => {
    setState((prev) => ({ ...prev, designerStep: step }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const completeDesignerStepAndNext = (step: DesignerStepId) => {
    setState((prev) => {
      const done = prev.completedDesignerSteps.includes(step)
        ? prev.completedDesignerSteps
        : [...prev.completedDesignerSteps, step];
      const next = Math.min(6, step + 1) as DesignerStepId;
      return { ...prev, completedDesignerSteps: done, designerStep: next };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goDeveloperStep = (step: DeveloperStepId) => {
    setState((prev) => ({ ...prev, developerStep: step }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const completeDeveloperStepAndNext = (step: DeveloperStepId) => {
    setState((prev) => {
      const done = prev.completedDeveloperSteps.includes(step)
        ? prev.completedDeveloperSteps
        : [...prev.completedDeveloperSteps, step];
      const next = Math.min(7, step + 1) as DeveloperStepId;
      return { ...prev, completedDeveloperSteps: done, developerStep: next };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateDesigner = (patch: Partial<DesignerState>) => {
    setState((prev) => ({ ...prev, designer: { ...prev.designer, ...patch } }));
  };

  const updateDesignerAsset = (
    key: GameAssetKey,
    patch: Partial<DesignerState['assets'][GameAssetKey]>,
  ) => {
    setState((prev) => ({
      ...prev,
      designer: {
        ...prev.designer,
        assets: {
          ...prev.designer.assets,
          [key]: { ...prev.designer.assets[key], ...patch },
        },
      },
    }));
  };

  const updateDesignerHud = (patch: Partial<DesignerState['hudStyle']>) => {
    setState((prev) => ({
      ...prev,
      designer: { ...prev.designer, hudStyle: { ...prev.designer.hudStyle, ...patch } },
    }));
  };

  const updateDeveloper = (patch: Partial<DeveloperState>) => {
    setState((prev) => ({ ...prev, developer: { ...prev.developer, ...patch } }));
  };

  const updateTopicCode = (topicId: PythonTopicId, code: string) => {
    setState((prev) => ({
      ...prev,
      developer: {
        ...prev.developer,
        topicCode: { ...prev.developer.topicCode, [topicId]: code },
      },
    }));
  };

  const updateDeveloperAsset = (
    key: GameAssetKey,
    patch: Partial<DeveloperState['assets'][GameAssetKey]>,
  ) => {
    setState((prev) => ({
      ...prev,
      developer: {
        ...prev.developer,
        assets: {
          ...prev.developer.assets,
          [key]: { ...prev.developer.assets[key], ...patch },
        },
      },
    }));
  };

  const updateReflection = (patch: Partial<ReflectionState>) => {
    setState((prev) => ({ ...prev, reflection: { ...prev.reflection, ...patch } }));
  };

  const stepsList = role === 'designer' ? DESIGNER_STEPS : DEVELOPER_STEPS;
  const activeStepId = role === 'designer' ? state.designerStep : state.developerStep;
  const completedSteps =
    role === 'designer' ? state.completedDesignerSteps : state.completedDeveloperSteps;
  const progressPercent = Math.round((completedSteps.length / stepsList.length) * 100);
  const xpEarned = completedSteps.length * 100;
  const xpTotal = stepsList.length * 100;

  const roleLabel = profile ? getRoleLabel(profile.role) : '';

  return (
    <>
      {showEntry || !profile ? (
        <EntryScreen
          existingProfile={profile}
          onEnter={handleEnter}
          onContinue={() => setShowEntry(false)}
          onResetAll={handleResetAll}
          onOpenScenario={() => setScenarioOpen(true)}
          onOpenMentor={() => setMentorOpen(true)}
        />
      ) : (
        <div className="relative min-h-screen winter-studio-bg flex flex-col">
          <WinterBackdrop />
          <FestiveGarlandLine />

          {/* Clean 3-zone Top Bar */}
          <header className="sticky top-0 z-30 border-b border-[#D0E1EC] bg-white/95 backdrop-blur-sm">
            <div className="max-w-[1440px] mx-auto px-5 sm:px-6 h-15 flex items-center justify-between gap-8">
              <button
                type="button"
                onClick={() =>
                  role === 'designer' ? goDesignerStep(1) : goDeveloperStep(1)
                }
                className="inline-flex items-center gap-2 font-display text-[17px] font-bold tracking-tight text-[#182834] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FestiveTreeMark className="h-7 w-7" />
                NEW YEAR LAB
              </button>

              <nav className="hidden md:flex items-center gap-6 text-[14px] font-medium text-[#546775]">
                <button
                  type="button"
                  onClick={() => setScenarioOpen(true)}
                  className="inline-flex items-center gap-1.5 hover:text-[#182834] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="h-4 w-4 text-[#048085]" aria-hidden="true" />
                  Как устроен урок
                </button>
                <button
                  type="button"
                  onClick={() => setMentorOpen(true)}
                  className="inline-flex items-center gap-1.5 hover:text-[#182834] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Наставнику
                </button>
              </nav>

              <button
                type="button"
                onClick={() => setShowEntry(true)}
                className="rounded-lg border border-[#D0E1EC] bg-[#F4F9FC] px-3.5 py-2 text-[13px] font-semibold text-[#182834] hover:bg-[#E1EFF6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Сменить профиль
              </button>
            </div>
          </header>

          {/* Clean Duolingo Mission Progress Strip */}
          <div className="relative z-10 border-b border-[#DCE8F0] bg-white/90 backdrop-blur-xs">
            <div className="max-w-[980px] mx-auto px-4 sm:px-6 py-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3 text-[13.5px]">
                <div className="flex items-center gap-2 text-[#546775]">
                  <span className="font-extrabold text-[#182834]">{profile.name}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-[#048085]">{roleLabel}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 rounded-xl bg-[#FDF5CC] border border-[#F4C914] px-2.5 py-0.5 text-[12.5px] font-extrabold text-[#9A6700] tabular-nums">
                    ⭐ {xpEarned} / {xpTotal} XP
                  </span>
                  <div className="w-24 h-3 rounded-full bg-[#E1EFF6] overflow-hidden" aria-hidden="true">
                    <div
                      className="h-full bg-[#06B8BE] transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {stepsList.map((s) => {
                  const active = s.id === activeStepId;
                  const done = completedSteps.includes(s.id as never);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        role === 'designer'
                          ? goDesignerStep(s.id as DesignerStepId)
                          : goDeveloperStep(s.id as DeveloperStepId)
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl border-b-2 px-3 py-1.5 text-[12.5px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'border-[#101C24] bg-[#182834] text-white'
                          : done
                            ? 'border-[#06B8BE]/40 bg-[#E1EFF6] text-[#048085] hover:bg-[#CFE6F1]'
                            : 'border-transparent bg-[#F4F9FC] text-[#546775] hover:text-[#182834]'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                      ) : (
                        <span aria-hidden="true">{s.badgeEmoji}</span>
                      )}
                      <span>{s.shortTitle}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Spacious Centered Duolingo Stage */}
          <main className="relative z-10 flex-1 max-w-[1060px] w-full mx-auto px-4 sm:px-6 py-6">
            <section className="min-w-0">
              {role === 'designer' ? (
                <DesignerWorkspace
                  step={state.designerStep}
                  profile={profile}
                  designer={state.designer}
                  sharedRules={state.developer.rules}
                  reflection={state.reflection}
                  onGoStep={goDesignerStep}
                  onCompleteStepAndNext={completeDesignerStepAndNext}
                  onUpdateDesigner={updateDesigner}
                  onUpdateAsset={updateDesignerAsset}
                  onUpdateHud={updateDesignerHud}
                  onUpdateReflection={updateReflection}
                />
              ) : (
                <DeveloperWorkspace
                  step={state.developerStep}
                  profile={profile}
                  developer={state.developer}
                  reflection={state.reflection}
                  onGoStep={goDeveloperStep}
                  onCompleteStepAndNext={completeDeveloperStepAndNext}
                  onUpdateDeveloper={updateDeveloper}
                  onUpdateTopicCode={updateTopicCode}
                  onUpdateAsset={updateDeveloperAsset}
                  onUpdateReflection={updateReflection}
                />
              )}
            </section>
          </main>
        </div>
      )}

      <LessonScenarioModal open={scenarioOpen} onClose={() => setScenarioOpen(false)} />
      <MentorSecretModal
        open={mentorOpen}
        unlocked={mentorUnlocked}
        onUnlock={() => setMentorUnlocked(true)}
        onClose={() => setMentorOpen(false)}
      />
    </>
  );
}
