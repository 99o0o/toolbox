import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

export type ToolGroupId =
  | 'color'
  | 'media'
  | 'audio'
  | 'text'
  | 'finance'
  | 'home'
  | 'time'
  | 'devices'
  | 'utils'
  | 'ai'

export type ToolGroup = {
  id: ToolGroupId
  title: string
}

export type Tool = {
  id: string
  group: ToolGroupId
  title: string
  description: string
  tags: string[]
  icon?: string
  component: LazyExoticComponent<ComponentType>
}

export const TOOL_GROUPS: ToolGroup[] = [
  { id: 'color', title: 'Цвет и пипетка' },
  { id: 'media', title: 'Фото и графика' },
  { id: 'audio', title: 'Аудио и музыка' },
  { id: 'text', title: 'Текст и PDF' },
  { id: 'finance', title: 'Финансы' },
  { id: 'home', title: 'Быт и размеры' },
  { id: 'time', title: 'Время и пространство' },
  { id: 'devices', title: 'Проверка устройств' },
  { id: 'utils', title: 'Утилиты и фан' },
  { id: 'ai', title: 'ИИ-помощники' },
]

export const TOOLS: Tool[] = [
  {
    id: 'hello',
    group: 'utils',
    title: 'Демо-инструмент',
    description: 'Проверка реестра, ленивой загрузки и оболочки инструмента.',
    tags: ['hello', 'демо', 'тест', 'пример'],
    component: lazy(() => import('@/tools/demo/hello/Hello')),
  },
  {
    id: 'notepad',
    group: 'text',
    title: 'Блокнот',
    description: 'Текст с автосохранением, подсчётом символов и голосовым вводом.',
    tags: ['блокнот', 'заметки', 'текст', 'автосохранение', 'голос', 'диктовка', 'символы'],
    component: lazy(() => import('@/tools/text/notepad/Notepad')),
  },
  {
    id: 'text-clean',
    group: 'text',
    title: 'Очистка текста',
    description: 'Убирает лишние пробелы, пустые строки, дубликаты и невидимые символы.',
    tags: ['текст', 'очистка', 'пробелы', 'дубликаты', 'регистр', 'невидимые'],
    component: lazy(() => import('@/tools/text/text-clean/TextClean')),
  },
  {
    id: 'text-diff',
    group: 'text',
    title: 'Сравнение текстов',
    description: 'Подсвечивает удалённые и добавленные слова в двух версиях текста.',
    tags: ['текст', 'diff', 'сравнение', 'разница', 'слова', 'правки'],
    component: lazy(() => import('@/tools/text/text-diff/TextDiff')),
  },
  {
    id: 'text-split',
    group: 'text',
    title: 'Нарезка текста',
    description: 'Делит текст по длине или разделителю на пронумерованные части.',
    tags: ['текст', 'нарезка', 'части', 'разделитель', 'длина', 'нумерация'],
    component: lazy(() => import('@/tools/text/text-split/TextSplit')),
  },
  {
    id: 'number-to-words',
    group: 'text',
    title: 'Число прописью',
    description: 'Пишет сумму по-русски с рублями и копейками.',
    tags: ['число', 'прописью', 'сумма', 'рубли', 'копейки', 'деньги'],
    component: lazy(() => import('@/tools/text/number-to-words/NumberToWords')),
  },
  {
    id: 'layout-translit',
    group: 'text',
    title: 'Раскладка и транслит',
    description: 'Переводит текст между ЙЦУКЕН и QWERTY, транслитерирует RU ↔ LAT.',
    tags: ['раскладка', 'транслит', 'йцукен', 'qwerty', 'транслитерация', 'гост', 'клавиатура'],
    component: lazy(() => import('@/tools/text/layout-translit/LayoutTranslit')),
  },
  {
    id: 'rare-symbols',
    group: 'text',
    title: 'Редкие символы',
    description: 'Стрелки, математика, валюты, типографика и геометрия с копированием в клик.',
    tags: ['символы', 'знаки', 'стрелки', 'математика', 'валюты', 'типографика', 'юникод', 'unicode'],
    component: lazy(() => import('@/tools/text/rare-symbols/RareSymbols')),
  },
  {
    id: 'font-preview',
    group: 'text',
    title: 'Предпросмотр шрифтов',
    description: 'Пример текста в системных шрифтах, размер, насыщенность и пары заголовок + текст.',
    tags: ['шрифт', 'шрифты', 'типографика', 'font-family', 'css', 'предпросмотр', 'пара'],
    component: lazy(() => import('@/tools/text/font-preview/FontPreview')),
  },
  {
    id: 'cipher',
    group: 'text',
    title: 'Шифратор',
    description: 'Цезарь, Виженер, Атбаш, азбука Морзе и AES-GCM с паролем.',
    tags: ['шифр', 'шифрование', 'цезарь', 'виженер', 'атбаш', 'морзе', 'aes', 'пароль'],
    component: lazy(() => import('@/tools/text/cipher/Cipher')),
  },
  {
    id: 'teleprompter',
    group: 'text',
    title: 'Телесуфлёр',
    description: 'Полноэкранная прокрутка текста со скоростью, размером шрифта и зеркалом.',
    tags: ['телесуфлёр', 'суфлёр', 'прокрутка', 'выступление', 'текст', 'зеркало', 'полный экран'],
    component: lazy(() => import('@/tools/text/teleprompter/Teleprompter')),
  },
  {
    id: 'photo-to-pdf',
    group: 'text',
    title: 'Фото в PDF',
    description: 'Собирает фотографии в PDF: порядок, A4 или авто, ориентация, поля и вписывание.',
    tags: ['pdf', 'фото', 'изображения', 'a4', 'документ', 'сборка', 'скачать'],
    component: lazy(() => import('@/tools/pdf/photo-to-pdf/PhotoToPdf')),
  },
  {
    id: 'pdf-pages',
    group: 'text',
    title: 'Страницы из PDF',
    description: 'Выбирает страницы из PDF и собирает новый файл в нужном порядке.',
    tags: ['pdf', 'страницы', 'извлечь', 'разделить', 'порядок', 'документ'],
    component: lazy(() => import('@/tools/pdf/pdf-pages/PdfPages')),
  },
  {
    id: 'color-picker',
    group: 'color',
    title: 'Пипетка',
    description: 'Берёт цвет с фото или экрана и показывает HEX, RGB, HSL, CMYK, OKLCH и LAB.',
    tags: ['цвет', 'пипетка', 'hex', 'rgb', 'hsl', 'cmyk', 'oklch', 'lab', 'лупа'],
    component: lazy(() => import('@/tools/color/picker/Picker')),
  },
  {
    id: 'photo-palette',
    group: 'color',
    title: 'Палитра из фото',
    description: 'Достаёт основные цвета фотографии, их долю и CSS-переменные.',
    tags: ['палитра', 'фото', 'цвета', 'hex', 'css', 'доминирующие'],
    component: lazy(() => import('@/tools/color/photo-palette/PhotoPalette')),
  },
  {
    id: 'color-shades',
    group: 'color',
    title: 'Оттенки и сочетания',
    description: 'Светлее и темнее, комплементарные, аналоговые, триады и тетрады.',
    tags: ['оттенки', 'сочетания', 'гармония', 'палитра', 'цвет', 'триада'],
    component: lazy(() => import('@/tools/color/shades/Shades')),
  },
  {
    id: 'gradient-builder',
    group: 'color',
    title: 'Конструктор градиентов',
    description: 'Линейный и радиальный градиент с точками цвета, экспорт в CSS и PNG.',
    tags: ['градиент', 'css', 'png', 'фон', 'linear-gradient', 'radial-gradient'],
    component: lazy(() => import('@/tools/color/gradient/GradientBuilder')),
  },
  {
    id: 'photo-editor',
    group: 'media',
    title: 'Фоторедактор',
    description: 'Кадрирование, поворот, зеркало, ресайз, сжатие и удаление EXIF.',
    tags: ['фото', 'кадрирование', 'поворот', 'ресайз', 'сжатие', 'exif', 'jpeg', 'png', 'webp'],
    component: lazy(() => import('@/tools/photo/photo-editor/PhotoEditor')),
  },
  {
    id: 'photo-adjust',
    group: 'media',
    title: 'Коррекция цвета',
    description: 'Яркость, контраст, насыщенность и температура с просмотром «до/после».',
    tags: ['фото', 'цвет', 'яркость', 'контраст', 'насыщенность', 'температура', 'коррекция'],
    component: lazy(() => import('@/tools/photo/photo-adjust/PhotoAdjust')),
  },
  {
    id: 'photo-replace-color',
    group: 'media',
    title: 'Замена цвета на фото',
    description: 'Заменяет выбранный цвет и похожие оттенки с настройкой допуска.',
    tags: ['фото', 'цвет', 'замена', 'tolerance', 'допуск', 'перекрасить', 'пиксели'],
    component: lazy(() => import('@/tools/photo/photo-replace-color/PhotoReplaceColor')),
  },
  {
    id: 'photo-censor',
    group: 'media',
    title: 'Цензура на фото',
    description: 'Скрывает область пикселями, блюром или чёрной полосой.',
    tags: ['фото', 'цензура', 'пиксели', 'блюр', 'размытие', 'чёрная полоса', 'скрыть'],
    component: lazy(() => import('@/tools/photo/photo-censor/PhotoCensor')),
  },
  {
    id: 'photo-watermark',
    group: 'media',
    title: 'Водяной знак',
    description: 'Текст или картинка в девяти позициях с прозрачностью, размером и отступом.',
    tags: ['фото', 'водяной знак', 'watermark', 'логотип', 'текст', 'прозрачность', 'подпись'],
    component: lazy(() => import('@/tools/photo/photo-watermark/PhotoWatermark')),
  },
  {
    id: 'photo-collage',
    group: 'media',
    title: 'Коллаж',
    description: 'Собирает фото в сетку с промежутками, фоном и порядком, экспорт PNG или JPEG.',
    tags: ['коллаж', 'сетка', 'фото', 'фотоколлаж', 'сборка', 'png', 'jpeg', 'порядок'],
    component: lazy(() => import('@/tools/photo/photo-collage/PhotoCollage')),
  },
  {
    id: 'avatar-crop',
    group: 'media',
    title: 'Аватарка и шапка',
    description: 'Круглая или квадратная аватарка и шапка 1500×500 с перетаскиванием и зумом.',
    tags: ['аватар', 'аватарка', 'шапка', 'обложка', 'круг', 'квадрат', 'зум', 'профиль'],
    component: lazy(() => import('@/tools/photo/avatar-crop/AvatarCrop')),
  },
  {
    id: 'document-photo',
    group: 'media',
    title: 'Фото на документы',
    description: 'Размеры 3×4, 3,5×4,5, 4×6 см и 2×2 дюйма, сетка копий на A4, JPG и PDF.',
    tags: ['документы', 'фото', '3x4', '3,5x4,5', '4x6', '2x2', 'a4', 'dpi', 'паспорт', 'pdf'],
    component: lazy(() => import('@/tools/photo/document-photo/DocumentPhoto')),
  },
  {
    id: 'sketchpad',
    group: 'media',
    title: 'Скетчпад',
    description: 'Рисование мышью и пальцем: кисть, ластик, цвет, толщина, undo/redo и PNG.',
    tags: ['рисование', 'скетч', 'кисть', 'ластик', 'canvas', 'undo', 'png', 'набросок'],
    component: lazy(() => import('@/tools/photo/sketchpad/Sketchpad')),
  },
  {
    id: 'percent',
    group: 'finance',
    title: 'Проценты',
    description: 'Процент от числа, доля в процентах, прибавка и вычет процента.',
    tags: ['проценты', 'процент', 'доля', 'скидка', 'калькулятор'],
    component: lazy(() => import('@/tools/finance/percent/Percent')),
  },
  {
    id: 'unit-price',
    group: 'home',
    title: 'Цена за кг и литр',
    description: 'Сравнивает цену за килограмм, литр или штуку у двух товаров.',
    tags: ['цена', 'килограмм', 'литр', 'выгода', 'сравнение', 'магазин'],
    component: lazy(() => import('@/tools/home/unit-price/UnitPrice')),
  },
  {
    id: 'discount-cashback',
    group: 'finance',
    title: 'Скидка, кэшбэк или рассрочка',
    description: 'Сравнивает эффективную цену со скидкой, кэшбэком и рассрочкой.',
    tags: ['скидка', 'кэшбэк', 'рассрочка', 'вклад', 'цена', 'выгода'],
    component: lazy(() => import('@/tools/finance/discount-cashback/DiscountCashback')),
  },
  {
    id: 'life-cost',
    group: 'finance',
    title: 'Сколько жизни стоит',
    description: 'Переводит цену в часы работы, дни и месяцы накоплений.',
    tags: ['жизнь', 'часы', 'зарплата', 'накопления', 'доход', 'цена'],
    component: lazy(() => import('@/tools/finance/life-cost/LifeCost')),
  },
  {
    id: 'currency-converter',
    group: 'finance',
    title: 'Конвертер валют',
    description: 'Пересчитывает суммы по курсу ЦБ или ручному курсу, работает офлайн по кэшу.',
    tags: ['валюта', 'курс', 'доллар', 'евро', 'цб', 'обмен', 'конвертер'],
    component: lazy(() => import('@/tools/finance/currency-converter/CurrencyConverter')),
  },
  {
    id: 'inflation-calculator',
    group: 'finance',
    title: 'Калькулятор инфляции',
    description: 'Показывает, как инфляция в России и США меняла покупательную способность денег.',
    tags: ['инфляция', 'цены', 'покупательная способность', 'росстат', 'деньги', 'калькулятор'],
    component: lazy(() => import('@/tools/finance/inflation-calculator/InflationCalculator')),
  },
  {
    id: 'deposit-calculator',
    group: 'finance',
    title: 'Вклад',
    description: 'Считает доход по вкладу с капитализацией и пополнениями, показывает график.',
    tags: ['вклад', 'депозит', 'проценты', 'капитализация', 'накопления', 'банк'],
    component: lazy(() => import('@/tools/finance/deposit-calculator/DepositCalculator')),
  },
  {
    id: 'loan-calculator',
    group: 'finance',
    title: 'Кредит',
    description: 'Аннуитет или дифференцированный платёж, переплата и график платежей.',
    tags: ['кредит', 'займ', 'аннуитет', 'платёж', 'переплата', 'график'],
    component: lazy(() => import('@/tools/finance/loan-calculator/LoanCalculator')),
  },
  {
    id: 'mortgage-calculator',
    group: 'finance',
    title: 'Ипотека',
    description: 'Первый взнос, ссуда, платёж и переплата по ипотеке с графиком.',
    tags: ['ипотека', 'квартира', 'первый взнос', 'кредит', 'платёж', 'недвижимость'],
    component: lazy(() => import('@/tools/finance/mortgage-calculator/MortgageCalculator')),
  },
  {
    id: 'ppi',
    group: 'devices',
    title: 'PPI экрана',
    description: 'Считает плотность пикселей и размер пикселя по диагонали и разрешению.',
    tags: ['ppi', 'экран', 'плотность', 'пиксели', 'монитор', 'диагональ'],
    component: lazy(() => import('@/tools/devices/ppi/Ppi')),
  },
  {
    id: 'sleep',
    group: 'home',
    title: 'Калькулятор сна',
    description: 'Подсказывает время отбоя и подъёма по циклам сна 90 минут.',
    tags: ['сон', 'циклы', 'отбой', 'подъём', 'время', 'здоровье'],
    component: lazy(() => import('@/tools/home/sleep/Sleep')),
  },
  {
    id: 'bmi',
    group: 'home',
    title: 'ИМТ',
    description: 'Индекс массы тела, категория по ВОЗ и здоровый диапазон веса.',
    tags: ['имт', 'bmi', 'вес', 'рост', 'здоровье', 'категория'],
    component: lazy(() => import('@/tools/home/bmi/Bmi')),
  },
  {
    id: 'randomizer',
    group: 'utils',
    title: 'Рандомайзер',
    description: 'Монетка, случайные числа и деление на команды.',
    tags: ['рандом', 'случайное', 'числа', 'монетка', 'команды', 'жребий'],
    component: lazy(() => import('@/tools/utils/randomizer/Randomizer')),
  },
  {
    id: 'scientific-calculator',
    group: 'home',
    title: 'Научный калькулятор',
    description: 'Выражения со скобками, степенью, факториалом, тригонометрией и логарифмами.',
    tags: ['калькулятор', 'научный', 'sin', 'cos', 'log', 'степень', 'факториал', 'выражения'],
    component: lazy(() => import('@/tools/home/scientific-calculator/ScientificCalculator')),
  },
  {
    id: 'proportions',
    group: 'home',
    title: 'Пропорции',
    description: 'Находит X в пропорции и считает прямую и обратную зависимость.',
    tags: ['пропорция', 'отношение', 'x', 'прямая', 'обратная', 'масштаб'],
    component: lazy(() => import('@/tools/home/proportions/Proportions')),
  },
  {
    id: 'unit-converter',
    group: 'home',
    title: 'Единицы',
    description: 'Переводит длину, массу, температуру, площадь, объём и скорость.',
    tags: ['единицы', 'конвертер', 'метры', 'килограммы', 'градусы', 'литры', 'скорость'],
    component: lazy(() => import('@/tools/home/unit-converter/UnitConverter')),
  },
  {
    id: 'clothing-sizes',
    group: 'home',
    title: 'Размеры одежды, обуви и колец',
    description: 'Таблицы RU, EU, US, UK и INT с мерками и размерами колец.',
    tags: ['размер', 'одежда', 'обувь', 'кольцо', 'ru', 'eu', 'us', 'uk', 'таблица'],
    component: lazy(() => import('@/tools/home/clothing-sizes/ClothingSizes')),
  },
  {
    id: 'size-finder',
    group: 'home',
    title: 'Подбор размера',
    description: 'Подбирает одежду, обувь и кольцо по меркам.',
    tags: ['размер', 'мерки', 'грудь', 'талия', 'бёдра', 'стопа', 'палец', 'подбор'],
    component: lazy(() => import('@/tools/home/size-finder/SizeFinder')),
  },
  {
    id: 'ppi-compare',
    group: 'devices',
    title: 'Сравнение PPI',
    description: 'Сравнивает плотность пикселей двух экранов по диагонали и разрешению.',
    tags: ['ppi', 'экран', 'пиксели', 'монитор', 'сравнение', 'диагональ'],
    component: lazy(() => import('@/tools/devices/ppi-compare/PpiCompare')),
  },
  {
    id: 'headphones',
    group: 'devices',
    title: 'Проверка наушников',
    description: 'Проверяет левый и правый канал, баланс и свип слева направо.',
    tags: ['наушники', 'каналы', 'левый', 'правый', 'стерео', 'свип', 'звук', 'аудио'],
    component: lazy(() => import('@/tools/devices/headphones/Headphones')),
  },
  {
    id: 'frequency-generator',
    group: 'devices',
    title: 'Генератор частоты',
    description: 'Синус 20–20000 Гц с пресетами, громкостью и предупреждением о слухе.',
    tags: ['частота', 'генератор', 'тон', 'синус', 'герцы', 'звук', 'слух', 'аудио'],
    component: lazy(() => import('@/tools/devices/frequency-generator/FrequencyGenerator')),
  },
  {
    id: 'microphone',
    group: 'devices',
    title: 'Проверка микрофона',
    description: 'Уровень сигнала с микрофона: RMS, пик и шкала в реальном времени.',
    tags: ['микрофон', 'уровень', 'rms', 'пик', 'громкость', 'звук', 'аудио'],
    component: lazy(() => import('@/tools/devices/microphone/Microphone')),
  },
  {
    id: 'camera',
    group: 'devices',
    title: 'Проверка камеры',
    description: 'Превью с камеры, выбор разрешения, зеркало и снимок в PNG.',
    tags: ['камера', 'вебкамера', 'превью', 'снимок', 'разрешение', 'зеркало', 'видео'],
    component: lazy(() => import('@/tools/devices/camera/Camera')),
  },
  {
    id: 'electricity',
    group: 'home',
    title: 'Электричество',
    description: 'Считает расход и стоимость прибора по мощности, времени и тарифу.',
    tags: ['электричество', 'квт', 'тариф', 'расход', 'прибор', 'счёт'],
    component: lazy(() => import('@/tools/home/electricity/Electricity')),
  },
  {
    id: 'repair',
    group: 'home',
    title: 'Ремонт',
    description: 'Обои, краска и плитка по размерам комнаты и площади проёмов.',
    tags: ['ремонт', 'обои', 'краска', 'плитка', 'комната', 'стены', 'площадь'],
    component: lazy(() => import('@/tools/home/repair/Repair')),
  },
  {
    id: 'timezone',
    group: 'time',
    title: 'Даты и часовые пояса',
    description: 'Переводит дату и время между часовыми поясами через Intl.',
    tags: ['часовой пояс', 'таймзона', 'время', 'дата', 'перевод', 'utc'],
    component: lazy(() => import('@/tools/time/timezone/Timezone')),
  },
  {
    id: 'day-counter',
    group: 'time',
    title: 'Счётчик дней',
    description: 'Разница дат, прибавление дней и сколько осталось до даты.',
    tags: ['дни', 'дата', 'разница', 'календарь', 'счётчик', 'недели'],
    component: lazy(() => import('@/tools/time/day-counter/DayCounter')),
  },
  {
    id: 'life-weeks',
    group: 'time',
    title: 'Жизнь в неделях',
    description: 'Сетка прожитых и оставшихся недель по дате рождения.',
    tags: ['жизнь', 'недели', 'сетка', 'возраст', 'календарь', 'время'],
    component: lazy(() => import('@/tools/time/life-weeks/LifeWeeks')),
  },
  {
    id: 'care-labels',
    group: 'home',
    title: 'Значки на бирках',
    description: 'Расшифровка символов стирки, отбеливания, сушки, глажки и химчистки.',
    tags: ['бирка', 'уход', 'стирка', 'сушка', 'глажка', 'химчистка', 'символы', 'одежда'],
    component: lazy(() => import('@/tools/home/care-labels/CareLabels')),
  },
  {
    id: 'qr-generator',
    group: 'utils',
    title: 'QR-генератор',
    description: 'Строит QR-код из текста или ссылки, скачивает PNG и SVG.',
    tags: ['qr', 'qr-код', 'генератор', 'ссылка', 'png', 'svg', 'сканер'],
    component: lazy(() => import('@/tools/utils/qr-generator/QrGenerator')),
  },
  {
    id: 'qr-scanner',
    group: 'utils',
    title: 'QR-сканер',
    description: 'Распознаёт QR-код с фото или камеры и показывает текст.',
    tags: ['qr', 'сканер', 'камера', 'фото', 'распознать', 'ссылка'],
    component: lazy(() => import('@/tools/utils/qr-scanner/QrScanner')),
  },
  {
    id: 'link-cleaner',
    group: 'utils',
    title: 'Чистка ссылок',
    description: 'Убирает utm-метки и клик-идентификаторы, распаковывает редиректы.',
    tags: ['ссылка', 'url', 'utm', 'fbclid', 'gclid', 'yclid', 'si', 'очистка'],
    component: lazy(() => import('@/tools/utils/link-cleaner/LinkCleaner')),
  },
  {
    id: 'youtube-thumbnail',
    group: 'utils',
    title: 'Обложки YouTube',
    description: 'Достаёт четыре размера обложки по ссылке на видео.',
    tags: ['youtube', 'обложка', 'превью', 'видео', 'thumbnail', 'скачать'],
    component: lazy(() => import('@/tools/utils/youtube-thumbnail/YoutubeThumbnail')),
  },
  {
    id: 'wheel',
    group: 'utils',
    title: 'Рулетка',
    description: 'Случайно выбирает вариант из списка, без анимации и повторов.',
    tags: ['рулетка', 'выбор', 'случайно', 'список', 'жребий', 'колесо'],
    component: lazy(() => import('@/tools/utils/wheel/Wheel')),
  },
  {
    id: 'magic-ball',
    group: 'utils',
    title: 'Магический шар',
    description: 'Отвечает на вопрос случайной фразой из набора.',
    tags: ['шар', 'магия', 'ответ', 'вопрос', 'предсказание', 'шутка'],
    component: lazy(() => import('@/tools/utils/magic-ball/MagicBall')),
  },
  {
    id: 'password-generator',
    group: 'utils',
    title: 'Генератор паролей',
    description: 'Криптостойкие пароли с настройкой длины и символов.',
    tags: ['пароль', 'генератор', 'безопасность', 'символы', 'crypto', 'случайный'],
    component: lazy(() => import('@/tools/utils/password-generator/PasswordGenerator')),
  },
  {
    id: 'dev-toolkit',
    group: 'utils',
    title: 'Мини-набор',
    description: 'Base64, SHA-256, UUID v4 и перевод Unix-времени.',
    tags: ['base64', 'sha256', 'uuid', 'unix', 'время', 'хеш', 'кодирование', 'разработчик'],
    component: lazy(() => import('@/tools/utils/dev-toolkit/DevToolkit')),
  },
  {
    id: 'audio-editor',
    group: 'audio',
    title: 'Аудиоредактор',
    description: 'Обрезка, фейды, громкость, тишина, скорость и экспорт в WAV 16 бит.',
    tags: [
      'аудио',
      'редактор',
      'обрезка',
      'фейд',
      'громкость',
      'нормализация',
      'тишина',
      'скорость',
      'wav',
      'mp3',
    ],
    component: lazy(() => import('@/tools/audio/audio-editor/AudioEditor')),
  },
  {
    id: 'audio-joiner',
    group: 'audio',
    title: 'Склейка аудио',
    description: 'Собирает несколько MP3, WAV или OGG в один файл с нужным порядком.',
    tags: ['аудио', 'склейка', 'соединить', 'порядок', 'wav', 'mp3', 'ogg', 'конкатенация'],
    component: lazy(() => import('@/tools/audio/audio-joiner/AudioJoiner')),
  },
  {
    id: 'voice-recorder',
    group: 'audio',
    title: 'Диктофон',
    description: 'Записывает голос с микрофона, ставит паузу и скачивает WAV.',
    tags: ['диктофон', 'запись', 'микрофон', 'голос', 'wav', 'пауза', 'mediaRecorder'],
    component: lazy(() => import('@/tools/audio/recorder/VoiceRecorder')),
  },
  {
    id: 'mini-piano',
    group: 'audio',
    title: 'Мини-пианино',
    description: 'Клавиши одной октавы с мягкой атакой, выбором октавы и громкости.',
    tags: ['пианино', 'ноты', 'клавиши', 'синтезатор', 'октава', 'web audio', 'звук'],
    component: lazy(() => import('@/tools/audio/piano/MiniPiano')),
  },
  {
    id: 'metronome',
    group: 'audio',
    title: 'Метроном',
    description: 'Темп 30–240 BPM, акцент на первой доле и визуальный счёт.',
    tags: ['метроном', 'темп', 'bpm', 'ритм', 'доли', 'акцент', 'музыка'],
    component: lazy(() => import('@/tools/audio/metronome/Metronome')),
  },
  {
    id: 'noise-generator',
    group: 'audio',
    title: 'Генератор шума',
    description: 'Белый, розовый и коричневый шум с громкостью и остановкой.',
    tags: ['шум', 'белый шум', 'розовый шум', 'коричневый шум', 'сон', 'концентрация', 'звук'],
    component: lazy(() => import('@/tools/audio/noise/NoiseGenerator')),
  },
  {
    id: 'mp3-tags',
    group: 'audio',
    title: 'Теги MP3',
    description: 'Читает и записывает название, исполнителя, альбом, год, жанр и обложку.',
    tags: ['mp3', 'теги', 'id3', 'обложка', 'альбом', 'исполнитель', 'жанр', 'название'],
    component: lazy(() => import('@/tools/audio/mp3-tags/Mp3Tags')),
  },
]

export function getTool(id: string): Tool | undefined {
  return TOOLS.find((tool) => tool.id === id)
}

export function getGroup(id: ToolGroupId): ToolGroup | undefined {
  return TOOL_GROUPS.find((group) => group.id === id)
}

export function toolsOfGroup(id: ToolGroupId): Tool[] {
  return TOOLS.filter((tool) => tool.group === id)
}

export function searchTools(query: string): Tool[] {
  const needle = query.trim().toLowerCase().replace(/ё/g, 'е')
  if (!needle) return TOOLS
  return TOOLS.filter((tool) => {
    const haystack = [tool.title, tool.description, ...tool.tags, tool.id]
      .join(' ')
      .toLowerCase()
      .replace(/ё/g, 'е')
    return haystack.includes(needle)
  })
}
