export type CareCategoryId = 'wash' | 'bleach' | 'tumble' | 'natural' | 'iron' | 'dryclean'

export type CareCategory = {
  id: CareCategoryId
  title: string
  hint: string
}

export type CareLabel = {
  id: string
  category: CareCategoryId
  title: string
  meaning: string
}

export const CARE_CATEGORIES: CareCategory[] = [
  { id: 'wash', title: 'Стирка', hint: 'Тазик с водой и число — максимальная температура' },
  { id: 'bleach', title: 'Отбеливание', hint: 'Треугольник: можно, нельзя или только кислородный' },
  { id: 'tumble', title: 'Сушка в машине', hint: 'Квадрат с кругом и точками — температура' },
  { id: 'natural', title: 'Естественная сушка', hint: 'Квадрат с линиями — как сушить без машины' },
  { id: 'iron', title: 'Глажка', hint: 'Утюг и точки — температура до 110, 150 или 200 °C' },
  { id: 'dryclean', title: 'Химчистка', hint: 'Круг с буквой — растворитель для профессионалов' },
]

export const CARE_LABELS: CareLabel[] = [
  { id: 'wash-30', category: 'wash', title: 'Стирка 30 °C', meaning: 'Обычная стирка при 30 °C, отжим разрешён.' },
  { id: 'wash-40', category: 'wash', title: 'Стирка 40 °C', meaning: 'Обычная стирка при 40 °C, отжим разрешён.' },
  { id: 'wash-60', category: 'wash', title: 'Стирка 60 °C', meaning: 'Обычная стирка при 60 °C, отжим разрешён.' },
  { id: 'wash-95', category: 'wash', title: 'Стирка 95 °C', meaning: 'Стирка в горячей воде до 95 °C, кипячение.' },
  { id: 'wash-hand', category: 'wash', title: 'Ручная стирка', meaning: 'Только вручную, вода до 40 °C, не тереть и не отжимать сильно.' },
  { id: 'wash-no', category: 'wash', title: 'Не стирать', meaning: 'Стирка запрещена, только сухая чистка или проветривание.' },

  { id: 'bleach-any', category: 'bleach', title: 'Можно отбеливать', meaning: 'Разрешены любые отбеливатели, включая хлорный.' },
  { id: 'bleach-oxygen', category: 'bleach', title: 'Только кислородный', meaning: 'Отбеливать можно без хлора: кислородным отбеливателем.' },
  { id: 'bleach-no', category: 'bleach', title: 'Не отбеливать', meaning: 'Отбеливатели запрещены, в том числе кислородные.' },

  { id: 'tumble-low', category: 'tumble', title: 'Сушка деликатная', meaning: 'Сушка в машине при низкой температуре.' },
  { id: 'tumble-normal', category: 'tumble', title: 'Сушка обычная', meaning: 'Сушка в машине при средней температуре.' },
  { id: 'tumble-high', category: 'tumble', title: 'Сушка горячая', meaning: 'Сушка в машине при высокой температуре.' },
  { id: 'tumble-no', category: 'tumble', title: 'Не сушить в машине', meaning: 'Машинная сушка запрещена.' },

  { id: 'line-dry', category: 'natural', title: 'Сушить на верёвке', meaning: 'Вешать на плечики или верёвку после стирки.' },
  { id: 'drip-dry', category: 'natural', title: 'Сушить без отжима', meaning: 'Дать воде стечь, не отжимать, сушить на верёвке.' },
  { id: 'dry-flat', category: 'natural', title: 'Сушить горизонтально', meaning: 'Разложить на плоской поверхности, чтобы вещь не растянулась.' },
  { id: 'dry-shade', category: 'natural', title: 'Сушить в тени', meaning: 'Прямые солнечные лучи нежелательны.' },

  { id: 'iron-low', category: 'iron', title: 'Глажка до 110 °C', meaning: 'Одна точка: деликатные ткани, без пара.' },
  { id: 'iron-medium', category: 'iron', title: 'Глажка до 150 °C', meaning: 'Две точки: обычная глажка, пар разрешён.' },
  { id: 'iron-high', category: 'iron', title: 'Глажка до 200 °C', meaning: 'Три точки: хлопок и лён, горячий утюг.' },
  { id: 'iron-no', category: 'iron', title: 'Не гладить', meaning: 'Глажка запрещена, включая отпаривание.' },

  { id: 'dryclean-p', category: 'dryclean', title: 'Химчистка P', meaning: 'Профессиональная чистка перхлорэтиленом.' },
  { id: 'dryclean-f', category: 'dryclean', title: 'Химчистка F', meaning: 'Профессиональная чистка углеводородными растворителями.' },
  { id: 'dryclean-no', category: 'dryclean', title: 'Не химчистить', meaning: 'Сухая чистка запрещена.' },
]
