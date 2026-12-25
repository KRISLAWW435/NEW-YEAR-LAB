import type {
  DesignerStepId,
  DeveloperStepId,
  DiagnosticOption,
  GameAssetKey,
  HintSet,
  PythonTopicId,
} from '../types/lab';

export const MENTOR_PASSWORD = '17';
export const PHOTOROOM_URL = 'https://www.photoroom.com/ru/tools/background-remover';

export interface StepMeta<T extends number> {
  id: T;
  badgeEmoji: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  whatWeLearnTitle: string;
  whatWeLearnBody: string;
  whatWeLearnExample: string;
  taskEssence: string;
  whyForGame: string;
  hints: HintSet;
}

export const DESIGNER_STEPS: StepMeta<DesignerStepId>[] = [
  {
    id: 1,
    badgeEmoji: '🎄',
    shortTitle: '1. Слои игры',
    title: 'Миссия 1. Из чего состоит наша игра?',
    subtitle: 'Разбери 4 картинки, из которых строится «Ловец подарков».',
    whatWeLearnTitle: 'Что изучаем: Что такое игровые слои?',
    whatWeLearnBody:
      'Любая 2D-игра устроена как бутерброд из прозрачных плёнок. Сзади лежит неподвижный фон, а поверх него двигаются герой, подарки и препятствия.',
    whatWeLearnExample: 'Фон (сплошной) + Герой (PNG без фона) + Подарок (PNG без фона) + Льдинка (PNG без фона)',
    taskEssence:
      'Нажми на все 4 карточки слоёв ниже и посмотри на живой экран справа, чтобы понять свою задачу.',
    whyForGame:
      'Программист ждёт от тебя 4 отдельные картинки. Если слепить всё в одну картинку, герой не сможет бегать, а подарки не будут падать.',
    hints: {
      direction: 'Игра «Ловец подарков» собирается из 4 слоёв: фон + герой + подарок + препятствие.',
      specific: 'Нажми на карточки слоёв ниже, чтобы увидеть роль каждого файла.',
      exampleText: 'Нажми «Далее», когда изучишь все 4 слоя.',
      errorAnalysis: 'Фон — сплошной, а герой и предметы — PNG на прозрачном фоне.',
    },
  },
  {
    id: 2,
    badgeEmoji: '❄️',
    shortTitle: '2. Фон арены',
    title: 'Миссия 2. Создаём зимний фон сцены',
    subtitle: 'Сгенерируй спокойный новогодний фон по готовому заданию для нейросети.',
    whatWeLearnTitle: 'Что изучаем: Что такое промпт и правила игрового фона?',
    whatWeLearnBody:
      'Промпт — это точное текстовое задание для нейросети. В игровом фоне главное правило — оставить центр неба спокойным, без лишних деталей и текста.',
    whatWeLearnExample: 'Хороший фон: ёлки и гирлянды по краям, чистое небо в центре (чтобы подарки не терялись).',
    taskEssence:
      'Выбери тему оформления, скопируй промпт для нейросети и загрузи готовый фон (или выбери фон студии).',
    whyForGame:
      'Если фон будет слишком пёстрым в центре, игрок просто не увидит падающие подарки и льдинки.',
    hints: {
      direction: 'Центр фона должен быть спокойным.',
      specific: 'Скопируй промпт, сгенерируй фон и загрузи его (или нажми «Взять фон студии»).',
      exampleText: 'На фоне не должно быть героев и букв.',
      errorAnalysis: 'Если фон слишком яркий — переключись на более спокойный стиль.',
    },
  },
  {
    id: 3,
    badgeEmoji: '⛄',
    shortTitle: '3. Герой',
    title: 'Миссия 3. Главный герой без белого фона',
    subtitle: 'Создай персонажа-ловца и сделай вокруг него прозрачный фон в Photoroom.',
    whatWeLearnTitle: 'Что изучаем: Что такое прозрачный PNG (спрайт)?',
    whatWeLearnBody:
      'Нейросеть обычно рисует героя на белом квадрате. Формат PNG после вырезки фона в Photoroom делает квадрат вокруг персонажа прозрачным, как стекло.',
    whatWeLearnExample: 'Картинка на белом квадрате ❌  →  Прозрачный PNG после Photoroom ✅',
    taskEssence:
      'Сгенерируй персонажа на белом фоне, удали фон через Photoroom, загрузи PNG сюда и подвигай героя стрелками.',
    whyForGame:
      'Без прозрачного фона по твоему зимнему лесу будет ездить не снеговик с санками, а большой белый прямоугольник.',
    hints: {
      direction: 'Убери белый квадрат вокруг героя через Photoroom.',
      specific: '1) Сгенерируй героя. 2) Вырежи фон в Photoroom. 3) Загрузи PNG сюда.',
      exampleText: 'Подвигай героя стрелками на экране справа.',
      errorAnalysis: 'Если виден белый прямоугольник — прогони картинку через Photoroom ещё раз.',
    },
  },
  {
    id: 4,
    badgeEmoji: '🎁',
    shortTitle: '4. Предметы',
    title: 'Миссия 4. Подарок (+очки) и Льдинка (-жизнь)',
    subtitle: 'Подготовь два падающих предмета, чтобы их невозможно было перепутать.',
    whatWeLearnTitle: 'Что изучаем: Визуальный контраст в играх («хорошо» vs «опасно»)',
    whatWeLearnBody:
      'Во время игры предметы падают быстро. Игрок должен за полсекунды отличать полезный бонус от опасности по цвету и форме.',
    whatWeLearnExample: 'Подарок (+10 очков): тёплый, яркий, с лентой   |   Льдинка (-1 жизнь): холодная, колючая',
    taskEssence:
      'Сгенерируй подарок и льдинку, вырежи им фон в Photoroom и загрузи оба прозрачных PNG в слоты.',
    whyForGame:
      'Если оба предмета будут похожими по цвету, игрок будет путаться и случайно терять жизни.',
    hints: {
      direction: 'Подарок и препятствие должны сильно отличаться по цвету и форме.',
      specific: 'Сделай обе картинки, убери им фон в Photoroom и загрузи сюда.',
      exampleText: 'Проверь падение предметов в окне справа.',
      errorAnalysis: 'Загрузи оба PNG или оставь спрайты студии для теста.',
    },
  },
  {
    id: 5,
    badgeEmoji: '🎨',
    shortTitle: '5. Обмен и Figma',
    title: 'Миссия 5. Цвета счёта и передача в Figma',
    subtitle: 'Настрой читаемость текста сверху и передай 4 готовых файла программисту.',
    whatWeLearnTitle: 'Что изучаем: Контраст интерфейса (HUD) и командный обмен файлами',
    whatWeLearnBody:
      'HUD — это верхняя полоска со счётом и сердечками. Цифры должны чётко читаться поверх фона (для этого включают подложку). Команде файлы всегда передают в PNG с понятными именами.',
    whatWeLearnExample: 'game_background.png · hero.png · gift.png · obstacle.png + Код стиля (NYL:...)',
    taskEssence:
      'Подбери контрастные цвета для счёта, скачай ZIP с 4 файлами, выложи их в Figma и передай партнёру.',
    whyForGame:
      'На этом шаге твоя графика соединяется с кодом программиста — без передачи файлов ваша игра не объединится.',
    hints: {
      direction: 'Проверь читаемость счёта и скачай архив из 4 PNG.',
      specific: 'Выложи 4 PNG в Figma и передай партнёру Код стиля.',
      exampleText: 'Отметь галочку подтверждения после передачи.',
      errorAnalysis: 'Если цифры плохо видны — включи тёмную подложку под счёт.',
    },
  },
  {
    id: 6,
    badgeEmoji: '🚀',
    shortTitle: '6. Финал',
    title: 'Миссия 6. Играем на своём дизайне!',
    subtitle: 'Проведи финальный тест игры и сохрани проект на память.',
    whatWeLearnTitle: 'Что изучаем: Что такое игровой плейтест?',
    whatWeLearnBody:
      'Плейтест — это проверка готовой игры глазами обычного игрока до показа другим. Мы смотрим, удобно ли играть и всё ли хорошо видно в движении.',
    whatWeLearnExample: 'Запусти раунд → Поймай подарки → Скачай игру HTML на память',
    taskEssence:
      'Нажми «Запустить игру», сыграй один раунд на своём дизайне, скачай файл игры и отметь свои успехи.',
    whyForGame:
      'Так ты сама убедишься, что твоя графика отлично смотрится в настоящей быстрой игре.',
    hints: {
      direction: 'Сыграй раунд и скачай итоговый HTML.',
      specific: 'Нажми «Запустить игру», затем скачай файл и выбери теги итога.',
      exampleText: 'Покажи игру классу!',
      errorAnalysis: 'Проверь, что файл HTML скачался.',
    },
  },
];

export const DEVELOPER_STEPS: StepMeta<DeveloperStepId>[] = [
  {
    id: 1,
    badgeEmoji: '🎄',
    shortTitle: '1. Старт',
    title: 'Миссия 1. Как устроена наша игра?',
    subtitle: 'Поиграй 10 секунд в тестовую версию, чтобы увидеть, чем управляет код.',
    whatWeLearnTitle: 'Что изучаем: Из чего состоит программа-игра?',
    whatWeLearnBody:
      'Любая игра держится на двух частях: картинки (их готовит дизайнер) и правила на языке Python (их создаёшь ты). Без правил картинки просто висят на экране и ничего не делают.',
    whatWeLearnExample: 'Картинки (дизайнер) + Правила на Python (ты) = Живая игра «Ловец подарков»',
    taskEssence:
      'Нажми «Запустить игру» на экране справа, поймай 2–3 подарка и посмотри на очки и сердечки сверху.',
    whyForGame:
      'Ты увидишь, за какие 3 вещи в этой игре отвечает код: настройки старта, столкновения с предметами и условия победы.',
    hints: {
      direction: 'Дизайнер готовит картинки, а код на Python управляет правилами.',
      specific: 'Запусти игру справа и посмотри на счёт и сердечки.',
      exampleText: 'Нажми «Далее», чтобы открыть пульт настроек.',
      errorAnalysis: 'Всё разбираем по порядку с самых основ.',
    },
  },
  {
    id: 2,
    badgeEmoji: '⚙️',
    shortTitle: '2. Переменные',
    title: 'Миссия 2. Переменные — пульт настроек игры',
    subtitle: 'Настрой 4 параметра на пульте и посмотри, как они превращаются в код Python.',
    whatWeLearnTitle: 'Что изучаем: Что такое переменная в Python?',
    whatWeLearnBody:
      'Переменная — это подписанная коробочка в памяти компьютера. Слева пишут имя коробки (например, lives), знак «=» кладёт внутрь значение (3). Важно: слова всегда берём в кавычки "...", а числа пишем без кавычек, чтобы компьютер умел их считать!',
    whatWeLearnExample: 'title = "Снежный рывок" (текст в кавычках)   |   lives = 3, speed = 6, target = 50 (числа)',
    taskEssence:
      'По очереди настрой карточки ① → ② → ③ → ④ на пульте слева, а затем ответь на 1 короткий вопрос ⑤.',
    whyForGame:
      'Без этих переменных игра не знает своего названия, сколько у игрока жизней, с какой скоростью бегать и при каком счёте побеждать.',
    hints: {
      direction: 'Переменная хранит число или текст для игры.',
      specific: 'Настрой все 4 карточки и ответь на мини-проверку.',
      exampleCode: 'title = "Снежный рывок"\nlives = 3\nspeed = 7\ntarget = 50',
      exampleText: 'Код пишется сам справа под игрой!',
      errorAnalysis: 'Текст пишем в кавычках "...", числа — без кавычек.',
    },
  },
  {
    id: 3,
    badgeEmoji: '🎁',
    shortTitle: '3. Если / Иначе',
    title: 'Миссия 3. Условие if / elif — Подарок и Льдинка',
    subtitle: 'Научи игру отличать полезный подарок от опасной льдинки.',
    whatWeLearnTitle: 'Что изучаем: Что такое условие if / elif (ветвление)?',
    whatWeLearnBody:
      'Это развилка в программе, как светофор. Команда if («если») проверяет первое событие, а elif («иначе если») — другое. Два знака равно «==» спрашивают «это точно подарок?», двоеточие «:» открывает действие, а отступ 4 пробела (Tab) показывает, что делать внутри.',
    whatWeLearnExample: 'if item == "gift":  →  score = score + 10   |   elif item == "ice":  →  lives = lives - 1',
    taskEssence:
      'На Шаге А разбери пример с переводом каждой строчки на русский, а на Шаге Б вставь/допиши код и нажми «Запустить и проверить».',
    whyForGame:
      'Сейчас предметы просто пролетают мимо! Без этого условия герой не получает очки за подарки и не теряет сердца от льдинок.',
    hints: {
      direction: 'Условие if проверяет, какой предмет поймал герой.',
      specific: 'Нажми «Вставить шаблон кода» и «Запустить и проверить».',
      exampleCode: 'if item == "gift":\n    score = score + 10\nelif item == "ice":\n    lives = lives - 1',
      exampleText: 'Система проверит твой код сразу на подарке и льдинке.',
      errorAnalysis: 'Проверь двоеточие «:» и 4 пробела перед строкой действия.',
    },
  },
  {
    id: 4,
    badgeEmoji: '🏆',
    shortTitle: '4. Победа/Конец',
    title: 'Миссия 4. Когда победа, а когда проигрыш?',
    subtitle: 'Задай две границы раунда с помощью сравнения чисел.',
    whatWeLearnTitle: 'Что изучаем: Знаки сравнения >=, <= и ветка else («иначе»)',
    whatWeLearnBody:
      'Каждый миг игры компьютер сравнивает очки с целью и жизни с нулём. Знак >= значит «больше или равно» (очки догнали цель — победа!), <= значит «меньше или равно» (жизней 0 или меньше — проигрыш!). А слово else («иначе») говорит: «раунд ещё продолжается».',
    whatWeLearnExample: 'if score >= target: → "win"   |   elif lives <= 0: → "lose"   |   else: → "play"',
    taskEssence:
      'Изучи пример построчно на Шаге А, затем на Шаге Б запусти проверку условий победы и проигрыша в Python.',
    whyForGame:
      'Без этих границ игра никогда не закончится — ни экран победы, ни экран проигрыша не появятся.',
    hints: {
      direction: 'Используй >= и <=, чтобы определить статус раунда.',
      specific: 'Нажми «Вставить шаблон кода» на Шаге Б и проверь запуск.',
      exampleCode: 'if score >= target:\n    status = "win"\nelif lives <= 0:\n    status = "lose"\nelse:\n    status = "play"',
      exampleText: 'Автотест проверит оба исхода: и победу, и проигрыш.',
      errorAnalysis: 'Пиши "win", "lose" и "play" маленькими английскими буквами в кавычках.',
    },
  },
  {
    id: 5,
    badgeEmoji: '🖼️',
    shortTitle: '5. Картинки',
    title: 'Миссия 5. Подключаем графику от дизайнера!',
    subtitle: 'Объедини свой рабочий код Python с картинками партнёра из Figma.',
    whatWeLearnTitle: 'Что изучаем: Как код и арт собираются в одну игру?',
    whatWeLearnBody:
      'В реальных игровых командах программист пишет логику, а художник делает 4 слоя графики (фон, героя, подарок и преграду). Когда файлы подключаются, вся игра моментально преображается, а твои правила продолжают работать!',
    whatWeLearnExample: 'Твой Python-код + 4 файла PNG от дизайнера = Авторская игра вашей пары',
    taskEssence:
      'Загрузи 4 PNG партнёра из Figma в карточки слева (или выбери готовый арт-пак студии внизу, если работаешь один).',
    whyForGame:
      'Твой игровой движок получит настоящий новогодний стиль и уникального героя вместо стандартных фигур.',
    hints: {
      direction: 'Каждый слот отвечает за свой слой картинки.',
      specific: 'Загрузи 4 PNG партнёра или выбери один из 3 стилей студии.',
      exampleText: 'Если дизайнер дал Код стиля (NYL:...), вставь его в поле.',
      errorAnalysis: 'Убедись, что у спрайтов прозрачный фон.',
    },
  },
  {
    id: 6,
    badgeEmoji: '🎮',
    shortTitle: '6. Тест игры',
    title: 'Миссия 6. Живой тест игры + бонусы',
    subtitle: 'Сыграй 2 полных раунда и проверь, комфортно ли настроена скорость.',
    whatWeLearnTitle: 'Что изучаем: Что такое игровой баланс и тестирование?',
    whatWeLearnBody:
      'Даже идеальный код проверяют настоящей игрой: успевает ли игрок поймать подарки, не слишком ли быстро падают льдинки? При желании можно дописать бонусы — например, двойные очки (комбо) или случайные победные фразы (random).',
    whatWeLearnExample: 'Сыграй 2 раунда до конца → Записи появятся в журнале → Попробуй бонусы (по желанию)',
    taskEssence:
      'Нажми «Запустить игру» слева и доиграй 2 быстрых раунда (до победы или проигрыша), чтобы заполнить журнал тестов.',
    whyForGame:
      'Тест помогает убедиться перед показом классу, что игра работает честно и приносит удовольствие.',
    hints: {
      direction: 'Сыграй 2 раунда до конца.',
      specific: 'Управляй стрелками ← → или мышкой прямо по экрану игры.',
      exampleText: 'Если осталось время — попробуй бонусы Комбо ×2 или random.',
      errorAnalysis: 'Раунд засчитывается после победы или потери всех сердечек.',
    },
  },
  {
    id: 7,
    badgeEmoji: '🚀',
    shortTitle: '7. Выпуск',
    title: 'Миссия 7. Игра готова! Забирай проект',
    subtitle: 'Скачай собранную игру и файл с твоим кодом Python на память.',
    whatWeLearnTitle: 'Что изучаем: Как сохраняют и запускают готовую веб-игру?',
    whatWeLearnBody:
      'Вся игра с картинками и правилами упакована в один файл game.html — его можно открыть на любом ноутбуке или телефоне даже без интернета. А в файле game_logic.py хранится твой написанный код на Python.',
    whatWeLearnExample: 'game.html (играет в любом браузере) + game_logic.py (твой код Python)',
    taskEssence:
      'Скачай общий архив ZIP или файл game.html и отметь внизу, чему научился сегодня.',
    whyForGame:
      'Чтобы показать игру друзьям, родителям и сохранить свой первый настоящий проект на Python!',
    hints: {
      direction: 'Файл game.html работает на любом устройстве без интернета.',
      specific: 'Нажми «Скачать всё (ZIP)» и отметь теги итога.',
      exampleText: 'Поздравляем с выпуском игры!',
      errorAnalysis: 'Выбери хотя бы один тег итога внизу.',
    },
  },
];

export interface AnnotatedLine {
  code: string;
  note: string;
}

export interface PythonTopicMeta {
  id: PythonTopicId;
  order: number;
  title: string;
  shortTitle: string;
  isBonus?: boolean;
  diagramKind: 'boxes' | 'fork' | 'scale' | 'combo' | 'random';
  diagramCaption: string;
  conceptTitle: string;
  conceptExplanation: string;
  annotatedExample: AnnotatedLine[];
  exampleTakeaway: string;
  practiceGoal: string;
  syntaxTip: string;
  syntaxPattern: string;
  starterCode: string;
  solutionCode: string;
  criteria: string[];
  hints: HintSet;
}

export const PYTHON_TOPICS: PythonTopicMeta[] = [
  {
    id: 'vars',
    order: 1,
    title: 'Переменные: настройки игры',
    shortTitle: 'Переменные',
    diagramKind: 'boxes',
    diagramCaption: 'Переменная — это коробка с наклейкой. Внутри лежит число или текст.',
    conceptTitle: 'Без настроек игра — просто картинка. Оживи её!',
    conceptExplanation:
      'Поменяешь значение на панели — Python сразу перепишет переменную, а игра справа мгновенно откликнется.',
    annotatedExample: [
      { code: 'title = "Снежный рывок"', note: 'Текст в кавычках ("...") — это название игры.' },
      { code: 'lives = 3', note: 'Обычное число без кавычек — сколько жизней на старте.' },
      { code: 'speed = 6', note: 'Скорость движения героя (от 3 до 12).' },
      { code: 'target = 50', note: 'Сколько очков нужно набрать для победы.' },
      { code: 'print(title, lives)', note: 'Команда print() выводит значения в консоль для проверки.' },
    ],
    exampleTakeaway: 'Запомни простое правило: слова пишем в кавычках "...", а числа — просто цифрами.',
    practiceGoal:
      'Создай 4 переменные с именами title, lives, speed и target со своими значениями, а затем выведи title командой print().',
    syntaxTip: 'Знак «=» кладёт значение в переменную.',
    syntaxPattern: 'title = "Ловец подарков"\nlives = 3\nspeed = 7\ntarget = 60\nprint(title)',
    starterCode:
      '# Напиши 4 настройки для своей игры:\n# title (текст в кавычках), lives, speed, target (числа)\n\n',
    solutionCode:
      'title = "Снежный ловец"\nlives = 3\nspeed = 7\ntarget = 60\nprint(title)\nprint("Жизней:", lives)',
    criteria: [
      'Создано название игры title = "..."',
      'Заданы числа lives, speed и target',
      'Есть команда print(...)',
      'Код запустился без ошибок',
    ],
    hints: {
      direction: 'Используй точно такие имена переменных: title, lives, speed, target.',
      specific: 'Значение title возьми в кавычки, например "Новогодний ловец", а числа lives = 3, speed = 7, target = 50 пиши без кавычек.',
      exampleCode: 'title = "Морозко"\nlives = 3\nspeed = 6\ntarget = 50\nprint(title)',
      exampleText: 'Нажми «Запустить и проверить» — верхняя панель игры справа сразу обновится!',
      errorAnalysis: 'Если забыты кавычки вокруг названия, Python решит, что это неизвестная переменная (NameError).',
    },
  },
  {
    id: 'collision',
    order: 2,
    title: 'Условия if / elif: что поймал герой',
    shortTitle: 'if / elif',
    diagramKind: 'fork',
    diagramCaption: 'Развилка: если поймали подарок — очки растут, если льдинку — жизни падают.',
    conceptTitle: 'Как игра понимает, что ты поймал?',
    conceptExplanation:
      'Когда предмет падает на героя, программа проверяет, что это за предмет. Для этого используют условие if («если») и elif («иначе если»). Двойное равно «==» спрашивает: «это точно подарок?».',
    annotatedExample: [
      { code: 'item = "gift"', note: 'Симулируем пойманный предмет ("gift" или "ice").' },
      { code: 'score = 0', note: 'Текущий счёт игрока до столкновения.' },
      { code: 'lives = 3', note: 'Текущие жизни игрока.' },
      { code: 'if item == "gift":', note: 'ЕСЛИ предмет равен "gift" (в конце двоеточие : !)' },
      { code: '    score = score + 10', note: 'Отступ 4 пробела! Прибавляем 10 очков.' },
      { code: 'elif item == "ice":', note: 'ИНАЧЕ ЕСЛИ предмет равен "ice":' },
      { code: '    lives = lives - 1', note: 'Отнимаем 1 жизнь.' },
    ],
    exampleTakeaway: 'Три главных правила условия: двойное «==», двоеточие «:» в конце строки и 4 пробела внутри.',
    practiceGoal:
      'Допиши условие if / elif: когда item == "gift", прибавляй очки к score (например, +10), а когда item == "ice", уменьшай lives на 1.',
    syntaxTip: 'Нажимай Tab для отступа в 4 пробела после двоеточия.',
    syntaxPattern: 'if item == "gift":\n    score = score + 10\nelif item == "ice":\n    lives = lives - 1',
    starterCode:
      'item = "gift"\nscore = 0\nlives = 3\n\n# Допиши проверку if / elif для "gift" и "ice":\n\n\nprint("SCORE=", score, "LIVES=", lives)\n',
    solutionCode:
      'item = "gift"\nscore = 0\nlives = 3\n\nif item == "gift":\n    score = score + 10\nelif item == "ice":\n    lives = lives - 1\n\nprint("SCORE=", score, "LIVES=", lives)',
    criteria: [
      'Есть ветка if item == "gift":',
      'Очки score увеличиваются при подарке',
      'Есть ветка elif item == "ice":',
      'Жизни lives уменьшаются при льдинке',
    ],
    hints: {
      direction: 'Сравнение пишется через два знака равно: if item == "gift":',
      specific: 'После if напиши score = score + 10 (с отступом 4 пробела), а на строке elif item == "ice": напиши lives = lives - 1.',
      exampleCode:
        'if item == "gift":\n    score = score + 15\nelif item == "ice":\n    lives = lives - 1',
      exampleText: 'Наша проверка сама прогонит твой код дважды: один раз с подарком, второй раз со льдинкой.',
      errorAnalysis: 'SyntaxError часто бывает из-за одного знака «=» внутри if или забытого двоеточия «:».',
    },
  },
  {
    id: 'winlose',
    order: 3,
    title: 'Условие победы и проигрыша',
    shortTitle: 'Финал',
    diagramKind: 'scale',
    diagramCaption: 'Сравниваем очки с целью и жизни с нулём: победа, поражение или продолжаем.',
    conceptTitle: 'Как игра понимает, когда заканчивать раунд?',
    conceptExplanation:
      'На каждом шаге игры нужно проверять две границы. Первая — набрал ли игрок нужное количество очков (`>=` означает «больше или равно»). Вторая — не кончились ли жизни (`<= 0` означает «ноль или меньше»).',
    annotatedExample: [
      { code: 'score = 50', note: 'Очки, которые уже набрал игрок.' },
      { code: 'target = 50', note: 'Цель для победы.' },
      { code: 'lives = 2', note: 'Сколько жизней осталось.' },
      { code: 'if score >= target:', note: 'Если очки достигли цели...' },
      { code: '    status = "win"', note: 'Игра фиксирует победу ("win").' },
      { code: 'elif lives <= 0:', note: 'Иначе если жизней не осталось...' },
      { code: '    status = "lose"', note: 'Игра фиксирует проигрыш ("lose").' },
      { code: 'else:', note: 'Во всех остальных случаях...' },
      { code: '    status = "play"', note: 'Раунд продолжается!' },
    ],
    exampleTakeaway: 'Запомни знаки сравнения: >= (больше или равно) и <= (меньше или равно).',
    practiceGoal:
      'Напиши проверку if / elif / else, которая записывает в переменную status значение "win" при score >= target, "lose" при lives <= 0 и "play" в остальных случаях.',
    syntaxTip: 'Ветка else: срабатывает, когда ни одно верхнее условие не подошло.',
    syntaxPattern:
      'if score >= target:\n    status = "win"\nelif lives <= 0:\n    status = "lose"\nelse:\n    status = "play"',
    starterCode:
      'score = 50\ntarget = 50\nlives = 3\nstatus = "play"\n\n# Напиши условие победы и проигрыша:\n\n\nprint("STATUS=", status)\n',
    solutionCode:
      'score = 50\ntarget = 50\nlives = 3\nstatus = "play"\n\nif score >= target:\n    status = "win"\nelif lives <= 0:\n    status = "lose"\nelse:\n    status = "play"\n\nprint("STATUS=", status)',
    criteria: [
      'Проверка победы через score >= target',
      'Проверка проигрыша через lives <= 0',
      'Есть ветка else: со значением "play"',
      'Оба автотеста (победа и проигрыш) пройдены',
    ],
    hints: {
      direction: 'Используй переменные score, target, lives и записывай итог в переменную status.',
      specific: 'Первой проверь победу (if score >= target: -> status = "win"), затем проигрыш (elif lives <= 0: -> status = "lose").',
      exampleCode:
        'if score >= target:\n    status = "win"\nelif lives <= 0:\n    status = "lose"\nelse:\n    status = "play"',
      exampleText: 'Автопроверка подставит разные очки и жизни, чтобы убедиться, что работают все три ветки!',
      errorAnalysis: 'Обрати внимание на регистр: "win", "lose" и "play" должны быть маленькими английскими буквами.',
    },
  },
  {
    id: 'bonus-combo',
    order: 4,
    title: 'Бонус 1: Двойные очки на комбо',
    shortTitle: 'Бонус: Комбо',
    isBonus: true,
    diagramKind: 'combo',
    diagramCaption: 'Если счёт уже >= 30, каждый следующий подарок приносит двойную награду!',
    conceptTitle: 'Как сделать игру динамичнее?',
    conceptExplanation:
      'Настоящие игры становятся жарче к финалу! Можно проверить текущий счёт внутри условия: если игрок уже набрал 30 очков и больше, то подарок даёт +20 вместо +10.',
    annotatedExample: [
      { code: 'score = 35', note: 'Игрок уже набрал больше 30 очков.' },
      { code: 'if score >= 30:', note: 'Включаем режим комбо!' },
      { code: '    points = 20', note: 'Двойная награда за подарок.' },
      { code: 'else:', note: 'Пока очков меньше 30...' },
      { code: '    points = 10', note: 'Обычная награда.' },
    ],
    exampleTakeaway: 'Комбинация условий делает геймплей живым и увлекательным.',
    practiceGoal:
      'Создай переменную points: если score >= 30, пусть points = 20, иначе points = 10. Прибавь points к score и выведи результат.',
    syntaxTip: 'После расчёта points просто напиши score = score + points.',
    syntaxPattern:
      'if score >= 30:\n    points = 20\nelse:\n    points = 10\nscore = score + points',
    starterCode:
      'score = 35\npoints = 10\n\n# Допиши условие комбо для points:\n\n\nprint("POINTS=", points, "SCORE=", score)\n',
    solutionCode:
      'score = 35\nif score >= 30:\n    points = 20\nelse:\n    points = 10\nscore = score + points\nprint("POINTS=", points, "SCORE=", score)',
    criteria: [
      'Есть проверка score >= 30',
      'Задано комбо points >= 20',
      'Выводится обновлённый score',
    ],
    hints: {
      direction: 'Сравни score с 30 с помощью >=.',
      specific: 'Если score >= 30, задай points = 20, иначе points = 10. В конце сложи score = score + points.',
      exampleCode: 'if score >= 30:\n    points = 20\nelse:\n    points = 10\nscore = score + points',
      exampleText: 'После выполнения режим комбо автоматически включится и в твоей игре!',
      errorAnalysis: 'Проверь отступ в 4 пробела в строках с points = ...',
    },
  },
  {
    id: 'bonus-random',
    order: 5,
    title: 'Бонус 2: Случайный финал через random',
    shortTitle: 'Бонус: random',
    isBonus: true,
    diagramKind: 'random',
    diagramCaption: 'Список в квадратных скобках хранит 3 фразы, а random.choice() выбирает любую.',
    conceptTitle: 'Зачем игре случайность?',
    conceptExplanation:
      'Чтобы при каждой победе игра удивляла новой фразой, в Python подключают встроенный модуль random. Список фраз пишется в квадратных скобках через запятую, а функция random.choice() достаёт один случайный элемент.',
    annotatedExample: [
      { code: 'import random', note: 'Подключаем модуль случайности в самом начале.' },
      { code: 'phrases = ["Супер!", "Ты легенда!", "Ёлка спасена!"]', note: 'Список из 3 фраз в квадратных скобках.' },
      { code: 'win_text = random.choice(phrases)', note: 'Случайно выбирает одну фразу из списка.' },
      { code: 'print(win_text)', note: 'При каждом запуске фраза будет меняться!' },
    ],
    exampleTakeaway: 'Списки + random.choice() позволяют делать реиграбельные победы и случайные бонусы.',
    practiceGoal:
      'Подключи import random, создай список phrases минимум из 3 новогодних победных фраз и выбери случайную в win_text.',
    syntaxTip: 'Элементы списка разделяются запятыми внутри [ ... ].',
    syntaxPattern:
      'import random\nphrases = ["фраза 1", "фраза 2", "фраза 3"]\nwin_text = random.choice(phrases)\nprint(win_text)',
    starterCode:
      'import random\n\n# Создай список phrases из 3 победных фраз и выбери одну в win_text\n\n',
    solutionCode:
      'import random\nphrases = ["Все подарки спасены!", "С Новым годом, чемпион!", "Идеальная реакция!"]\nwin_text = random.choice(phrases)\nprint(win_text)',
    criteria: [
      'Создан список [...] минимум из 3 фраз',
      'Используется random.choice(...)',
      'Выбрана непустая фраза в win_text',
    ],
    hints: {
      direction: 'Сложи свои 3 победные фразы в список phrases = ["...", "...", "..."].',
      specific: 'Вызови random.choice(phrases) и сохрани в win_text, затем напечатай print(win_text).',
      exampleCode:
        'import random\nphrases = ["Ура, победа!", "Мешок полон!", "Праздник спасён!"]\nwin_text = random.choice(phrases)\nprint(win_text)',
      exampleText: 'Все фразы из твоего списка попадут в финальный экран игры!',
      errorAnalysis: 'Проверь, что между строками в списке стоят запятые.',
    },
  },
];

export interface GameLayerGuideItem {
  key: GameAssetKey;
  title: string;
  fileName: string;
  transparentNeeded: boolean;
  whatItIs: string;
  exchangeGoal: string;
  aiPrompt: string;
  figmaNote: string;
}

export const GAME_LAYER_GUIDE: GameLayerGuideItem[] = [
  {
    key: 'background',
    title: '1. Фон зимней арены',
    fileName: 'game_background.png',
    transparentNeeded: false,
    whatItIs: 'Большая картинка заднего плана, на которой разворачивается игра.',
    exchangeGoal:
      'Задаёт настроение игры и оставляет центр чистым, чтобы разработчик мог пускать сверху падающие предметы.',
    aiPrompt:
      '2D cozy winter New Year game arena background, vertical 5:6 format, snowy night forest clearing with festive decorated pine trees only on the left and right edges, glowing warm garland at the top corners, clear calm open snowy sky in the center so falling game items are easy to see, stylized digital illustration, NO characters, NO text, NO gifts.',
    figmaNote: 'Кладётся на самый нижний слой в Figma без прозрачности.',
  },
  {
    key: 'hero',
    title: '2. Главный герой-ловец',
    fileName: 'hero.png',
    transparentNeeded: true,
    whatItIs: 'Персонаж внизу экрана, которым игрок управляет стрелками или мышкой.',
    exchangeGoal:
      'Разработчик привязывает к этой картинке движение влево-вправо и зону поимки предметов. Без прозрачного фона герой будет ездить в белом квадрате!',
    aiPrompt:
      'Cute 2D game character sprite of a cheerful festive snowman holding a wide wooden gift sled basket, front view, bold clean cartoon outlines, bright New Year scarf, isolated centered on a solid pure white background #FFFFFF, no shadows on floor, no text.',
    figmaNote: 'Обязательно прогнать через Photoroom, чтобы вокруг героя не осталось белого фона.',
  },
  {
    key: 'gift',
    title: '3. Подарок (+10 очков)',
    fileName: 'gift.png',
    transparentNeeded: true,
    whatItIs: 'Полезный предмет, который падает сверху и прибавляет очки.',
    exchangeGoal:
      'Разработчик использует этот спрайт для ветки if item == "gift". Он должен ярко выделяться на фоне, чтобы игрок сразу тянулся его поймать.',
    aiPrompt:
      'Single 2D casual game pickup icon of a bright festive New Year gift box with shiny golden ribbon and tiny star glow, front view, thick clean outline, centered on a solid pure white background #FFFFFF, no shadows, no text.',
    figmaNote: 'Прозрачный PNG в квадратном фрейме — удобно положить рядом с героем в Figma.',
  },
  {
    key: 'obstacle',
    title: '4. Препятствие (-1 жизнь)',
    fileName: 'obstacle.png',
    transparentNeeded: true,
    whatItIs: 'Опасный предмет, от которого игрок должен уворачиваться.',
    exchangeGoal:
      'Разработчик подключает этот спрайт к ветке elif item == "ice". По цвету и форме он должен отличаться от подарка, чтобы его не спутали в полёте.',
    aiPrompt:
      'Single 2D casual game hazard icon of a sharp glowing icy crystal snowball with jagged icicles, cool dark blue and frost white contrast, clean cartoon game style, isolated centered on a solid pure white background #FFFFFF, no shadows, no text.',
    figmaNote: 'Прозрачный PNG после Photoroom; контрастирует с тёплым подарком.',
  },
];

export interface LessonScheduleItem {
  time: string;
  title: string;
  designerTask: string;
  developerTask: string;
  syncNote: string;
}

export const LESSON_SCHEDULE: LessonScheduleItem[] = [
  {
    time: '0–5 мин',
    title: 'Знакомство с задачей и выбор ролей',
    designerTask: 'Смотрит схему 4 слоёв игры и понимает, зачем каждому файлу своя роль.',
    developerTask: 'Запускает демо игры и видит, как код управляет очками и жизнями.',
    syncNote: 'Пары распределяются: один ноутбук у дизайнера, второй у разработчика.',
  },
  {
    time: '5–30 мин',
    title: 'Параллельная работа: графика и Python',
    designerTask:
      'Генерирует фон, героя, подарок и препятствие в нейросети, чистит фон спрайтов в Photoroom и тестирует их прямо на сайте.',
    developerTask:
      'Идёт по 3 темам Python (сначала «Разбор примера», затем «Сделай сам»): переменные, if/elif столкновения и финал игры.',
    syncNote: 'Каждый видит понятные шаги и сразу проверяет результат на живой мини-сцене.',
  },
  {
    time: '30–40 мин',
    title: 'Скачивание пакета → Figma → Сборка на сайте',
    designerTask:
      'Настраивает цвета счёта, скачивает готовый набор PNG, загружает работы в учебный профиль Figma и передаёт Код стиля партнёру.',
    developerTask:
      'Загружает 4 PNG партнёра в Шаге 5 (или берёт набор из Design Library, если без пары) и применяет Код стиля.',
    syncNote: 'Графика и код соединяются в одну настоящую игру.',
  },
  {
    time: '40–60 мин',
    title: 'Игровые тесты, бонусы и показ',
    designerTask: 'Играет вместе с разработчиком, проверяет читаемость подарков и счёта на своём фоне.',
    developerTask: 'Фиксирует 2 прогона игры, добавляет бонусы (комбо или random) и скачивает game.html.',
    syncNote: 'Каждая пара показывает свою игру классу.',
  },
];

export const DIAGNOSTIC_OPTIONS: DiagnosticOption[] = [
  {
    id: 'goal',
    label: 'Не понял(а), что нужно сделать на этом шаге',
    response:
      'Посмотри на заголовок сверху и загляни на вкладку «Разбор примера» — там каждая строчка объяснена по-русски.',
  },
  {
    id: 'start',
    label: 'Не знаю, с чего начать писать код',
    response:
      'Скопируй структуру из блока «Как это пишется в Python» над редактором и подставь свои значения или названия.',
  },
  {
    id: 'wrong-result',
    label: 'Код запускается, но проверка не засчитывает шаг',
    response:
      'Сверь названия переменных (title, lives, speed, target, item, score, status) — они должны быть написаны точно как в задании.',
  },
  {
    id: 'error-message',
    label: 'В консоли появилась красная ошибка',
    response:
      'Прочитай подсказку на русском прямо под консолью: она указывает номер строки и причину (кавычки, двоеточие или 4 пробела).',
  },
];

export const REFLECTION_TAGS = [
  'Настроил(а) игру переменными в Python',
  'Разобрался в условиях if / elif / else',
  'Вырезал(а) фон персонажей в Photoroom',
  'Сделал(а) гармоничный арт-пак из 4 файлов',
  'Выложил(а) комплект в Figma и передал(а) паре',
  'Сыграл(а) в собственную новогоднюю игру',
];
