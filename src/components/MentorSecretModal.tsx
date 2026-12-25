import { useState } from 'react';
import { Check, Code2, Copy, Eye, Lock, Palette, ShieldCheck, X } from 'lucide-react';
import {
  GAME_LAYER_GUIDE,
  LESSON_SCHEDULE,
  MENTOR_PASSWORD,
  PYTHON_TOPICS,
} from '../lib/curriculum';

interface MentorSecretModalProps {
  open: boolean;
  unlocked: boolean;
  onUnlock: () => void;
  onClose: () => void;
}

export function MentorSecretModal({
  open,
  unlocked,
  onUnlock,
  onClose,
}: MentorSecretModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'python' | 'design' | 'timing'>('python');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const handleCheckPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === MENTOR_PASSWORD) {
      setError('');
      setPin('');
      onUnlock();
    } else {
      setError('Неверный пароль. Доступ только для наставника.');
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#182834]/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mentor-modal-title"
    >
      <div className="w-full max-w-[920px] max-h-[90vh] flex flex-col rounded-2xl border border-[#D0E1EC] bg-white shadow-xl overflow-hidden animate-lab-pop">
        <div className="flex items-center justify-between gap-4 border-b border-[#E1ECF2] bg-[#F4F9FC] px-6 py-4">
          <div className="flex items-center gap-2.5">
            {unlocked ? (
              <ShieldCheck className="h-5 w-5 text-[#048085]" aria-hidden="true" />
            ) : (
              <Lock className="h-5 w-5 text-[#182834]" aria-hidden="true" />
            )}
            <div>
              <h2 id="mentor-modal-title" className="font-display text-[19px] font-bold text-[#182834]">
                {unlocked ? 'Справочник наставника' : 'Режим наставника'}
              </h2>
              <p className="text-[12px] text-[#546775]">
                {unlocked
                  ? 'Эталонные решения Python, примеры дизайна и план 60-минутного урока'
                  : 'Скрытый раздел с готовыми ответами и критериями проверки'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно наставника"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D0E1EC] bg-white text-[#182834] hover:bg-[#E1EFF6] cursor-pointer"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleCheckPin} className="p-7 max-w-[400px] mx-auto w-full space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="mentor-pin" className="block text-[14px] font-semibold text-[#182834]">
                Введите пароль наставника
              </label>
              <input
                id="mentor-pin"
                type="password"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError('');
                }}
                autoFocus
                placeholder="Пароль..."
                className="w-full rounded-xl border border-[#D0E1EC] bg-[#F4F9FC] px-4 py-3 text-[16px] text-[#182834] focus:border-[#06B8BE] focus:bg-white"
              />
              {error && <p className="text-[13px] font-medium text-[#B42318]">{error}</p>}
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#182834] px-5 py-3 text-[15px] font-semibold text-white hover:bg-[#101C24] transition-colors cursor-pointer"
            >
              Открыть подсказки наставника
            </button>
          </form>
        ) : (
          <>
            <div className="px-6 pt-3 pb-3 border-b border-[#E1ECF2] flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTab('python')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-semibold cursor-pointer ${
                  tab === 'python' ? 'bg-[#182834] text-white' : 'bg-[#EDF5FA] text-[#546775]'
                }`}
              >
                <Code2 className="h-4 w-4" aria-hidden="true" />
                Эталоны кода Python
              </button>
              <button
                type="button"
                onClick={() => setTab('design')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-semibold cursor-pointer ${
                  tab === 'design' ? 'bg-[#182834] text-white' : 'bg-[#EDF5FA] text-[#546775]'
                }`}
              >
                <Palette className="h-4 w-4" aria-hidden="true" />
                Как должен выглядеть дизайн
              </button>
              <button
                type="button"
                onClick={() => setTab('timing')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-semibold cursor-pointer ${
                  tab === 'timing' ? 'bg-[#182834] text-white' : 'bg-[#EDF5FA] text-[#546775]'
                }`}
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                Тайминг 60 мин и Figma
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {tab === 'python' && (
                <div className="space-y-4">
                  <p className="text-[13px] text-[#546775]">
                    Ниже приведены готовые рабочие решения для всех тем разработчика. Вы можете
                    сверять с ними код учеников или скопировать эталон для проверки.
                  </p>
                  {PYTHON_TOPICS.map((topic) => (
                    <div
                      key={topic.id}
                      className="rounded-xl border border-[#D0E1EC] bg-[#F8FBFD] p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-[15px] font-bold text-[#182834]">
                          {topic.title} {topic.isBonus ? '(Бонус)' : ''}
                        </h3>
                        <button
                          type="button"
                          onClick={() => handleCopy(topic.id, topic.solutionCode)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0E1EC] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#182834] hover:bg-[#E1EFF6] cursor-pointer"
                        >
                          {copiedId === topic.id ? <Check className="h-3.5 w-3.5 text-[#048085]" /> : <Copy className="h-3.5 w-3.5" />}
                          {copiedId === topic.id ? 'Скопировано' : 'Копировать эталон'}
                        </button>
                      </div>
                      <p className="text-[13px] text-[#546775]">{topic.practiceGoal}</p>
                      <pre className="rounded-lg bg-[#182834] p-3.5 font-mono text-[12px] text-[#E5F2F6] overflow-x-auto leading-relaxed">
                        <code>{topic.solutionCode}</code>
                      </pre>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'design' && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-[#FDF5CC]/70 border border-[#F4C914]/70 p-4 text-[13px] text-[#182834]">
                    <strong>На что смотреть наставнику у дизайнера:</strong> главное, чтобы фон не
                    пестрил в центре, а у героя, подарка и льдинки фон был удалён через{' '}
                    <strong>Photoroom</strong> (без белых квадратов вокруг картинок).
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {GAME_LAYER_GUIDE.map((layer) => (
                      <div
                        key={layer.key}
                        className="rounded-xl border border-[#D0E1EC] bg-[#F8FBFD] p-4 space-y-2"
                      >
                        <p className="font-display text-[15px] font-bold text-[#182834]">
                          {layer.title}
                        </p>
                        <p className="text-[13px] text-[#182834]">
                          <strong>Файл:</strong> <code className="font-mono">{layer.fileName}</code>
                        </p>
                        <p className="text-[13px] text-[#546775]">
                          <strong>Зачем в игре:</strong> {layer.exchangeGoal}
                        </p>
                        <p className="text-[12px] text-[#048085] font-medium">
                          <strong>Проверка:</strong> {layer.figmaNote}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'timing' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#06B8BE] bg-[#E1EFF6]/60 p-4 text-[13px] text-[#182834] space-y-1">
                    <p className="font-bold">Как устроена работа с Figma на этом уроке:</p>
                    <p>
                      1. Сначала девочки генерируют картинки, чистят фон в Photoroom и загружают всё
                      прямо сюда на сайт (чтобы сразу проверить в игре и ничего не потерять).
                    </p>
                    <p>
                      2. На Шаге 5 они скачивают готовый ZIP-набор с понятными именами файлов и
                      выкладывают его в учебный профиль Figma — оттуда файлы забирает разработчик.
                    </p>
                  </div>

                  {LESSON_SCHEDULE.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[#D0E1EC] bg-[#F8FBFD] p-4 space-y-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[12px] font-bold text-[#048085]">
                          {item.time}
                        </span>
                        <h3 className="font-display text-[15px] font-bold text-[#182834]">
                          {item.title}
                        </h3>
                      </div>
                      <p className="text-[13px] text-[#546775]">
                        <strong className="text-[#182834]">Дизайнер:</strong> {item.designerTask}
                      </p>
                      <p className="text-[13px] text-[#546775]">
                        <strong className="text-[#182834]">Разработчик:</strong> {item.developerTask}
                      </p>
                      <p className="text-[12px] font-medium text-[#048085]">{item.syncNote}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
