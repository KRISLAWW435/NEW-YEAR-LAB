import { Code2, Palette, X } from 'lucide-react';
import { GAME_LAYER_GUIDE, LESSON_SCHEDULE } from '../lib/curriculum';

interface LessonScenarioModalProps {
  open: boolean;
  onClose: () => void;
}

export function LessonScenarioModal({ open, onClose }: LessonScenarioModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#182834]/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scenario-modal-title"
    >
      <div className="w-full max-w-[900px] max-h-[90vh] flex flex-col rounded-2xl border border-[#D0E1EC] bg-white shadow-xl overflow-hidden animate-lab-pop">
        <div className="flex items-center justify-between gap-4 border-b border-[#E1ECF2] bg-[#F4F9FC] px-6 py-4">
          <div>
            <h2 id="scenario-modal-title" className="font-display text-[20px] font-bold text-[#182834]">
              Как устроен урок и как связаны дизайнер с разработчиком
            </h2>
            <p className="text-[13px] text-[#546775]">
              Вы собираете одну игру «Ловец подарков» на двоих: 4 картинки + логика на Python
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть сценарий"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D0E1EC] bg-white text-[#182834] hover:bg-[#E1EFF6] cursor-pointer"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#D0E1EC] bg-[#F8FBFD] p-4 space-y-2">
              <div className="inline-flex items-center gap-1.5 font-display text-[15px] font-bold text-[#182834]">
                <Palette className="h-4 w-4 text-[#D99E00]" aria-hidden="true" />
                Роль Дизайнера (визуал)
              </div>
              <p className="text-[13px] text-[#546775] leading-relaxed">
                Создаёт 4 картинки игры (фон, героя, подарок, льдинку) в нейросети, вырезает фон у
                персонажей в Photoroom, проверяет всё прямо здесь на сайте, а затем скачивает пакет
                и выкладывает в общий профиль Figma.
              </p>
            </div>

            <div className="rounded-xl border border-[#D0E1EC] bg-[#F8FBFD] p-4 space-y-2">
              <div className="inline-flex items-center gap-1.5 font-display text-[15px] font-bold text-[#182834]">
                <Code2 className="h-4 w-4 text-[#048085]" aria-hidden="true" />
                Роль Разработчика (код Python)
              </div>
              <p className="text-[13px] text-[#546775] leading-relaxed">
                Шаг за шагом сначала разбирает примеры с картинками, затем пишет код на Python:
                настройки игры, условия поимки подарка/льдинки и финал. После этого подключает 4
                файла партнёра из Figma!
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-display text-[16px] font-bold text-[#182834]">
              Зачем нужна каждая картинка при обмене:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {GAME_LAYER_GUIDE.map((layer) => (
                <div
                  key={layer.key}
                  className="rounded-xl border border-[#DCE8F0] bg-white p-3 text-[13px] space-y-1"
                >
                  <p className="font-bold text-[#182834]">{layer.title}</p>
                  <p className="text-[#546775]">{layer.exchangeGoal}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-display text-[16px] font-bold text-[#182834]">
              План на 60 минут:
            </h3>
            <div className="space-y-2.5">
              {LESSON_SCHEDULE.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#D0E1EC] bg-[#F4F9FC] p-3.5 text-[13px] space-y-1"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#048085]">{item.time}</span>
                    <span className="font-bold text-[#182834]">{item.title}</span>
                  </div>
                  <p className="text-[#546775]">{item.syncNote}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
