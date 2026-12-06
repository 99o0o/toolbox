# Пром на следующую сессию

Обновлено: 2026-12-06.
Сейчас здесь пром на **L2 — ввод и экран**.
Скопируй текст ниже в новый чат. В конце сессии агент обязан перезаписать этот файл
промом на следующий подэтап.

```text
Продолжаем проект в C:\Users\990\proj\sait. Личный статический сайт-комбайн:
React 19 + TS + Vite + Tailwind 4 + HashRouter, PWA, GitHub Pages.

Прочитай только:
- AGENTS.md
- HANDOFF.md
- TASKS.md — карточку L2 (если её ещё нет — создай по этому промту)
- ROADMAP.md — раздел L2
- DESIGN.md — разделы «что нельзя ломать» и «чек-лист»

Не читай весь проект. Нужные файлы — точечно.

Состояние: A–L1 готовы, 70 инструментов, 486 тестов, build/test/lint зелёные.
Последний содержательный коммит — «feat: L1 sound microphone camera»;
main может быть впереди origin/main на 1 коммит — проверь git log -1 и git status.
L1 закрыт: наушники, генератор частоты, микрофон, камера.

Задача: сделать только L2 — шесть инструментов, группа devices. Ничего из L1 и M1–N2
не трогать. Новых зависимостей нет: только Web API.

Инструменты и поведение:
1. keyboard-test — проверка клавиатуры: какие клавиши нажаты, code/key/location,
   число одновременных клавиш, история последних, сброс. Подсказка про ghosting
   и залипание; при потере фокуса нажатые клавиши сбрасываются.
2. mouse-test — кнопки мыши, координаты в области, колесо, интервал двойного клика
   в мс, сброс. Контекстное меню внутри области не открывается.
3. gamepad-test — оси с мёртвой зоной и дрифтом, кнопки, id и mapping, подключение
   и отключение, вибрация через vibrationActuator, если браузер поддерживает.
   Без геймпада — понятная подсказка.
4. refresh-rate — оценка герцовки через requestAnimationFrame за ~2 секунды:
   средняя частота, min/max времени кадра, джиттер, старт/стоп.
5. dead-pixels — полноэкранные цвета (чёрный, белый, красный, зелёный, синий, серый),
   переключение кликом, пробелом и стрелками, выход по Esc. Предупреждение
   о фотосенситивности.
6. reaction-test — случайная задержка 1,5–4 с, клик по зелёному экрану, 5 попыток,
   среднее/лучшее/худшее, ложный старт, сброс.

Файлы:
- `src/lib/devices/keyboard.ts` + `keyboard.test.ts` — метки клавиш, набор нажатых,
  число одновременных, история.
- `src/lib/devices/mouse.ts` + `mouse.test.ts` — названия кнопок, интервал двойного
  клика, накопление колеса.
- `src/lib/devices/gamepad.ts` + `gamepad.test.ts` — мёртвая зона, дрифт, оси, кнопки.
- `src/lib/devices/refresh.ts` + `refresh.test.ts` — оценка Hz и статистика кадров.
- `src/lib/devices/reaction.ts` + `reaction.test.ts` — среднее/лучшее/худшее, ложный старт.
- `src/tools/devices/keyboard-test/{KeyboardTest.tsx,useKeyboardTest.ts}` — `keyboard-test`.
- `src/tools/devices/mouse-test/{MouseTest.tsx,useMouseTest.ts}` — `mouse-test`.
- `src/tools/devices/gamepad-test/{GamepadTest.tsx,useGamepadTest.ts}` — `gamepad-test`.
- `src/tools/devices/refresh-rate/{RefreshRate.tsx,useRefreshRate.ts}` — `refresh-rate`.
- `src/tools/devices/dead-pixels/{DeadPixels.tsx,useDeadPixels.ts}` — `dead-pixels`.
- `src/tools/devices/reaction-test/{ReactionTest.tsx,useReactionTest.ts}` — `reaction-test`.
- записи в `src/registry/tools.ts`, группа `devices`.

Тесты: мёртвая зона и дрифт осей на границах; оценка герцовки на эталонных
timestamp-ах; среднее/лучшее/худшее реакции и ложный старт; интервал двойного клика;
метки клавиш и кнопок мыши.

Проверка в браузере: все шесть прямых ссылок `#/tool/keyboard-test`, `#/tool/mouse-test`,
`#/tool/gamepad-test`, `#/tool/refresh-rate`, `#/tool/dead-pixels`,
`#/tool/reaction-test` открываются; клавиатура и мышь показывают нажатия; герцовка
считается; реакция проходит попытку; без геймпада понятная подсказка; 360px без
горизонтального скролла; консоль чистая. Полноэкранный режим dead-pixels встроенный
браузер лида может не дать — отметить ручную проверку в обычном Chrome/Edge.

Правила:
- файлы до ~300 строк, тяжёлых импортов в общем чанке нет;
- инструменты только через registry, числа через lib/format;
- не переписывать существующие инструменты, оболочку, lib и тесты;
- временное — в .tmp/, после работы удалить;
- build, test, lint — отдельными командами;
- один коммит «feat: L2 input and screen», не пушить;
- обновить TASKS.md (L2 и этап L), PROJECT_STATE.md, HANDOFF.md.

В конце:
1. Отчёт 5–7 строк.
2. Перезапиши NEXT_PROMPT.md готовым промом на M1 — линейка, таймер, секундомер.
3. Последними строками дай команду:
cd C:\Users\990\proj\sait
git push origin main
```
