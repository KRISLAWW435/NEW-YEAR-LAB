import { useState } from 'react';
import { ArrowRight, BookOpen, Code2, Lock, Palette, RotateCcw } from 'lucide-react';
import { getRoleLabel } from '../lib/storage';
import type { LabProfile, Role } from '../types/lab';
import { FestiveGarlandLine, FestiveTreeMark, WinterBackdrop } from './WinterBackdrop';

interface EntryScreenProps {
  existingProfile: LabProfile | null;
  onEnter: (profile: LabProfile) => void;
  onContinue: () => void;
  onResetAll: () => void;
  onOpenScenario: () => void;
  onOpenMentor: () => void;
}

export function EntryScreen({
  existingProfile,
  onEnter,
  onContinue,
  onResetAll,
  onOpenScenario,
  onOpenMentor,
}: EntryScreenProps) {
  const [name, setName] = useState(existingProfile?.name ?? '');
  const [role, setRole] = useState<Role>(existingProfile?.role ?? 'developer');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Напиши своё имя или никнейм.');
      return;
    }
    setError('');
    onEnter({
      name: trimmed,
      role,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="relative min-h-screen winter-studio-bg flex flex-col">
      <WinterBackdrop />
      <FestiveGarlandLine />

      <header className="relative z-10 w-full max-w-[1200px] mx-auto px-6 py-5 flex items-center justify-between gap-6">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <FestiveTreeMark className="h-8 w-8" />
          <span className="font-display text-lg font-bold tracking-tight text-[#182834]">
            NEW YEAR LAB
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenScenario}
            className="inline-flex items-center gap-2 rounded-lg border border-[#D0E1EC] bg-white/90 px-3.5 py-2 text-[14px] font-semibold text-[#182834] hover:bg-[#E1EFF6] transition-colors whitespace-nowrap cursor-pointer"
          >
            <BookOpen className="h-4 w-4 text-[#048085]" aria-hidden="true" />
            Как устроен урок
          </button>
          <button
            type="button"
            onClick={onOpenMentor}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0E1EC] bg-white/80 px-3 py-2 text-[13px] font-medium text-[#546775] hover:text-[#182834] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Наставнику
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-[1200px] mx-auto px-6 pb-12 pt-2 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-sm font-semibold text-[#048085]">
                Новогодняя студия игр · 60 минут
              </p>
              <h1 className="text-[34px] lg:text-[42px] leading-[1.08] font-bold tracking-tight text-[#182834]">
                Соберите новогоднюю игру в паре!
              </h1>
              <p className="text-[16px] leading-relaxed text-[#546775] max-w-[42ch]">
                Дизайнер делает 4 картинки, а разработчик собирает правила на Python короткими шагами.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#D0E1EC] bg-white shadow-sm">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E1EFF6]">
                <img
                  src="/src/assets/images/winter_tech_studio_1798214168830.jpg"
                  alt="Новогодняя цифровая студия с геометрической ёлкой и двумя рабочими местами"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="grid grid-cols-2 divide-x divide-[#E1ECF2] text-[13px] px-4 py-3 bg-white">
                <div className="pr-3">
                  <span className="font-semibold text-[#182834]">Дизайнер (визуал)</span>
                  <span className="block text-[#546775]">ИИ-генерация · Photoroom · Figma</span>
                </div>
                <div className="pl-3">
                  <span className="font-semibold text-[#182834]">Разработчик (код)</span>
                  <span className="block text-[#546775]">Примеры · Python · игра на HTML</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
            <div className="w-full max-w-[460px] bg-white rounded-2xl border border-[#D0E1EC] shadow-sm p-7 sm:p-8 space-y-6">
              <div className="space-y-1">
                <h2 className="text-[24px] font-bold text-[#182834]">Вход в студию</h2>
                <p className="text-[14px] text-[#546775]">
                  Напиши имя и выбери свою роль, чтобы начать пошаговое обучение.
                </p>
              </div>

              {existingProfile && (
                <div className="rounded-xl bg-[#E1EFF6] p-4 space-y-3">
                  <p className="text-sm text-[#182834]">
                    Уже в работе: <span className="font-semibold">{existingProfile.name}</span> ·{' '}
                    <span className="text-[#048085] font-medium">
                      {getRoleLabel(existingProfile.role)}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onContinue}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#182834] px-4 py-2 text-sm font-semibold text-white hover:bg-[#101C24] cursor-pointer"
                    >
                      Продолжить
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={onResetAll}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#D0E1EC] px-3.5 py-2 text-sm font-medium text-[#546775] hover:text-[#182834] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Начать заново
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor="lab-name" className="block text-sm font-semibold text-[#182834]">
                    Твоё имя
                  </label>
                  <input
                    id="lab-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Например, Артём или Мила"
                    maxLength={28}
                    className="w-full rounded-xl border border-[#D0E1EC] bg-[#F4F9FC] px-4 py-3 text-[16px] text-[#182834] placeholder:text-[#7A8D9B] focus:border-[#06B8BE] focus:bg-white transition-colors"
                  />
                  {error && <p className="text-sm font-medium text-[#B42318]">{error}</p>}
                </div>

                <div className="space-y-2">
                  <span className="block text-sm font-semibold text-[#182834]">Твоя роль в паре</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('developer')}
                      className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                        role === 'developer'
                          ? 'border-[#06B8BE] bg-[#E1EFF6]/85 text-[#182834]'
                          : 'border-[#D0E1EC] bg-white text-[#546775] hover:border-[#B5CEDC]'
                      }`}
                    >
                      <span
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${
                          role === 'developer'
                            ? 'bg-[#06B8BE] text-white'
                            : 'bg-[#EDF5FA] text-[#182834]'
                        }`}
                      >
                        <Code2 className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-display text-[15px] font-semibold text-[#182834]">
                        Разработчик
                      </span>
                      <span className="text-[13px] text-[#546775] leading-snug">
                        Пишу правила игры на Python по шагам
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRole('designer')}
                      className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                        role === 'designer'
                          ? 'border-[#06B8BE] bg-[#E1EFF6]/85 text-[#182834]'
                          : 'border-[#D0E1EC] bg-white text-[#546775] hover:border-[#B5CEDC]'
                      }`}
                    >
                      <span
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${
                          role === 'designer'
                            ? 'bg-[#F4C914] text-[#182834]'
                            : 'bg-[#EDF5FA] text-[#182834]'
                        }`}
                      >
                        <Palette className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-display text-[15px] font-semibold text-[#182834]">
                        Дизайнер
                      </span>
                      <span className="text-[13px] text-[#546775] leading-snug">
                        Создаю фон, героя и предметы игры
                      </span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#06B8BE] px-5 py-3.5 text-[16px] font-semibold text-[#10262B] hover:bg-[#05A1A6] transition-colors cursor-pointer"
                >
                  Начать шаг за шагом
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
