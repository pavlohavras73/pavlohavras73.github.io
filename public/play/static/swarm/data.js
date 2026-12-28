/* Lobby.gg — Swarm: Data, i18n (uk/ru/en/de), 3 Difficulties, 3 Stages, 8 Heroes + Active Skills,
 * 3 Outfits, 3 Arenas, 16 Weapons (Lv 8) + 16 Evolutions + Ascension, 8 Passives, 18 Relics,
 * 4 Mid-Stage Events, Endless Bonuses, 13 Enemies + 5 Bosses/Mini-Bosses & Weapon SFX */
(function (w) {
  'use strict';

  const DICT = {
    uk: {
      title: 'Рій',
      pitch: 'Три етапи виживання. Пробийся крізь дахи, затоплене метро й крижану гавань.',
      play: 'Грати',
      play_d: '3 етапи по 4 хв, далі — безкінечно',
      continue_run: 'Продовжити бій',
      continue_d: 'Відновити незавершений забіг',
      shop: 'Апгрейди',
      shop_d: 'Постійні покращення за монети',
      heroes_lbl: 'Герой',
      coins: 'Монети',
      kills: 'Вбито',
      lvl: 'Рів',
      wave: 'Етап',
      stage_lbl: 'Етап',
      hp: 'Здоровʼя',
      arsenal: 'Арсенал',
      relics_lbl: 'Реліквії',
      boss: 'БОС',
      miniboss: 'МІНІ-БОС',
      endless: 'Безкінечно',
      endless_btn: 'Безкінечний режим',
      endless_arena: 'Арена для безкінечного',
      finish_btn: 'Завершити перемогу',
      choose_upg: 'Обери покращення',
      choose_relic: 'Реліквія боса',
      choose_altar: 'Проклятий вівтар',
      altar_decline: 'Відмовитися',
      reroll_btn: 'Оновити',
      revive_banner: 'ВІДРОДЖЕННЯ!',
      evo_tag: 'ЕВОЛЮЦІЯ',
      asc_tag: 'ПІДНЕСЕННЯ',
      relic_tag: 'РЕЛІКВІЯ',
      bonus_tag: 'БОНУС',
      pact_tag: 'ПАКТ',
      new_tag: 'НОВЕ',
      max_tag: 'МАКС',
      chest_title: 'Скриня здобичі!',
      hand_lbl: 'Рука керування',
      hand_right: 'Права',
      hand_left: 'Ліва',
      dmg_nums: 'Числа урону',
      keys_hint: 'WASD — рух • Space — навичка • Shift — ривок • B — викликати боса • 1/2/3 — вибір • R — оновити',
      board_aria: 'Арена гри Рій',
      paused: 'Пауза',
      shop_buy: 'Купити',
      shop_max: 'Макс',
      not_enough: 'Мало монет',
      how1_t: 'Рух, навичка і ривок',
      how1_d: 'Зброя стріляє сама. Використовуй Space (навичка героя) і Shift (ривок), щоб вижити.',
      how2_t: 'Еволюція і Піднесення',
      how2_d: 'Прокачай зброю до 8 рівня + парну пасивку для еволюції, а потім піднеси її ще вище.',
      how3_t: '3 етапи, події і боси',
      how3_d: 'Дахи, метро й гавань мають власні небезпеки та події. Переможи боса і пройди в портал.',
      // Difficulties
      diff_lbl: 'Складність',
      diff_normal: 'Звичайна',
      diff_hard: 'Важка',
      diff_nightmare: 'Кошмар',
      diff_lock_hard: 'Переможи на Звичайній',
      diff_lock_nightmare: 'Переможи на Важкій',
      // Active controls & stage HUD
      btn_skill: 'Навичка',
      btn_dash: 'Ривок',
      btn_call_boss: 'Бос +25%',
      boss_called: 'БОСА ВИКЛИКАНО! +25% НАГОРОДИ',
      gate_open: 'ПОРТАЛ ВІДКРИТО — ЙДИ ДО БРАМИ',
      stage_enter_1: 'ЕТАП 1: ДАХИ МЕГАПОЛІСА',
      stage_enter_2: 'ЕТАП 2: ЗАТОПЛЕНЕ МЕТРО',
      stage_enter_3: 'ЕТАП 3: КРИЖАНА ГАВАНЬ',
      haz_lightning: 'УВАГА: РОЗРЯД ПІЛОНА',
      haz_train: 'УВАГА: ПОЇЗД НА КОЛІЇ!',
      haz_crane: 'УВАГА: СКИД КРАНА!',
      // Mid-stage events
      ev_hunt: 'ПОЛЮВАННЯ НА ЕЛІТУ',
      ev_hunt_done: 'ЕЛІТУ ЗНИЩЕНО! +СКРИНЯ',
      ev_beacon: 'ЗАХИСТИ МАЯК',
      ev_beacon_done: 'МАЯК ЗАРЯДЖЕНО! +СКРИНЯ',
      ev_altar: 'ПРОКЛЯТИЙ ВІВТАР ПОРУЧ',
      ev_supply: 'СКИД ПРИПАСІВ ПІД ВОГНЕМ',
      ev_supply_done: 'ПРИПАСИ ЗАХОПЛЕНО!',
      // Cursed Altar pacts
      pact_blood: 'Кривавий пакт', pact_blood_d: '+30% урону, але -20% макс. HP',
      pact_frenzy: 'Пакт шаленства', pact_frenzy_d: '-18% кд і +15% швидкість, але +25% вхідного урону',
      pact_greed: 'Пакт жадібності', pact_greed_d: '+60% монет і +25% досвіду, але вороги на 20% швидші',
      pact_glass: 'Скляна гармата', pact_glass_d: '+25% шанс криту і +40% сила криту, але -3 броні',
      // Endless bonuses
      eb_might: 'Сила +8%', eb_might_d: 'Постійно +8% до всього урону',
      eb_haste: 'Темп +5%', eb_haste_d: '-5% перезарядки та +4% швидкості руху',
      eb_vital: 'Живучість', eb_vital_d: '+18 макс. HP і миттєве лікування 35% HP',
      eb_crit: 'Точність', eb_crit_d: '+4% шанс криту і +12% сила криту',
      eb_greed: 'Скарбниця', eb_greed_d: '+35 монет і +10% до рахунку',
      // Heroes (8) + Active Skills
      h_kira: 'Кіра', h_kira_d: 'Пульс-дротик • Фазовий залп',
      h_bram: 'Брам', h_bram_d: 'Кільце пил • Залізний бастіон',
      h_vex: 'Векс', h_vex_d: 'Дугова котушка • Буря розрядів',
      h_nyx: 'Нікс', h_nyx_d: 'Коса розлому • Тіньовий розтин',
      h_kael: 'Каель', h_kael_d: 'Шлак-міномет • Орбітальний залп',
      h_freya: 'Фрея', h_freya_d: 'Кріо-уламки • Крижана вʼязниця',
      h_sable: 'Сейбл', h_sable_d: 'Дрон «Гадюка» • Рій дронів',
      h_orin: 'Орін', h_orin_d: 'Диск-рикошет • Вихор клинків',
      sk_kira: 'Фазовий залп', sk_bram: 'Бастіон', sk_vex: 'Буря', sk_nyx: 'Розтин',
      sk_kael: 'Залп', sk_freya: 'Кріо-шторм', sk_sable: 'Рій дронів', sk_orin: 'Вихор',
      // Weapons (16)
      w_dart: 'Пульс-дротик', w_dart_d: 'Швидкий заряд у найближчого ворога',
      w_saw: 'Кільце пил', w_saw_d: 'Обертові леза навколо героя',
      w_arc: 'Дугова котушка', w_arc_d: 'Ланцюгова блискавка по натовпу',
      w_scythe: 'Коса розлому', w_scythe_d: 'Бумеранг, що прорізає ворогів наскрізь',
      w_mortar: 'Шлак-міномет', w_mortar_d: 'Плазмові снаряди з вибуховою хвилею',
      w_nova: 'Пульс-нова', w_nova_d: 'Ударна хвиля навколо героя з відкиданням',
      w_laser: 'Призма-промінь', w_laser_d: 'Лазерний промінь, що змітає сектор',
      w_drone: 'Дрон «Гадюка»', w_drone_d: 'Автономний дрон із мікроракетами',
      w_frost: 'Кріо-уламки', w_frost_d: 'Віяло крижаних голок, що сповільнює ворогів',
      w_acid: 'Кислотна колба', w_acid_d: 'Залишає токсичні калюжі на арені',
      w_flame: 'Піро-струмінь', w_flame_d: 'Вогнеметний конус, що підпалює ворогів попереду',
      w_chakram: 'Диск-рикошет', w_chakram_d: 'Енергодиск, що відскакує між ворогами',
      w_mine: 'Проксі-міни', w_mine_d: 'Міни, які вибухають при наближенні натовпу',
      w_spear: 'Рейковий спис', w_spear_d: 'Надшвидкий спис, що пробиває лінію ворогів',
      w_vortex: 'Граві-вир', w_vortex_d: 'Сингулярність, що стягує й розчавлює ворогів',
      w_turret: 'Авто-турель', w_turret_d: 'Ставить на арені турель із швидким вогнем',
      // Evolutions (all 16)
      e_dart: 'Рейлшторм', e_dart_d: 'Подвійні пробивні рейкові залпи',
      e_saw: 'Ореол жнив', e_saw_d: '6 велетенських багряних пил на шаленій швидкості',
      e_arc: 'Буря Тесли', e_arc_d: 'Шторм із 6 стрибків і розрядами по площі',
      e_scythe: 'Жнець затемнення', e_scythe_d: 'Подвійні гігантські коси з гарантованим критом',
      e_mortar: 'Пекельний дощ', e_mortar_d: 'Касетний обстріл із палаючими кратерами',
      e_nova: 'Наднова', e_nova_d: 'Подвійна руйнівна хвиля з потужним відкиданням',
      e_laser: 'Промінь Геліоса', e_laser_d: 'Подвійні плазмові промені з гарантованим критом',
      e_drone: 'Авіаносець рою', e_drone_d: 'Два ударних дрони із залпами мікроракет',
      e_frost: 'Абсолютний нуль', e_frost_d: 'Крижана нова 360°, що заморожує натовп',
      e_acid: 'Чумний чан', e_acid_d: 'Велетенські кислотні басейни високої їдкості',
      e_flame: 'Сонячний спалах', e_flame_d: 'Потрійний вихор плазми з палаючим слідом',
      e_chakram: 'Гіпер-чакрам', e_chakram_d: '3 гігантські диски з 10 відскоками',
      e_mine: 'Касетне поле', e_mine_d: 'Потужні міни з ланцюговими суб-вибухами',
      e_spear: 'Спис Валькірії', e_spear_d: 'Потрійні золоті списи з гарантованим критом',
      e_vortex: 'Чорна діра', e_vortex_d: 'Велетенський вир, що всмоктує всю хвилю',
      e_turret: 'Бастіон Гатлінга', e_turret_d: 'Подвійні важкі турелі з вибуховими зарядами',
      asc_desc: 'Піднесення: +45% урону, -18% кд, +20% площі та пробиття',
      // Passives (8)
      p_haste: 'Турбо-кеди', p_haste_d: '+10% швидкості руху',
      p_rapid: 'Розгін', p_rapid_d: '-9% перезарядки зброї',
      p_might: 'Ядро сили', p_might_d: '+14% до всього урону',
      p_area: 'Підсилювач', p_area_d: '+12% площі та радіуса',
      p_magnet: 'Флюкс-магніт', p_magnet_d: '+25% радіуса підбору',
      p_armor: 'Бронеплити', p_armor_d: '+1.5 броні та +15 макс. HP',
      p_regen: 'Наніти', p_regen_d: '+0.6 HP/с регенерації',
      p_crit: 'Крит-лінза', p_crit_d: '+8% шанс криту, +20% сила криту',
      // 18 Relics
      r_blood_engine: 'Кривавий двигун', r_blood_engine_d: 'Вбивство лікує +1.5 HP, але регенерація вимкнена',
      r_glass_reactor: 'Скляний реактор', r_glass_reactor_d: '+40% урону, але -25% макс. HP',
      r_overdrive_core: 'Ядро форсажу', r_overdrive_core_d: '-35% кд навички та ударна хвиля при активації',
      r_dash_nova: 'Імпульс ривка', r_dash_nova_d: 'Ривок залишає вибух, що сповільнює ворогів',
      r_chain_detonator: 'Ланцюговий детонатор', r_chain_detonator_d: 'Вороги вибухають при смерті на 35% їхнього HP',
      r_berserk_heart: 'Серце берсерка', r_berserk_heart_d: 'До +60% урону і +25% швидкості при низькому HP',
      r_vampiric_crits: 'Вампірський крит', r_vampiric_crits_d: 'Крити лікують +2 HP і скорочують кд навички на 0.25с',
      r_frostbite_touch: 'Дотик морозу', r_frostbite_touch_d: 'Усі удари сповільнюють; сповільнені отримують +25% урону',
      r_executioner_edge: 'Лезо ката', r_executioner_edge_d: 'Страта ворогів <18% HP; +30% урону босам <30% HP',
      r_kinetic_shield: 'Кінетичний щит', r_kinetic_shield_d: 'Кожні 12с поглинає 1 удар і відкидає натовп',
      r_magnet_storm: 'Магнітна буря', r_magnet_storm_d: 'Кожні 8 уламків XP бʼють блискавкою у ворога',
      r_turret_overclock: 'Опорний режим', r_turret_overclock_d: 'Стій 1с: +35% темпу вогню та +4 броні',
      r_momentum_drive: 'Інерційний привід', r_momentum_drive_d: 'Безперервний рух дає до +30% швидкості і криту',
      r_greed_catalyst: 'Каталізатор золота', r_greed_catalyst_d: '+1% урону за кожні 25 монет (до +50%) і +35% монет',
      r_ricochet_prism: 'Призма пробиття', r_ricochet_prism_d: 'Усі снаряди отримують +2 пробиття і +20% швидкості',
      r_titan_plating: 'Титанові шипи', r_titan_plating_d: '+5 броні, +40 макс. HP і 45 урону у відповідь',
      r_time_dilator: 'Хроно-гальмо', r_time_dilator_d: 'Отримавши удар, сповільнює ворогів на 50% на 2.5с',
      r_double_echo: 'Подвійне відлуння', r_double_echo_d: 'Кожен 6-й постріл викликає додаткову ударну хвилю',
      // Permanent Upgrades (6)
      s_hp: 'Здоровʼя (+HP)', s_spd: 'Швидкість (+Рух)', s_magnet: 'Магніт (+Збір)',
      s_revive: 'Відродження (+Життя)', s_dmg: 'Урон (+Сила)', s_reroll: 'Оновлення (+Вибір)',
      // Bosses & Mini-Bosses
      b_crusher: 'Дред-трощильник',
      b_matriarch: 'Вольт-матріарх',
      b_apex: 'Оверлорд Апекс',
      b_warden: 'Кріо-вартовий',
      b_hydra: 'Неонова Гідра',
      // Pickups
      pk_magnet: 'МАГНІТ!', pk_bomb: 'ВИБУХ!', pk_heal: '+HP',
      // Cosmetics Shop
      tab_outfit: 'Костюми',
      tab_arena: 'Арени',
      out_classic: 'Стандарт',
      out_stealth: 'Тіньовий',
      out_gilded: 'Золотий',
      ar_rooftops: 'Дахи мегаполіса',
      ar_metro: 'Затоплене метро',
      ar_harbour: 'Крижана гавань'
    },
    ru: {
      title: 'Рой',
      pitch: 'Три этапа выживания. Прорвись через крыши, затопленное метро и ледяную гавань.',
      play: 'Играть',
      play_d: '3 этапа по 4 мин, дальше — бесконечно',
      continue_run: 'Продолжить бой',
      continue_d: 'Восстановить незавершённый забег',
      shop: 'Апгрейды',
      shop_d: 'Постоянные улучшения за монеты',
      heroes_lbl: 'Герой',
      coins: 'Монеты',
      kills: 'Убито',
      lvl: 'Ур',
      wave: 'Этап',
      stage_lbl: 'Этап',
      hp: 'Здоровье',
      arsenal: 'Арсенал',
      relics_lbl: 'Реликвии',
      boss: 'БОСС',
      miniboss: 'МИНИ-БОСС',
      endless: 'Бесконечно',
      endless_btn: 'Бесконечный режим',
      endless_arena: 'Арена для бесконечного',
      finish_btn: 'Завершить победу',
      choose_upg: 'Выбери улучшение',
      choose_relic: 'Реликвия босса',
      choose_altar: 'Проклятый алтарь',
      altar_decline: 'Отказаться',
      reroll_btn: 'Обновить',
      revive_banner: 'ВОЗРОЖДЕНИЕ!',
      evo_tag: 'ЭВОЛЮЦИЯ',
      asc_tag: 'ВОЗНЕСЕНИЕ',
      relic_tag: 'РЕЛИКВИЯ',
      bonus_tag: 'БОНУС',
      pact_tag: 'ПАКТ',
      new_tag: 'НОВОЕ',
      max_tag: 'МАКС',
      chest_title: 'Сундук добычи!',
      hand_lbl: 'Рука управления',
      hand_right: 'Правая',
      hand_left: 'Левая',
      dmg_nums: 'Числа урона',
      keys_hint: 'WASD — движение • Space — навык • Shift — рывок • B — вызвать босса • 1/2/3 — выбор • R — реролл',
      board_aria: 'Арена игры Рой',
      paused: 'Пауза',
      shop_buy: 'Купить',
      shop_max: 'Макс',
      not_enough: 'Мало монет',
      how1_t: 'Движение, навык и рывок',
      how1_d: 'Оружие стреляет само. Используй Space (навык героя) и Shift (рывок), чтобы выжить.',
      how2_t: 'Эволюция и Вознесение',
      how2_d: 'Прокачай оружие до 8 уровня + парную пассивку для эволюции, а затем вознеси его ещё выше.',
      how3_t: '3 этапа, события и боссы',
      how3_d: 'Крыши, метро и гавань несут свои угрозы и события. Убей босса и войди в портал.',
      diff_lbl: 'Сложность',
      diff_normal: 'Обычная',
      diff_hard: 'Тяжёлая',
      diff_nightmare: 'Кошмар',
      diff_lock_hard: 'Победи на Обычной',
      diff_lock_nightmare: 'Победи на Тяжёлой',
      btn_skill: 'Навык',
      btn_dash: 'Рывок',
      btn_call_boss: 'Босс +25%',
      boss_called: 'БОСС ВЫЗВАН! +25% НАГРАДЫ',
      gate_open: 'ПОРТАЛ ОТКРЫТ — ВОЙДИ В ВРАТА',
      stage_enter_1: 'ЭТАП 1: КРЫШИ МЕГАПОЛИСА',
      stage_enter_2: 'ЭТАП 2: ЗАТОПЛЕННОЕ МЕТРО',
      stage_enter_3: 'ЭТАП 3: ЛЕДЯНАЯ ГАВАНЬ',
      haz_lightning: 'ВНИМАНИЕ: РАЗРЯД ПИЛОНА',
      haz_train: 'ВНИМАНИЕ: ПОЕЗД НА ПУТИ!',
      haz_crane: 'ВНИМАНИЕ: СБРОС КРАНА!',
      ev_hunt: 'ОХОТА НА ЭЛИТУ',
      ev_hunt_done: 'ЭЛИТА УНИЧТОЖЕНА! +СУНДУК',
      ev_beacon: 'ЗАЩИТИ МАЯК',
      ev_beacon_done: 'МАЯК ЗАРЯЖЕН! +СУНДУК',
      ev_altar: 'ПРОКЛЯТЫЙ АЛТАРЬ РЯДОМ',
      ev_supply: 'СБРОС ПРИПАСОВ ПОД ОГНЁМ',
      ev_supply_done: 'ПРИПАСЫ ЗАХВАЧЕНЫ!',
      pact_blood: 'Кровавый пакт', pact_blood_d: '+30% урона, но -20% макс. HP',
      pact_frenzy: 'Пакт ярости', pact_frenzy_d: '-18% кд и +15% скорость, но +25% входящего урона',
      pact_greed: 'Пакт жадности', pact_greed_d: '+60% монет и +25% опыта, но враги на 20% быстрее',
      pact_glass: 'Стеклянная пушка', pact_glass_d: '+25% шанс крита и +40% сила крита, но -3 брони',
      eb_might: 'Сила +8%', eb_might_d: 'Постоянно +8% ко всему урону',
      eb_haste: 'Темп +5%', eb_haste_d: '-5% перезарядки и +4% скорости движения',
      eb_vital: 'Живучесть', eb_vital_d: '+18 макс. HP и мгновенное лечение 35% HP',
      eb_crit: 'Точность', eb_crit_d: '+4% шанс крита и +12% сила крита',
      eb_greed: 'Казна', eb_greed_d: '+35 монет и +10% к счёту',
      h_kira: 'Кира', h_kira_d: 'Пульс-дротик • Фазовый залп',
      h_bram: 'Брам', h_bram_d: 'Кольцо пил • Железный бастион',
      h_vex: 'Векс', h_vex_d: 'Дуговая катушка • Буря разрядов',
      h_nyx: 'Никс', h_nyx_d: 'Коса разлома • Теневой разрез',
      h_kael: 'Каэль', h_kael_d: 'Шлак-миномёт • Орбитальный залп',
      h_freya: 'Фрея', h_freya_d: 'Крио-осколки • Ледяная тюрьма',
      h_sable: 'Сейбл', h_sable_d: 'Дрон «Гадюка» • Рой дронов',
      h_orin: 'Орин', h_orin_d: 'Диск-рикошет • Вихрь клинков',
      sk_kira: 'Залп', sk_bram: 'Бастион', sk_vex: 'Буря', sk_nyx: 'Разрез',
      sk_kael: 'Обстрел', sk_freya: 'Крио-шторм', sk_sable: 'Рой дронов', sk_orin: 'Вихрь',
      w_dart: 'Пульс-дротик', w_dart_d: 'Быстрый заряд в ближайшего врага',
      w_saw: 'Кольцо пил', w_saw_d: 'Вращающиеся лезвия вокруг героя',
      w_arc: 'Дуговая катушка', w_arc_d: 'Цепная молния по толпе',
      w_scythe: 'Коса разлома', w_scythe_d: 'Бумеранг, прорезающий врагов насквозь',
      w_mortar: 'Шлак-миномёт', w_mortar_d: 'Плазменные снаряды со взрывной волной',
      w_nova: 'Пульс-нова', w_nova_d: 'Ударная волна вокруг героя с отбрасыванием',
      w_laser: 'Призма-луч', w_laser_d: 'Лазерный луч, сметающий сектор',
      w_drone: 'Дрон «Гадюка»', w_drone_d: 'Автономный дрон с микроракетами',
      w_frost: 'Крио-осколки', w_frost_d: 'Веер ледяных игл, замедляющий врагов',
      w_acid: 'Кислотная колба', w_acid_d: 'Оставляет токсичные лужи на арене',
      w_flame: 'Пиро-струя', w_flame_d: 'Огнемётный конус, сжигающий врагов впереди',
      w_chakram: 'Диск-рикошет', w_chakram_d: 'Энергодиск, отскакивающий между врагами',
      w_mine: 'Прокси-мины', w_mine_d: 'Мины, взрывающиеся при приближении толпы',
      w_spear: 'Рельсовое копьё', w_spear_d: 'Сверхбыстрое копьё, пробивающее строй врагов',
      w_vortex: 'Грави-вихрь', w_vortex_d: 'Сингулярность, стягивающая и дробящая врагов',
      w_turret: 'Авто-турель', w_turret_d: 'Ставит на арене скорострельную мини-турель',
      e_dart: 'Рейлшторм', e_dart_d: 'Двойные пробивные рельсовые залпы',
      e_saw: 'Ореол жатвы', e_saw_d: '6 огромных багровых пил на бешеной скорости',
      e_arc: 'Буря Теслы', e_arc_d: 'Шторм из 6 скачков и разрядов по площади',
      e_scythe: 'Жнец затмения', e_scythe_d: 'Двойные гигантские косы с гарантированным критом',
      e_mortar: 'Адский дождь', e_mortar_d: 'Кассетный обстрел с горящими кратерами',
      e_nova: 'Сверхновая', e_nova_d: 'Двойная сокрушительная волна с мощным отбросом',
      e_laser: 'Луч Гелиоса', e_laser_d: 'Двойные плазменные лучи с гарантированным критом',
      e_drone: 'Авианосец роя', e_drone_d: 'Два боевых дрона с залпами микроракет',
      e_frost: 'Абсолютный ноль', e_frost_d: 'Ледяная нова 360°, замораживающая толпу',
      e_acid: 'Чумной чан', e_acid_d: 'Огромные кислотные бассейны высокой едкости',
      e_flame: 'Солнечная вспышка', e_flame_d: 'Тройной вихрь плазмы с пылающим следом',
      e_chakram: 'Гипер-чакрам', e_chakram_d: '3 гигантских диска с 10 отскоками',
      e_mine: 'Кассетное поле', e_mine_d: 'Мощные мины с цепными суб-взрывами',
      e_spear: 'Копьё Валькирии', e_spear_d: 'Тройные золотые копья с гарантированным критом',
      e_vortex: 'Чёрная дыра', e_vortex_d: 'Огромный вихрь, затягивающий всю волну',
      e_turret: 'Бастион Гатлинга', e_turret_d: 'Двойные тяжёлые турели со взрывными зарядами',
      asc_desc: 'Вознесение: +45% урона, -18% кд, +20% площади и пробития',
      p_haste: 'Турбо-кеды', p_haste_d: '+10% скорости движения',
      p_rapid: 'Разгон', p_rapid_d: '-9% перезарядки оружия',
      p_might: 'Ядро силы', p_might_d: '+14% ко всему урону',
      p_area: 'Усилитель', p_area_d: '+12% площади и радиуса',
      p_magnet: 'Флюкс-магнит', p_magnet_d: '+25% радиуса подбора',
      p_armor: 'Бронеплиты', p_armor_d: '+1.5 брони и +15 макс. HP',
      p_regen: 'Наниты', p_regen_d: '+0.6 HP/с регенерации',
      p_crit: 'Крит-линза', p_crit_d: '+8% шанс крита, +20% сила крита',
      r_blood_engine: 'Кровавый движок', r_blood_engine_d: 'Убийство лечит +1.5 HP, но регенерация отключена',
      r_glass_reactor: 'Стеклянный реактор', r_glass_reactor_d: '+40% урона, но -25% макс. HP',
      r_overdrive_core: 'Ядро форсажа', r_overdrive_core_d: '-35% кд навыка и ударная волна при активации',
      r_dash_nova: 'Импульс рывка', r_dash_nova_d: 'Рывок оставляет взрыв, замедляющий врагов',
      r_chain_detonator: 'Цепной детонатор', r_chain_detonator_d: 'Враги взрываются при смерти на 35% их HP',
      r_berserk_heart: 'Сердце берсерка', r_berserk_heart_d: 'До +60% урона и +25% скорости при низком HP',
      r_vampiric_crits: 'Вампирский крит', r_vampiric_crits_d: 'Криты лечат +2 HP и снижают кд навыка на 0.25с',
      r_frostbite_touch: 'Прикосновение льда', r_frostbite_touch_d: 'Все удары замедляют; замедленные получают +25% урона',
      r_executioner_edge: 'Клинок палача', r_executioner_edge_d: 'Казнь врагов <18% HP; +30% урона боссам <30% HP',
      r_kinetic_shield: 'Кинетический щит', r_kinetic_shield_d: 'Каждые 12с поглощает 1 удар и отбрасывает толпу',
      r_magnet_storm: 'Магнитная буря', r_magnet_storm_d: 'Каждые 8 осколков XP бьют молнией во врага',
      r_turret_overclock: 'Опорный режим', r_turret_overclock_d: 'Стой 1с: +35% скорострельности и +4 брони',
      r_momentum_drive: 'Инерционный привод', r_momentum_drive_d: 'Непрерывный бег даёт до +30% скорости и крита',
      r_greed_catalyst: 'Катализатор золота', r_greed_catalyst_d: '+1% урона за каждые 25 монет (до +50%) и +35% монет',
      r_ricochet_prism: 'Призма пробития', r_ricochet_prism_d: 'Все снаряды получают +2 пробития и +20% скорости',
      r_titan_plating: 'Титановые шипы', r_titan_plating_d: '+5 брони, +40 макс. HP и 45 урона в ответ',
      r_time_dilator: 'Хроно-тормоз', r_time_dilator_d: 'При получении урона замедляет врагов на 50% на 2.5с',
      r_double_echo: 'Двойное эхо', r_double_echo_d: 'Каждый 6-й выстрел создаёт дополнительную ударную волну',
      s_hp: 'Здоровье (+HP)', s_spd: 'Скорость (+Ход)', s_magnet: 'Магнит (+Сбор)',
      s_revive: 'Возрождение (+Жизнь)', s_dmg: 'Урон (+Сила)', s_reroll: 'Реролл (+Выбор)',
      b_crusher: 'Дред-крушитель',
      b_matriarch: 'Вольт-матриарх',
      b_apex: 'Оверлорд Апекс',
      b_warden: 'Крио-страж',
      b_hydra: 'Неоновая Гидра',
      pk_magnet: 'МАГНИТ!', pk_bomb: 'ВЗРЫВ!', pk_heal: '+HP',
      tab_outfit: 'Костюмы',
      tab_arena: 'Арены',
      out_classic: 'Стандарт',
      out_stealth: 'Теневой',
      out_gilded: 'Золотой',
      ar_rooftops: 'Крыши мегаполиса',
      ar_metro: 'Затопленное метро',
      ar_harbour: 'Ледяная гавань'
    },
    en: {
      title: 'Swarm',
      pitch: 'Three stages of survival. Fight through rooftops, flooded metro and frozen harbour.',
      play: 'Play',
      play_d: '3 stages x 4 min, then endless',
      continue_run: 'Continue Run',
      continue_d: 'Resume your unfinished run',
      shop: 'Upgrades',
      shop_d: 'Permanent upgrades with coins',
      heroes_lbl: 'Hero',
      coins: 'Coins',
      kills: 'Kills',
      lvl: 'Lv',
      wave: 'Stage',
      stage_lbl: 'Stage',
      hp: 'Health',
      arsenal: 'Arsenal',
      relics_lbl: 'Relics',
      boss: 'BOSS',
      miniboss: 'MINI-BOSS',
      endless: 'Endless',
      endless_btn: 'Keep Going (Endless)',
      endless_arena: 'Endless arena',
      finish_btn: 'Claim Victory',
      choose_upg: 'Choose an upgrade',
      choose_relic: 'Boss Relic',
      choose_altar: 'Cursed Altar',
      altar_decline: 'Walk Away',
      reroll_btn: 'Reroll',
      revive_banner: 'REVIVED!',
      evo_tag: 'EVOLUTION',
      asc_tag: 'ASCENDED',
      relic_tag: 'RELIC',
      bonus_tag: 'BONUS',
      pact_tag: 'PACT',
      new_tag: 'NEW',
      max_tag: 'MAX',
      chest_title: 'Supply Chest!',
      hand_lbl: 'Steering hand',
      hand_right: 'Right',
      hand_left: 'Left',
      dmg_nums: 'Damage numbers',
      keys_hint: 'WASD — move • Space — skill • Shift — dash • B — call boss • 1/2/3 — pick • R — reroll',
      board_aria: 'Swarm arena',
      paused: 'Paused',
      shop_buy: 'Buy',
      shop_max: 'Max',
      not_enough: 'Not enough coins',
      how1_t: 'Move, Skill & Dash',
      how1_d: 'Weapons fire automatically. Use Space (hero skill) and Shift (dash) to survive.',
      how2_t: 'Evolution & Ascension',
      how2_d: 'Max a weapon to Lv 8 + its matching passive to evolve it, then ascend it once more.',
      how3_t: '3 Stages, Events & Bosses',
      how3_d: 'Rooftops, Metro and Harbour each bring hazards and events. Slay the boss and enter the gate.',
      diff_lbl: 'Difficulty',
      diff_normal: 'Normal',
      diff_hard: 'Hard',
      diff_nightmare: 'Nightmare',
      diff_lock_hard: 'Win on Normal to unlock',
      diff_lock_nightmare: 'Win on Hard to unlock',
      btn_skill: 'Skill',
      btn_dash: 'Dash',
      btn_call_boss: 'Boss +25%',
      boss_called: 'BOSS SUMMONED! +25% REWARD',
      gate_open: 'GATE OPEN — ENTER PORTAL',
      stage_enter_1: 'STAGE 1: CITY ROOFTOPS',
      stage_enter_2: 'STAGE 2: FLOODED METRO',
      stage_enter_3: 'STAGE 3: FROZEN HARBOUR',
      haz_lightning: 'WARNING: PYLON STRIKE',
      haz_train: 'WARNING: EXPRESS TRAIN!',
      haz_crane: 'WARNING: CRANE DROP!',
      ev_hunt: 'ELITE HUNT',
      ev_hunt_done: 'ELITES SLAIN! +CHEST',
      ev_beacon: 'DEFEND THE BEACON',
      ev_beacon_done: 'BEACON CHARGED! +CHEST',
      ev_altar: 'CURSED ALTAR NEARBY',
      ev_supply: 'SUPPLY DROP UNDER FIRE',
      ev_supply_done: 'SUPPLY CLAIMED!',
      pact_blood: 'Blood Pact', pact_blood_d: '+30% all damage, but -20% max HP',
      pact_frenzy: 'Frenzy Pact', pact_frenzy_d: '-18% cooldown & +15% speed, but +25% damage taken',
      pact_greed: 'Greed Pact', pact_greed_d: '+60% coins & +25% XP, but enemies move 20% faster',
      pact_glass: 'Glass Cannon', pact_glass_d: '+25% crit chance & +40% crit dmg, but -3 armor',
      eb_might: 'Might +8%', eb_might_d: 'Permanently +8% all damage',
      eb_haste: 'Tempo +5%', eb_haste_d: '-5% weapon cooldown & +4% move speed',
      eb_vital: 'Vitality', eb_vital_d: '+18 max HP & heal 35% HP now',
      eb_crit: 'Precision', eb_crit_d: '+4% crit chance & +12% crit damage',
      eb_greed: 'Bounty', eb_greed_d: '+35 coins & +10% score bonus',
      h_kira: 'Kira', h_kira_d: 'Pulse Dart • Phase Barrage',
      h_bram: 'Bram', h_bram_d: 'Saw Ring • Iron Bastion',
      h_vex: 'Vex', h_vex_d: 'Arc Coil • Arc Tempest',
      h_nyx: 'Nyx', h_nyx_d: 'Rift Scythe • Phantom Cleave',
      h_kael: 'Kael', h_kael_d: 'Slag Mortar • Orbital Salvo',
      h_freya: 'Freya', h_freya_d: 'Cryo Shards • Glacial Prison',
      h_sable: 'Sable', h_sable_d: 'Viper Drone • Drone Swarm',
      h_orin: 'Orin', h_orin_d: 'Ricochet Disc • Blade Vortex',
      sk_kira: 'Barrage', sk_bram: 'Bastion', sk_vex: 'Tempest', sk_nyx: 'Cleave',
      sk_kael: 'Salvo', sk_freya: 'Glacier', sk_sable: 'Swarm', sk_orin: 'Vortex',
      w_dart: 'Pulse Dart', w_dart_d: 'Fast bolt aimed at the nearest foe',
      w_saw: 'Saw Ring', w_saw_d: 'Orbiting buzzsaws slicing around you',
      w_arc: 'Arc Coil', w_arc_d: 'Chain lightning jumping across the crowd',
      w_scythe: 'Rift Scythe', w_scythe_d: 'Piercing boomerang cleaver',
      w_mortar: 'Slag Mortar', w_mortar_d: 'Lobbed plasma shells with blast rings',
      w_nova: 'Pulse Nova', w_nova_d: 'Shockwave ring that knocks foes back',
      w_laser: 'Prism Beam', w_laser_d: 'Sweeping laser beam cutting sectors',
      w_drone: 'Viper Drone', w_drone_d: 'Autonomous drone firing micro-missiles',
      w_frost: 'Cryo Shards', w_frost_d: 'Fan of ice shards that chill & slow foes',
      w_acid: 'Acid Flask', w_acid_d: 'Leaves burning toxic puddles on the floor',
      w_flame: 'Pyro Jet', w_flame_d: 'Scorching flame cone burning foes ahead',
      w_chakram: 'Ricochet Disc', w_chakram_d: 'Energy disc bouncing from foe to foe',
      w_mine: 'Prox Mines', w_mine_d: 'Proximity mines blasting crowds on contact',
      w_spear: 'Rail Lance', w_spear_d: 'Hyper-velocity javelin piercing whole lines',
      w_vortex: 'Gravity Well', w_vortex_d: 'Singularity pulling and crushing enemies',
      w_turret: 'Auto Sentry', w_turret_d: 'Deploys a rapid-fire mini-turret',
      e_dart: 'Railstorm', e_dart_d: 'Twin piercing rail-bolts at hyper cadence',
      e_saw: 'Grinder Halo', e_saw_d: '6 giant crimson saws at lethal RPM',
      e_arc: 'Tesla Tempest', e_arc_d: '6-jump storm lightning with AoE shocks',
      e_scythe: 'Eclipse Reaper', e_scythe_d: 'Twin giant guaranteed-crit scythes',
      e_mortar: 'Hellfire Rain', e_mortar_d: 'Cluster barrage leaving burning craters',
      e_nova: 'Supernova', e_nova_d: 'Double shockwave ring shattering nearby crowds',
      e_laser: 'Helios Sweeper', e_laser_d: 'Twin sweeping plasma beams with guaranteed crits',
      e_drone: 'Swarm Carrier', e_drone_d: 'Dual gunships firing homing micro-missile salvos',
      e_frost: 'Absolute Zero', e_frost_d: '360° cryo nova that freezes crowds solid',
      e_acid: 'Plague Vat', e_acid_d: 'Massive corrosive pools melting armor fast',
      e_flame: 'Solar Flare', e_flame_d: 'Triple plasma jets leaving scorching trails',
      e_chakram: 'Hyper Chakram', e_chakram_d: '3 giant discs ricocheting 10 times',
      e_mine: 'Cluster Field', e_mine_d: 'Massive mines with chain sub-blasts',
      e_spear: 'Valkyrie Pike', e_spear_d: 'Triple golden lances with guaranteed crits',
      e_vortex: 'Black Hole', e_vortex_d: 'Huge singularity dragging whole packs in',
      e_turret: 'Gatling Bastion', e_turret_d: 'Dual heavy turrets firing explosive rounds',
      asc_desc: 'Ascension: +45% damage, -18% cooldown, +20% area & pierce',
      p_haste: 'Turbo Boots', p_haste_d: '+10% move speed',
      p_rapid: 'Overclock', p_rapid_d: '-9% weapon cooldown',
      p_might: 'Power Core', p_might_d: '+14% all damage',
      p_area: 'Amplifier', p_area_d: '+12% weapon area & size',
      p_magnet: 'Flux Magnet', p_magnet_d: '+25% pickup radius',
      p_armor: 'Plating', p_armor_d: '+1.5 armor & +15 max HP',
      p_regen: 'Nanites', p_regen_d: '+0.6 HP/s regen',
      p_crit: 'Crit Lens', p_crit_d: '+8% crit chance, +20% crit dmg',
      r_blood_engine: 'Blood Engine', r_blood_engine_d: 'Kills heal +1.5 HP, but passive regen is disabled',
      r_glass_reactor: 'Glass Reactor', r_glass_reactor_d: '+40% all damage, but -25% max HP',
      r_overdrive_core: 'Overdrive Core', r_overdrive_core_d: '-35% skill cooldown & triggers a shockwave on cast',
      r_dash_nova: 'Dash Nova', r_dash_nova_d: 'Dashing leaves an explosion that chills nearby foes',
      r_chain_detonator: 'Chain Detonator', r_chain_detonator_d: 'Foes explode on death for 35% of their max HP',
      r_berserk_heart: 'Berserk Heart', r_berserk_heart_d: 'Up to +60% damage & +25% speed as HP drops low',
      r_vampiric_crits: 'Vampiric Crits', r_vampiric_crits_d: 'Crits heal +2 HP & cut skill cooldown by 0.25s',
      r_frostbite_touch: 'Frostbite Touch', r_frostbite_touch_d: 'All hits chill foes; chilled foes take +25% damage',
      r_executioner_edge: 'Executioner Edge', r_executioner_edge_d: 'Execute foes <18% HP; +30% boss dmg below 30% HP',
      r_kinetic_shield: 'Kinetic Shield', r_kinetic_shield_d: 'Every 12s absorb 1 hit and blast attackers back',
      r_magnet_storm: 'Magnet Storm', r_magnet_storm_d: 'Every 8 XP shards collected fire a lightning bolt',
      r_turret_overclock: 'Siege Stance', r_turret_overclock_d: 'Stand still 1s: +35% fire rate & +4 armor',
      r_momentum_drive: 'Momentum Drive', r_momentum_drive_d: 'Continuous movement builds up to +30% speed & crit',
      r_greed_catalyst: 'Greed Catalyst', r_greed_catalyst_d: '+1% dmg per 25 coins this run (max +50%) & +35% coins',
      r_ricochet_prism: 'Ricochet Prism', r_ricochet_prism_d: 'All projectiles gain +2 pierce & +20% speed',
      r_titan_plating: 'Titan Thorns', r_titan_plating_d: '+5 armor, +40 max HP & 45 thorns damage on hit',
      r_time_dilator: 'Time Dilator', r_time_dilator_d: 'Taking damage slows all foes by 50% for 2.5s',
      r_double_echo: 'Double Echo', r_double_echo_d: 'Every 6th weapon fire triggers an echo shockwave',
      s_hp: 'Health (+HP)', s_spd: 'Speed (+Move)', s_magnet: 'Magnet (+Pickup)',
      s_revive: 'Revive (+Life)', s_dmg: 'Damage (+Power)', s_reroll: 'Reroll (+Choices)',
      b_crusher: 'Dread Crusher',
      b_matriarch: 'Volt Matriarch',
      b_apex: 'Overlord Apex',
      b_warden: 'Cryo Warden',
      b_hydra: 'Neon Hydra',
      pk_magnet: 'MAGNET!', pk_bomb: 'BLAST!', pk_heal: '+HP',
      tab_outfit: 'Outfits',
      tab_arena: 'Arenas',
      out_classic: 'Standard',
      out_stealth: 'Shadow Ops',
      out_gilded: 'Gilded',
      ar_rooftops: 'City Rooftops',
      ar_metro: 'Flooded Metro',
      ar_harbour: 'Frozen Harbour'
    },
    de: {
      title: 'Schwarm',
      pitch: 'Drei Etappen ums Überleben. Kämpfe über Dächer, U-Bahn und Eishafen.',
      play: 'Spielen',
      play_d: '3 Etappen à 4 Min, danach endlos',
      continue_run: 'Fortsetzen',
      continue_d: 'Laufenden Run weiterspielen',
      shop: 'Upgrades',
      shop_d: 'Dauerhafte Upgrades für Münzen',
      heroes_lbl: 'Held',
      coins: 'Münzen',
      kills: 'Besiegt',
      lvl: 'St',
      wave: 'Etappe',
      stage_lbl: 'Etappe',
      hp: 'Leben',
      arsenal: 'Arsenal',
      relics_lbl: 'Relikte',
      boss: 'BOSS',
      miniboss: 'MINI-BOSS',
      endless: 'Endlos',
      endless_btn: 'Weiter (Endlos)',
      endless_arena: 'Endlos-Arena',
      finish_btn: 'Sieg sichern',
      choose_upg: 'Upgrade wählen',
      choose_relic: 'Boss-Relikt',
      choose_altar: 'Verfluchter Altar',
      altar_decline: 'Ablehnen',
      reroll_btn: 'Neu würfeln',
      revive_banner: 'WIEDERBELEBT!',
      evo_tag: 'EVOLUTION',
      asc_tag: 'AUFSTIEG',
      relic_tag: 'RELIKT',
      bonus_tag: 'BONUS',
      pact_tag: 'PAKT',
      new_tag: 'NEU',
      max_tag: 'MAX',
      chest_title: 'Beutekiste!',
      hand_lbl: 'Steuerhand',
      hand_right: 'Rechts',
      hand_left: 'Links',
      dmg_nums: 'Schadenszahlen',
      keys_hint: 'WASD — bewegen • Space — Skill • Shift — Dash • B — Boss rufen • 1/2/3 — wählen • R — neu',
      board_aria: 'Schwarm Arena',
      paused: 'Pause',
      shop_buy: 'Kaufen',
      shop_max: 'Max',
      not_enough: 'Zu wenig Münzen',
      how1_t: 'Bewegen, Skill & Dash',
      how1_d: 'Waffen feuern automatisch. Nutze Space (Helden-Skill) und Shift (Dash) zum Überleben.',
      how2_t: 'Evolution & Aufstieg',
      how2_d: 'Waffe auf St. 8 + passendes Passiv für Evolution, danach ein weiterer Aufstieg.',
      how3_t: '3 Etappen, Events & Bosse',
      how3_d: 'Dächer, U-Bahn und Hafen haben Gefahren & Events. Besiege den Boss und geh ins Portal.',
      diff_lbl: 'Stufe',
      diff_normal: 'Normal',
      diff_hard: 'Schwer',
      diff_nightmare: 'Albtraum',
      diff_lock_hard: 'Sieg auf Normal nötig',
      diff_lock_nightmare: 'Sieg auf Schwer nötig',
      btn_skill: 'Skill',
      btn_dash: 'Dash',
      btn_call_boss: 'Boss +25%',
      boss_called: 'BOSS GERUFEN! +25% BONUS',
      gate_open: 'PORTAL OFFEN — ZUM TOR!',
      stage_enter_1: 'ETAPPE 1: STADTDÄCHER',
      stage_enter_2: 'ETAPPE 2: ÜBERFLUTETE U-BAHN',
      stage_enter_3: 'ETAPPE 3: EISHAFEN',
      haz_lightning: 'WARNUNG: PYLON-BLITZ',
      haz_train: 'WARNUNG: EXPRESSZUG!',
      haz_crane: 'WARNUNG: KRAN-ABWURF!',
      ev_hunt: 'ELITE-JAGD',
      ev_hunt_done: 'ELITE BESIEGT! +KISTE',
      ev_beacon: 'SIGNALFEUER HALTEN',
      ev_beacon_done: 'SIGNAL GELADEN! +KISTE',
      ev_altar: 'VERFLUCHTER ALTAR NAH',
      ev_supply: 'ABWURF UNTER FEUER',
      ev_supply_done: 'VORRÄTE GESICHERT!',
      pact_blood: 'Blutpakt', pact_blood_d: '+30% Schaden, aber -20% Max-HP',
      pact_frenzy: 'Raserei-Pakt', pact_frenzy_d: '-18% Cooldown & +15% Tempo, aber +25% Schaden erlitten',
      pact_greed: 'Gier-Pakt', pact_greed_d: '+60% Münzen & +25% XP, aber Gegner 20% schneller',
      pact_glass: 'Glaskanone', pact_glass_d: '+25% Krit-Chance & +40% Krit-Schaden, aber -3 Rüstung',
      eb_might: 'Kraft +8%', eb_might_d: 'Dauerhaft +8% Gesamtschaden',
      eb_haste: 'Tempo +5%', eb_haste_d: '-5% Abklingzeit & +4% Lauftempo',
      eb_vital: 'Vitalität', eb_vital_d: '+18 Max-HP & sofort 35% HP heilen',
      eb_crit: 'Präzision', eb_crit_d: '+4% Krit-Chance & +12% Krit-Schaden',
      eb_greed: 'Beute', eb_greed_d: '+35 Münzen & +10% Punktebonus',
      h_kira: 'Kira', h_kira_d: 'Puls-Dart • Phasensalve',
      h_bram: 'Bram', h_bram_d: 'Sägenring • Eisenbastion',
      h_vex: 'Vex', h_vex_d: 'Lichtbogen • Blitzsturm',
      h_nyx: 'Nyx', h_nyx_d: 'Riss-Sense • Phantomschnitt',
      h_kael: 'Kael', h_kael_d: 'Schlacke-Mörser • Orbitalsalve',
      h_freya: 'Freya', h_freya_d: 'Kryo-Splitter • Eisgefängnis',
      h_sable: 'Sable', h_sable_d: 'Viper-Drohne • Drohnenschwarm',
      h_orin: 'Orin', h_orin_d: 'Querschläger • Klingenwirbel',
      sk_kira: 'Salve', sk_bram: 'Bastion', sk_vex: 'Sturm', sk_nyx: 'Schnitt',
      sk_kael: 'Beschuss', sk_freya: 'Gletscher', sk_sable: 'Schwarm', sk_orin: 'Wirbel',
      w_dart: 'Puls-Dart', w_dart_d: 'Schneller Bolzen auf den nächsten Feind',
      w_saw: 'Sägenring', w_saw_d: 'Kreisende Sägeblätter um den Helden',
      w_arc: 'Lichtbogen', w_arc_d: 'Kettenblitz springt durch die Menge',
      w_scythe: 'Riss-Sense', w_scythe_d: 'Durchbohrender Bumerang-Spalter',
      w_mortar: 'Schlacke-Mörser', w_mortar_d: 'Plasmagranaten mit Explosionsring',
      w_nova: 'Puls-Nova', w_nova_d: 'Druckwelle mit Rückstoß um den Helden',
      w_laser: 'Prisma-Strahl', w_laser_d: 'Schwenkender Laserstrahl',
      w_drone: 'Viper-Drohne', w_drone_d: 'Autonome Drohne mit Mikroraketen',
      w_frost: 'Kryo-Splitter', w_frost_d: 'Eisfächer, der Gegner verlangsamt',
      w_acid: 'Säurekolben', w_acid_d: 'Hinterlässt brennende Giftpfützen',
      w_flame: 'Pyro-Strahl', w_flame_d: 'Flammenkegel verbrennt Feinde vorn',
      w_chakram: 'Querschläger', w_chakram_d: 'Energiescheibe springt von Feind zu Feind',
      w_mine: 'Näherungsminen', w_mine_d: 'Minen explodieren bei Feindkontakt',
      w_spear: 'Rail-Lanze', w_spear_d: 'Hochgeschwindigkeits-Speer durchbohrt Reihen',
      w_vortex: 'Gravi-Wirbel', w_vortex_d: 'Singularität zieht und zerquetscht Feinde',
      w_turret: 'Auto-Geschütz', w_turret_d: 'Platziert einen Schnellfeuer-Turm',
      e_dart: 'Railsturm', e_dart_d: 'Doppelte Rail-Bolzen mit Extrem-Kadenz',
      e_saw: 'Ernte-Halo', e_saw_d: '6 riesige Purpur-Sägen auf Hochtouren',
      e_arc: 'Tesla-Sturm', e_arc_d: '6-Sprung-Sturmblitz mit AoE-Schocks',
      e_scythe: 'Finsternis-Schnitter', e_scythe_d: 'Zwei riesige Garant-Krit-Sensen',
      e_mortar: 'Höllenregen', e_mortar_d: 'Streusalven mit brennenden Kratern',
      e_nova: 'Supernova', e_nova_d: 'Doppelte Schockwelle zerschmettert Mengen',
      e_laser: 'Helios-Strahl', e_laser_d: 'Zwei Plasmastrahlen mit Garant-Krit',
      e_drone: 'Schwarmträger', e_drone_d: 'Zwei Kampfdrohnen mit Raketensalven',
      e_frost: 'Absoluter Nullpunkt', e_frost_d: '360°-Kryo-Nova friert Massen ein',
      e_acid: 'Seuchenbottich', e_acid_d: 'Riesige Säurebecken schmelzen Rüstung',
      e_flame: 'Sonneneruption', e_flame_d: 'Dreifach-Plasmastrahl mit Feuerspur',
      e_chakram: 'Hyper-Chakram', e_chakram_d: '3 Riesenscheiben mit 10 Abprallern',
      e_mine: 'Streufeld', e_mine_d: 'Schwere Minen mit Kettenexplosionen',
      e_spear: 'Walküren-Pike', e_spear_d: 'Dreifache Goldlanzen mit Garant-Krit',
      e_vortex: 'Schwarzes Loch', e_vortex_d: 'Riesenwirbel verschlingt ganze Wellen',
      e_turret: 'Gatling-Bastion', e_turret_d: 'Zwei schwere Türme mit Explosivgeschossen',
      asc_desc: 'Aufstieg: +45% Schaden, -18% Cooldown, +20% Fläche & Durchschlag',
      p_haste: 'Turbo-Stiefel', p_haste_d: '+10% Lauftempo',
      p_rapid: 'Übertaktung', p_rapid_d: '-9% Abklingzeit',
      p_might: 'Kraftkern', p_might_d: '+14% Gesamtschaden',
      p_area: 'Verstärker', p_area_d: '+12% Fläche & Größe',
      p_magnet: 'Flux-Magnet', p_magnet_d: '+25% Sammelradius',
      p_armor: 'Panzerung', p_armor_d: '+1.5 Rüstung & +15 Max-HP',
      p_regen: 'Naniten', p_regen_d: '+0.6 HP/s Regeneration',
      p_crit: 'Krit-Linse', p_crit_d: '+8% Krit-Chance, +20% Krit-Schaden',
      r_blood_engine: 'Blutmaschine', r_blood_engine_d: 'Kills heilen +1.5 HP, aber Regen deaktiviert',
      r_glass_reactor: 'Glasreaktor', r_glass_reactor_d: '+40% Schaden, aber -25% Max-HP',
      r_overdrive_core: 'Overdrive-Kern', r_overdrive_core_d: '-35% Skill-Cooldown & Druckwelle beim Auslösen',
      r_dash_nova: 'Dash-Nova', r_dash_nova_d: 'Dash hinterlässt Frost-Explosion',
      r_chain_detonator: 'Kettenzünder', r_chain_detonator_d: 'Feinde explodieren beim Tod für 35% Max-HP',
      r_berserk_heart: 'Berserkerherz', r_berserk_heart_d: 'Bis +60% Schaden & +25% Tempo bei wenig HP',
      r_vampiric_crits: 'Vampir-Krits', r_vampiric_crits_d: 'Krits heilen +2 HP & -0.25s Skill-Cooldown',
      r_frostbite_touch: 'Frostberührung', r_frostbite_touch_d: 'Jeder Treffer friert ein; +25% Schaden auf Gefrorene',
      r_executioner_edge: 'Henkersklinge', r_executioner_edge_d: 'Richtet Feinde <18% HP hin; +30% Boss-Schaden <30%',
      r_kinetic_shield: 'Kinetikschild', r_kinetic_shield_d: 'Alle 12s 1 Treffer blocken & Gegner wegstoßen',
      r_magnet_storm: 'Magnetsturm', r_magnet_storm_d: 'Alle 8 XP-Splitter zünden einen Blitzschlag',
      r_turret_overclock: 'Belagerung', r_turret_overclock_d: '1s stillstehen: +35% Feuerrate & +4 Rüstung',
      r_momentum_drive: 'Schwungantrieb', r_momentum_drive_d: 'Dauerbewegung gibt bis +30% Tempo & Krit',
      r_greed_catalyst: 'Goldkatalysator', r_greed_catalyst_d: '+1% Schaden je 25 Münzen (max +50%) & +35% Münzen',
      r_ricochet_prism: 'Durchschlagprisma', r_ricochet_prism_d: 'Alle Geschosse +2 Durchschlag & +20% Tempo',
      r_titan_plating: 'Titan-Dornen', r_titan_plating_d: '+5 Rüstung, +40 Max-HP & 45 Dornenschaden',
      r_time_dilator: 'Zeitdehner', r_time_dilator_d: 'Bei Treffer werden alle Feinde 2.5s um 50% verlangsamt',
      r_double_echo: 'Doppelecho', r_double_echo_d: 'Jeder 6. Schuss löst eine Extra-Druckwelle aus',
      s_hp: 'Leben (+HP)', s_spd: 'Tempo (+Lauf)', s_magnet: 'Magnet (+Radius)',
      s_revive: 'Wiederbelebung (+Leben)', s_dmg: 'Schaden (+Kraft)', s_reroll: 'Neurolle (+Wahl)',
      b_crusher: 'Dread-Brecher',
      b_matriarch: 'Volt-Matriarchin',
      b_apex: 'Overlord Apex',
      b_warden: 'Kryo-Wächter',
      b_hydra: 'Neon-Hydra',
      pk_magnet: 'MAGNET!', pk_bomb: 'BOOM!', pk_heal: '+HP',
      tab_outfit: 'Outfits',
      tab_arena: 'Arenen',
      out_classic: 'Standard',
      out_stealth: 'Schatten',
      out_gilded: 'Vergoldet',
      ar_rooftops: 'Stadtdächer',
      ar_metro: 'Überflutete U-Bahn',
      ar_harbour: 'Eishafen'
    }
  };

  // Crisp vector icons (no emoji anywhere)
  const ICON_PATHS = {
    dart: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
    saw: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2M16.9 16.9l2.2 2.2M19.1 4.9l-2.2 2.2M7.1 16.9l-2.2 2.2"/>',
    arc: '<path d="M14 2L5 11h6l-3 11 11-11h-6l1-9z"/>',
    scythe: '<path d="M6 21L17 4"/><path d="M17 4C11 4 7 7 6 12c3-2 7-2 11 0"/>',
    mortar: '<circle cx="11" cy="14" r="6"/><path d="M15 9l4-4M17 3l4 4"/>',
    nova: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="10"/>',
    laser: '<path d="M3 21L21 3"/><path d="M15 3h6v6"/><circle cx="12" cy="12" r="3"/>',
    drone: '<polygon points="12,3 21,19 12,15 3,19"/>',
    frost: '<path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"/>',
    acid: '<path d="M9 3h6M10 3v5l-5 10a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3L14 8V3"/>',
    flame: '<path d="M12 2c3 4 6 6.5 6 11a6 6 0 1 1-12 0c0-3 1.5-5 3-7 0 2 1.5 3 3 3-1-2.5 0-5 0-7z"/>',
    chakram: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3l2 4M21 12l-4 2M12 21l-2-4M3 12l4-2"/>',
    mine: '<circle cx="12" cy="12" r="6"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1"/>',
    spear: '<path d="M4 20L19 5"/><polygon points="21,3 14,5 19,10"/>',
    vortex: '<path d="M12 12m-2 0a2 2 0 1 0 4 0a4 4 0 1 0-8 0a6 6 0 1 0 12 0a8 8 0 1 0-16 0"/>',
    turret: '<rect x="5" y="13" width="14" height="7" rx="2"/><path d="M9 13V8h6v5M15 10h6"/>',
    haste: '<path d="M4 17l5-5 4 2 7-7"/><path d="M15 7h5v5"/>',
    rapid: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    might: '<polygon points="12,2 15,9 22,9 16.5,14 18.5,21 12,17 5.5,21 7.5,14 2,9 9,9"/>',
    area: '<polygon points="12,2 21,7 21,17 12,22 3,17 3,7"/>',
    magnet: '<path d="M6 4v7a6 6 0 0 0 12 0V4"/><path d="M4 8h4M16 8h4"/>',
    armor: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/>',
    regen: '<path d="M12 5v14M5 12h14"/>',
    crit: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    relic: '<polygon points="12,2 19,8 16,21 8,21 5,8"/><circle cx="12" cy="12" r="3"/>',
    altar: '<path d="M4 20h16M7 20l2-10h6l2 10M9 10l3-6 3 6"/>',
    skull: '<circle cx="12" cy="10" r="6"/><path d="M9 16v4h6v-4M9.5 10h.01M14.5 10h.01"/>',
    dash: '<path d="M4 12h11M11 6l6 6-6 6M19 6v12"/>',
    skill: '<polygon points="13,2 4,14 11,14 10,22 20,10 13,10"/>'
  };

  function iconSvg(id, color, size) {
    const p = ICON_PATHS[id] || ICON_PATHS.dart;
    const sz = size || 22;
    return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="' + (color || 'currentColor') + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  // 3 Difficulties (Normal is already clearly harder than legacy; Hard & Nightmare add patterns & elites)
  const DIFFICULTIES = [
    {
      id: 'normal', nameKey: 'diff_normal', unlockReq: null, color: '#38bdf8',
      hpMul: 1.40, dmgMul: 1.36, spdMul: 1.07, rateMul: 1.24, eliteMul: 1.25,
      bossHpMul: 1.38, hazardMul: 1.00, coinMul: 1.0, patternTier: 0
    },
    {
      id: 'hard', nameKey: 'diff_hard', unlockReq: 'normal', color: '#f59e0b',
      hpMul: 2.08, dmgMul: 1.94, spdMul: 1.14, rateMul: 1.44, eliteMul: 1.65,
      bossHpMul: 1.95, hazardMul: 1.35, coinMul: 1.5, patternTier: 1
    },
    {
      id: 'nightmare', nameKey: 'diff_nightmare', unlockReq: 'hard', color: '#ff2e63',
      hpMul: 3.15, dmgMul: 2.68, spdMul: 1.21, rateMul: 1.68, eliteMul: 2.25,
      bossHpMul: 2.85, hazardMul: 1.75, coinMul: 2.2, patternTier: 2
    }
  ];

  // 3 Campaign Stages (4 min each, distinct map, hazard, enemy mix, final boss)
  const STAGES = [
    {
      idx: 0, id: 'rooftops', arenaId: 'rooftops', duration: 240,
      enterKey: 'stage_enter_1', hazard: 'lightning', bossType: 10, miniBossType: 16,
      // Weights over SPAWN_TYPES: [runner, tank, shooter, splitter, charger, bomber, shield, healer, ghost, swarmling, sniper, necro, juggernaut]
      weights: [28, 8, 10, 14, 10, 7, 4, 0, 4, 15, 0, 0, 0]
    },
    {
      idx: 1, id: 'metro', arenaId: 'metro', duration: 240,
      enterKey: 'stage_enter_2', hazard: 'train', bossType: 11, miniBossType: 16,
      weights: [12, 12, 10, 8, 10, 9, 10, 7, 7, 5, 6, 4, 0]
    },
    {
      idx: 2, id: 'harbour', arenaId: 'harbour', duration: 240,
      enterKey: 'stage_enter_3', hazard: 'crane', bossType: 12, miniBossType: 17,
      weights: [8, 10, 9, 7, 10, 8, 9, 8, 8, 4, 7, 6, 6]
    }
  ];

  // 8 Distinct Heroes with unique active skills (cooldown in seconds)
  const HEROES = [
    { id: 'kira',  nameKey: 'h_kira',  descKey: 'h_kira_d',  skillKey: 'sk_kira',  skillCd: 10, weapon: 'dart',    color: '#00f0ff', sprite: 'hero_0', speedMul: 1.10, cdMul: 0.90, hpBonus: 0,  armorBonus: 0,   areaMul: 1.00, magnetMul: 1.00, critBonus: 0.00, dmgBonus: 0,    xpBonus: 0 },
    { id: 'bram',  nameKey: 'h_bram',  descKey: 'h_bram_d',  skillKey: 'sk_bram',  skillCd: 13, weapon: 'saw',     color: '#ff5d38', sprite: 'hero_1', speedMul: 0.96, cdMul: 1.00, hpBonus: 25, armorBonus: 1.2, areaMul: 1.00, magnetMul: 1.00, critBonus: 0.00, dmgBonus: 0,    xpBonus: 0 },
    { id: 'vex',   nameKey: 'h_vex',   descKey: 'h_vex_d',   skillKey: 'sk_vex',   skillCd: 11, weapon: 'arc',     color: '#ffd23f', sprite: 'hero_2', speedMul: 1.00, cdMul: 1.00, hpBonus: 0,  armorBonus: 0,   areaMul: 1.15, magnetMul: 1.25, critBonus: 0.00, dmgBonus: 0,    xpBonus: 0 },
    { id: 'nyx',   nameKey: 'h_nyx',   descKey: 'h_nyx_d',   skillKey: 'sk_nyx',   skillCd: 9,  weapon: 'scythe',  color: '#d946ef', sprite: 'hero_3', speedMul: 1.04, cdMul: 1.00, hpBonus: -5, armorBonus: 0,   areaMul: 1.00, magnetMul: 1.00, critBonus: 0.15, dmgBonus: 0,    xpBonus: 0 },
    { id: 'kael',  nameKey: 'h_kael',  descKey: 'h_kael_d',  skillKey: 'sk_kael',  skillCd: 14, weapon: 'mortar',  color: '#ff8800', sprite: 'hero_4', speedMul: 0.97, cdMul: 1.00, hpBonus: 15, armorBonus: 0.5, areaMul: 1.15, magnetMul: 1.00, critBonus: 0.00, dmgBonus: 0.10, xpBonus: 0 },
    { id: 'freya', nameKey: 'h_freya', descKey: 'h_freya_d', skillKey: 'sk_freya', skillCd: 12, weapon: 'frost',   color: '#38bdf8', sprite: 'hero_5', speedMul: 1.12, cdMul: 0.96, hpBonus: 0,  armorBonus: 0,   areaMul: 1.05, magnetMul: 1.15, critBonus: 0.00, dmgBonus: 0,    xpBonus: 0 },
    { id: 'sable', nameKey: 'h_sable', descKey: 'h_sable_d', skillKey: 'sk_sable', skillCd: 11, weapon: 'drone',   color: '#2ee59d', sprite: 'hero_6', speedMul: 1.04, cdMul: 0.90, hpBonus: 0,  armorBonus: 0,   areaMul: 1.00, magnetMul: 1.05, critBonus: 0.00, dmgBonus: 0,    xpBonus: 0.10 },
    { id: 'orin',  nameKey: 'h_orin',  descKey: 'h_orin_d',  skillKey: 'sk_orin',  skillCd: 10, weapon: 'chakram', color: '#f43f5e', sprite: 'hero_7', speedMul: 1.02, cdMul: 0.98, hpBonus: 20, armorBonus: 0.6, areaMul: 1.00, magnetMul: 1.00, critBonus: 0.10, dmgBonus: 0.05, xpBonus: 0 }
  ];

  // 3 Outfits per hero
  const OUTFITS = [
    { id: 'classic', nameKey: 'out_classic', price: 0 },
    { id: 'stealth', nameKey: 'out_stealth', price: 150 },
    { id: 'gilded',  nameKey: 'out_gilded',  price: 320 }
  ];

  // 3 Arenas (owned arenas become selectable for Endless mode)
  const ARENAS = [
    {
      id: 'rooftops', nameKey: 'ar_rooftops', price: 0,
      clear: [0.035, 0.035, 0.06], clearHex: '#09090f',
      neonCols: [[1.0, 0.18, 0.56], [0.0, 0.92, 1.0], [1.0, 0.68, 0.16]],
      menuBg: null
    },
    {
      id: 'metro', nameKey: 'ar_metro', price: 180,
      clear: [0.024, 0.066, 0.086], clearHex: '#061116',
      neonCols: [[0.10, 0.92, 0.72], [1.0, 0.66, 0.18], [0.18, 0.80, 0.96]],
      menuBg: 'radial-gradient(80% 50% at 50% 105%, rgba(16, 215, 165, 0.24), transparent 65%), rgba(6, 17, 22, 0.62)'
    },
    {
      id: 'harbour', nameKey: 'ar_harbour', price: 320,
      clear: [0.043, 0.078, 0.133], clearHex: '#0b1422',
      neonCols: [[0.38, 0.84, 1.0], [1.0, 0.58, 0.22], [0.76, 0.92, 1.0]],
      menuBg: 'radial-gradient(80% 50% at 50% 105%, rgba(96, 200, 255, 0.24), transparent 65%), rgba(11, 20, 34, 0.60)'
    }
  ];

  // 16 Weapons — Lv 1..8, EVERY weapon has an Evolution + 1 Ascension tier
  const WEAPON_MAX_LV = 8;
  const WEAPONS = [
    { id: 'dart',    idx: 0,  nameKey: 'w_dart',    descKey: 'w_dart_d',    evoPassive: 'rapid',  evoNameKey: 'e_dart',    evoDescKey: 'e_dart_d',    color: '#00f0ff', maxLv: WEAPON_MAX_LV },
    { id: 'saw',     idx: 1,  nameKey: 'w_saw',     descKey: 'w_saw_d',     evoPassive: 'armor',  evoNameKey: 'e_saw',     evoDescKey: 'e_saw_d',     color: '#ff5d38', maxLv: WEAPON_MAX_LV },
    { id: 'arc',     idx: 2,  nameKey: 'w_arc',     descKey: 'w_arc_d',     evoPassive: 'area',   evoNameKey: 'e_arc',     evoDescKey: 'e_arc_d',     color: '#ffd23f', maxLv: WEAPON_MAX_LV },
    { id: 'scythe',  idx: 3,  nameKey: 'w_scythe',  descKey: 'w_scythe_d',  evoPassive: 'crit',   evoNameKey: 'e_scythe',  evoDescKey: 'e_scythe_d',  color: '#d946ef', maxLv: WEAPON_MAX_LV },
    { id: 'mortar',  idx: 4,  nameKey: 'w_mortar',  descKey: 'w_mortar_d',  evoPassive: 'might',  evoNameKey: 'e_mortar',  evoDescKey: 'e_mortar_d',  color: '#ff8800', maxLv: WEAPON_MAX_LV },
    { id: 'nova',    idx: 5,  nameKey: 'w_nova',    descKey: 'w_nova_d',    evoPassive: 'armor',  evoNameKey: 'e_nova',    evoDescKey: 'e_nova_d',    color: '#ff2e63', maxLv: WEAPON_MAX_LV },
    { id: 'laser',   idx: 6,  nameKey: 'w_laser',   descKey: 'w_laser_d',   evoPassive: 'crit',   evoNameKey: 'e_laser',   evoDescKey: 'e_laser_d',   color: '#38bdf8', maxLv: WEAPON_MAX_LV },
    { id: 'drone',   idx: 7,  nameKey: 'w_drone',   descKey: 'w_drone_d',   evoPassive: 'magnet', evoNameKey: 'e_drone',   evoDescKey: 'e_drone_d',   color: '#34d399', maxLv: WEAPON_MAX_LV },
    { id: 'frost',   idx: 8,  nameKey: 'w_frost',   descKey: 'w_frost_d',   evoPassive: 'haste',  evoNameKey: 'e_frost',   evoDescKey: 'e_frost_d',   color: '#7dd3fc', maxLv: WEAPON_MAX_LV },
    { id: 'acid',    idx: 9,  nameKey: 'w_acid',    descKey: 'w_acid_d',    evoPassive: 'regen',  evoNameKey: 'e_acid',    evoDescKey: 'e_acid_d',    color: '#a3e635', maxLv: WEAPON_MAX_LV },
    { id: 'flame',   idx: 10, nameKey: 'w_flame',   descKey: 'w_flame_d',   evoPassive: 'regen',  evoNameKey: 'e_flame',   evoDescKey: 'e_flame_d',   color: '#fb923c', maxLv: WEAPON_MAX_LV },
    { id: 'chakram', idx: 11, nameKey: 'w_chakram', descKey: 'w_chakram_d', evoPassive: 'haste',  evoNameKey: 'e_chakram', evoDescKey: 'e_chakram_d', color: '#f43f5e', maxLv: WEAPON_MAX_LV },
    { id: 'mine',    idx: 12, nameKey: 'w_mine',    descKey: 'w_mine_d',    evoPassive: 'area',   evoNameKey: 'e_mine',    evoDescKey: 'e_mine_d',    color: '#facc15', maxLv: WEAPON_MAX_LV },
    { id: 'spear',   idx: 13, nameKey: 'w_spear',   descKey: 'w_spear_d',   evoPassive: 'crit',   evoNameKey: 'e_spear',   evoDescKey: 'e_spear_d',   color: '#e2e8f0', maxLv: WEAPON_MAX_LV },
    { id: 'vortex',  idx: 14, nameKey: 'w_vortex',  descKey: 'w_vortex_d',  evoPassive: 'magnet', evoNameKey: 'e_vortex',  evoDescKey: 'e_vortex_d',  color: '#a78bfa', maxLv: WEAPON_MAX_LV },
    { id: 'turret',  idx: 15, nameKey: 'w_turret',  descKey: 'w_turret_d',  evoPassive: 'rapid',  evoNameKey: 'e_turret',  evoDescKey: 'e_turret_d',  color: '#2dd4bf', maxLv: WEAPON_MAX_LV }
  ];

  // 8 Passive items
  const PASSIVES = [
    { id: 'haste',  idx: 0, nameKey: 'p_haste',  descKey: 'p_haste_d',  color: '#38bdf8', maxLv: 5 },
    { id: 'rapid',  idx: 1, nameKey: 'p_rapid',  descKey: 'p_rapid_d',  color: '#00f0ff', maxLv: 5 },
    { id: 'might',  idx: 2, nameKey: 'p_might',  descKey: 'p_might_d',  color: '#ff5d38', maxLv: 5 },
    { id: 'area',   idx: 3, nameKey: 'p_area',   descKey: 'p_area_d',   color: '#ffd23f', maxLv: 5 },
    { id: 'magnet', idx: 4, nameKey: 'p_magnet', descKey: 'p_magnet_d', color: '#a78bfa', maxLv: 5 },
    { id: 'armor',  idx: 5, nameKey: 'p_armor',  descKey: 'p_armor_d',  color: '#94a3b8', maxLv: 5 },
    { id: 'regen',  idx: 6, nameKey: 'p_regen',  descKey: 'p_regen_d',  color: '#2ee59d', maxLv: 5 },
    { id: 'crit',   idx: 7, nameKey: 'p_crit',   descKey: 'p_crit_d',   color: '#f43f5e', maxLv: 5 }
  ];

  // 18 Game-Changing Boss Relics
  const RELICS = [
    { id: 'blood_engine',     nameKey: 'r_blood_engine',     descKey: 'r_blood_engine_d',     color: '#f43f5e', icon: 'regen' },
    { id: 'glass_reactor',    nameKey: 'r_glass_reactor',    descKey: 'r_glass_reactor_d',    color: '#ff2e63', icon: 'might' },
    { id: 'overdrive_core',   nameKey: 'r_overdrive_core',   descKey: 'r_overdrive_core_d',   color: '#00f0ff', icon: 'skill' },
    { id: 'dash_nova',        nameKey: 'r_dash_nova',        descKey: 'r_dash_nova_d',        color: '#38bdf8', icon: 'dash' },
    { id: 'chain_detonator',  nameKey: 'r_chain_detonator',  descKey: 'r_chain_detonator_d',  color: '#ff8800', icon: 'mine' },
    { id: 'berserk_heart',    nameKey: 'r_berserk_heart',    descKey: 'r_berserk_heart_d',    color: '#ef4444', icon: 'flame' },
    { id: 'vampiric_crits',   nameKey: 'r_vampiric_crits',   descKey: 'r_vampiric_crits_d',   color: '#d946ef', icon: 'crit' },
    { id: 'frostbite_touch',  nameKey: 'r_frostbite_touch',  descKey: 'r_frostbite_touch_d',  color: '#7dd3fc', icon: 'frost' },
    { id: 'executioner_edge', nameKey: 'r_executioner_edge', descKey: 'r_executioner_edge_d', color: '#e2e8f0', icon: 'scythe' },
    { id: 'kinetic_shield',   nameKey: 'r_kinetic_shield',   descKey: 'r_kinetic_shield_d',   color: '#60a5fa', icon: 'armor' },
    { id: 'magnet_storm',     nameKey: 'r_magnet_storm',     descKey: 'r_magnet_storm_d',     color: '#ffd23f', icon: 'arc' },
    { id: 'turret_overclock', nameKey: 'r_turret_overclock', descKey: 'r_turret_overclock_d', color: '#2dd4bf', icon: 'turret' },
    { id: 'momentum_drive',   nameKey: 'r_momentum_drive',   descKey: 'r_momentum_drive_d',   color: '#34d399', icon: 'haste' },
    { id: 'greed_catalyst',   nameKey: 'r_greed_catalyst',   descKey: 'r_greed_catalyst_d',   color: '#facc15', icon: 'relic' },
    { id: 'ricochet_prism',   nameKey: 'r_ricochet_prism',   descKey: 'r_ricochet_prism_d',   color: '#a78bfa', icon: 'spear' },
    { id: 'titan_plating',    nameKey: 'r_titan_plating',    descKey: 'r_titan_plating_d',    color: '#94a3b8', icon: 'armor' },
    { id: 'time_dilator',     nameKey: 'r_time_dilator',     descKey: 'r_time_dilator_d',     color: '#818cf8', icon: 'rapid' },
    { id: 'double_echo',      nameKey: 'r_double_echo',      descKey: 'r_double_echo_d',      color: '#fb923c', icon: 'nova' }
  ];

  // 4 Cursed Altar Pacts (strong gift + real drawback)
  const CURSED_PACTS = [
    { id: 'blood',  nameKey: 'pact_blood',  descKey: 'pact_blood_d',  color: '#ef4444' },
    { id: 'frenzy', nameKey: 'pact_frenzy', descKey: 'pact_frenzy_d', color: '#f59e0b' },
    { id: 'greed',  nameKey: 'pact_greed',  descKey: 'pact_greed_d',  color: '#facc15' },
    { id: 'glass',  nameKey: 'pact_glass',  descKey: 'pact_glass_d',  color: '#d946ef' }
  ];

  // 5 Repeatable Endless Bonuses (so choice list is NEVER empty)
  const ENDLESS_BONUSES = [
    { id: 'might', nameKey: 'eb_might', descKey: 'eb_might_d', color: '#ff5d38', icon: 'might' },
    { id: 'haste', nameKey: 'eb_haste', descKey: 'eb_haste_d', color: '#00f0ff', icon: 'rapid' },
    { id: 'vital', nameKey: 'eb_vital', descKey: 'eb_vital_d', color: '#2ee59d', icon: 'regen' },
    { id: 'crit',  nameKey: 'eb_crit',  descKey: 'eb_crit_d',  color: '#f43f5e', icon: 'crit' },
    { id: 'greed', nameKey: 'eb_greed', descKey: 'eb_greed_d', color: '#ffd23f', icon: 'relic' }
  ];

  // Permanent upgrades bought with shared coins
  const UPGRADE_COSTS = [40, 110, 200, 310, 450];
  const SHOP_ITEMS = [
    { id: 'hp',     nameKey: 's_hp',     maxLv: 5, costs: UPGRADE_COSTS, perLv: '+20 HP' },
    { id: 'spd',    nameKey: 's_spd',    maxLv: 5, costs: UPGRADE_COSTS, perLv: '+6% SPD' },
    { id: 'magnet', nameKey: 's_magnet', maxLv: 5, costs: UPGRADE_COSTS, perLv: '+20% MAG' },
    { id: 'revive', nameKey: 's_revive', maxLv: 5, costs: UPGRADE_COSTS, perLv: '+1 REVIVE' },
    { id: 'dmg',    nameKey: 's_dmg',    maxLv: 5, costs: UPGRADE_COSTS, perLv: '+10% DMG' },
    { id: 'reroll', nameKey: 's_reroll', maxLv: 5, costs: UPGRADE_COSTS, perLv: '+1 REROLL' }
  ];

  // 13 Enemies + 5 Bosses/Mini-Bosses
  const ENEMIES = [
    { id: 'runner',    type: 0,  r: 14, hp: 16, spd: 86, dmg: 5,  xp: 3,  kbRes: 0.00, sprite: 'en_0',  rC: 0.96, gC: 0.24, bC: 0.36 },
    { id: 'tank',      type: 1,  r: 22, hp: 72, spd: 50, dmg: 10, xp: 10, kbRes: 0.68, sprite: 'en_1',  rC: 0.90, gC: 0.54, bC: 0.20 },
    { id: 'shooter',   type: 2,  r: 15, hp: 28, spd: 64, dmg: 6,  xp: 6,  kbRes: 0.15, sprite: 'en_2',  rC: 0.78, gC: 0.28, bC: 0.96 },
    { id: 'splitter',  type: 3,  r: 18, hp: 32, spd: 68, dmg: 7,  xp: 7,  kbRes: 0.20, sprite: 'en_3',  rC: 0.48, gC: 0.95, bC: 0.28 },
    { id: 'charger',   type: 4,  r: 17, hp: 48, spd: 70, dmg: 10, xp: 9,  kbRes: 0.42, sprite: 'en_4',  rC: 1.00, gC: 0.46, bC: 0.16 },
    { id: 'bomber',    type: 5,  r: 16, hp: 24, spd: 88, dmg: 12, xp: 6,  kbRes: 0.10, sprite: 'en_5',  rC: 1.00, gC: 0.80, bC: 0.15 },
    { id: 'shield',    type: 6,  r: 19, hp: 58, spd: 60, dmg: 8,  xp: 9,  kbRes: 0.52, sprite: 'en_6',  rC: 0.24, gC: 0.68, bC: 1.00 },
    { id: 'healer',    type: 7,  r: 16, hp: 36, spd: 64, dmg: 6,  xp: 11, kbRes: 0.20, sprite: 'en_7',  rC: 0.18, gC: 0.95, bC: 0.62 },
    { id: 'ghost',     type: 8,  r: 15, hp: 28, spd: 80, dmg: 7,  xp: 7,  kbRes: 0.25, sprite: 'en_8',  rC: 0.45, gC: 0.92, bC: 1.00 },
    { id: 'swarmling', type: 9,  r: 11, hp: 10, spd: 94, dmg: 3.5, xp: 2, kbRes: 0.00, sprite: 'en_9',  rC: 0.95, gC: 0.32, bC: 0.78 },
    // Stage Bosses (10=Rooftops, 11=Metro, 12=Harbour)
    { id: 'boss_crusher',   type: 10, nameKey: 'b_crusher',   r: 38, hp: 1850, spd: 84, dmg: 16, xp: 90,  kbRes: 0.94, sprite: 'boss_0', rC: 1.00, gC: 0.22, bC: 0.36, isBoss: true },
    { id: 'boss_matriarch', type: 11, nameKey: 'b_matriarch', r: 40, hp: 4600, spd: 80, dmg: 19, xp: 150, kbRes: 0.96, sprite: 'boss_1', rC: 0.92, gC: 0.78, bC: 0.12, isBoss: true },
    { id: 'boss_apex',      type: 12, nameKey: 'b_apex',      r: 46, hp: 10200, spd: 88, dmg: 24, xp: 280, kbRes: 0.98, sprite: 'boss_2', rC: 0.85, gC: 0.22, bC: 1.00, isBoss: true },
    // Heavy / Specialist Enemies
    { id: 'sniper',     type: 13, r: 16, hp: 34, spd: 62, dmg: 10, xp: 9,  kbRes: 0.18, sprite: 'en_13', rC: 1.00, gC: 0.28, bC: 0.48 },
    { id: 'necro',      type: 14, r: 18, hp: 52, spd: 58, dmg: 7,  xp: 12, kbRes: 0.30, sprite: 'en_14', rC: 0.68, gC: 0.32, bC: 1.00 },
    { id: 'juggernaut', type: 15, r: 23, hp: 96, spd: 52, dmg: 12, xp: 14, kbRes: 0.74, sprite: 'en_15', rC: 0.40, gC: 0.86, bC: 1.00 },
    // Mini-Bosses
    { id: 'miniboss_warden', type: 16, nameKey: 'b_warden', r: 34, hp: 2800, spd: 78, dmg: 17, xp: 120, kbRes: 0.92, sprite: 'boss_3', rC: 0.32, gC: 0.86, bC: 1.00, isBoss: true, isMiniBoss: true },
    { id: 'miniboss_hydra',  type: 17, nameKey: 'b_hydra',  r: 36, hp: 6200, spd: 86, dmg: 21, xp: 190, kbRes: 0.95, sprite: 'boss_4', rC: 0.22, gC: 0.96, bC: 0.56, isBoss: true, isMiniBoss: true }
  ];

  const SPAWN_TYPES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 13, 14, 15];

  // Steeper density curve so Normal without shop upgrades pressures hard in Stage 2 (4–8 min)
  const DENSITY_CURVE = [
    { min: 0.0,  rate: 2.6,  maxAlive: 32,   hpMul: 0.56, speedMul: 0.80, dmgMul: 0.31 },
    { min: 1.5,  rate: 4.6,  maxAlive: 67,   hpMul: 0.85, speedMul: 0.90, dmgMul: 0.60 },
    { min: 3.0,  rate: 7.8, maxAlive: 125,  hpMul: 1.27, speedMul: 1.00, dmgMul: 0.90 },
    { min: 4.0,  rate: 12.2, maxAlive: 210,  hpMul: 1.98, speedMul: 1.08, dmgMul: 1.30 },
    { min: 6.0,  rate: 18.9, maxAlive: 350,  hpMul: 3.05, speedMul: 1.15, dmgMul: 1.84 },
    { min: 8.0,  rate: 26.5, maxAlive: 560,  hpMul: 4.55, speedMul: 1.20, dmgMul: 2.48 },
    { min: 10.0, rate: 33.0, maxAlive: 820,  hpMul: 6.10, speedMul: 1.25, dmgMul: 2.88 },
    { min: 12.0, rate: 40.0, maxAlive: 1150, hpMul: 7.90, speedMul: 1.29, dmgMul: 3.30 }
  ];

  function sampleDensity(seconds, isMobile, diffDef, stageIdx) {
    const mins = Math.max(0, seconds / 60);
    const mobileCap = isMobile ? 480 : 1500;
    const d = diffDef || DIFFICULTIES[0];
    const st = STAGES[Math.max(0, Math.min(STAGES.length - 1, stageIdx || 0))];
    let a = DENSITY_CURVE[0], b = DENSITY_CURVE[DENSITY_CURVE.length - 1];
    if (mins >= b.min) {
      const extra = mins - b.min;
      return {
        rate: (b.rate + extra * 4.2) * d.rateMul,
        maxAlive: mobileCap,
        hpMul: (b.hpMul + Math.pow(extra / 1.8, 1.35) * 1.8) * d.hpMul,
        speedMul: Math.min(1.52, (b.speedMul + extra * 0.025) * d.spdMul),
        dmgMul: (b.dmgMul + extra * 0.24) * d.dmgMul,
        weights: st.weights
      };
    }
    for (let i = 0; i < DENSITY_CURVE.length - 1; i++) {
      if (mins >= DENSITY_CURVE[i].min && mins <= DENSITY_CURVE[i + 1].min) {
        a = DENSITY_CURVE[i];
        b = DENSITY_CURVE[i + 1];
        break;
      }
    }
    const span = Math.max(0.001, b.min - a.min);
    const t = (mins - a.min) / span;
    return {
      rate: (a.rate + (b.rate - a.rate) * t) * d.rateMul,
      maxAlive: Math.min(mobileCap, Math.round((a.maxAlive + (b.maxAlive - a.maxAlive) * t) * Math.min(1.3, d.rateMul))),
      hpMul: (a.hpMul + (b.hpMul - a.hpMul) * t) * d.hpMul,
      speedMul: Math.min(1.48, (a.speedMul + (b.speedMul - a.speedMul) * t) * d.spdMul),
      dmgMul: (a.dmgMul + (b.dmgMul - a.dmgMul) * t) * d.dmgMul,
      weights: st.weights
    };
  }

  // Distinct weapon & combat sound engine with per-sound cooldown throttling
  const lastSfxTime = Object.create(null);
  function canPlay(id, minGapMs) {
    if (!w.Solo || !w.Solo.isSoundOn()) return false;
    const now = performance.now();
    if (lastSfxTime[id] && now - lastSfxTime[id] < minGapMs) return false;
    lastSfxTime[id] = now;
    return true;
  }

  const SwarmSfx = {
    weapon: function (id, evo) {
      if (!canPlay('w_' + id, (id === 'dart' || id === 'drone' || id === 'flame' || id === 'turret') ? 75 : 120)) return;
      const t = w.Solo.tone;
      if (id === 'dart') {
        t(evo ? 960 : 780, 'square', 0.055, 0.028, evo ? 380 : 420);
      } else if (id === 'saw') {
        t(evo ? 210 : 175, 'sawtooth', 0.09, 0.025, 250);
      } else if (id === 'arc') {
        t(1420, 'sawtooth', 0.07, 0.032, 340);
        setTimeout(() => t(880, 'square', 0.04, 0.02, 1600), 28);
      } else if (id === 'scythe') {
        t(260, 'triangle', 0.13, 0.04, evo ? 620 : 480);
      } else if (id === 'mortar') {
        t(160, 'sine', 0.14, 0.055, 58);
      } else if (id === 'nova') {
        t(190, 'triangle', 0.16, 0.055, 72);
        t(520, 'sine', 0.11, 0.03, 180);
      } else if (id === 'laser') {
        t(620, 'sawtooth', 0.18, 0.03, 940);
      } else if (id === 'drone') {
        t(1100, 'triangle', 0.045, 0.024, 680);
      } else if (id === 'frost') {
        t(1680, 'sine', 0.08, 0.03, 920);
      } else if (id === 'acid') {
        t(340, 'sine', 0.11, 0.032, 160);
      } else if (id === 'flame') {
        t(evo ? 260 : 210, 'sawtooth', 0.07, 0.022, 110);
      } else if (id === 'chakram') {
        t(evo ? 840 : 660, 'triangle', 0.09, 0.032, 1120);
      } else if (id === 'mine') {
        t(480, 'sine', 0.07, 0.028, 320);
      } else if (id === 'spear') {
        t(evo ? 1320 : 1040, 'sawtooth', 0.10, 0.036, 300);
      } else if (id === 'vortex') {
        t(150, 'sine', 0.22, 0.045, 92);
      } else if (id === 'turret') {
        t(evo ? 920 : 720, 'square', 0.04, 0.024, 420);
      }
    },
    explode: function (big) {
      if (!canPlay('exp', big ? 80 : 100)) return;
      w.Solo.tone(big ? 120 : 150, 'sawtooth', big ? 0.24 : 0.14, big ? 0.065 : 0.04, 36);
    },
    hit: function (crit) {
      if (!canPlay('hit', 42)) return;
      w.Solo.tone(crit ? 640 : 280, crit ? 'triangle' : 'square', 0.035, crit ? 0.032 : 0.018, crit ? 920 : 180);
    },
    kill: function () {
      if (!canPlay('kill', 55)) return;
      w.Solo.tone(360, 'triangle', 0.055, 0.026, 540);
    },
    xp: function (tier) {
      if (!canPlay('xp', 36)) return;
      const f = 680 + (tier || 0) * 180 + (Math.random() * 60);
      w.Solo.tone(f, 'sine', 0.045, 0.025, f * 1.25);
    },
    coin: function () {
      if (!canPlay('coin', 50)) return;
      w.Solo.tone(980, 'triangle', 0.05, 0.035, 1480);
    },
    hurt: function () {
      if (!canPlay('hurt', 160)) return;
      w.Solo.tone(150, 'sawtooth', 0.14, 0.06, 70);
    },
    dash: function () {
      if (!canPlay('dash', 150)) return;
      w.Solo.tone(420, 'triangle', 0.11, 0.04, 920);
    },
    skill: function () {
      if (!canPlay('skill', 200)) return;
      [330, 523, 784].forEach((f, i) => {
        setTimeout(() => w.Solo.tone(f, 'sawtooth', 0.12, 0.045, f * 1.2), i * 45);
      });
    },
    levelUp: function () {
      [440, 554.37, 659.25, 880].forEach((f, i) => {
        setTimeout(() => w.Solo.tone(f, 'triangle', 0.14, 0.055, f * 1.06), i * 55);
      });
    },
    bossWarn: function () {
      [220, 185, 220].forEach((f, i) => {
        setTimeout(() => w.Solo.tone(f, 'sawtooth', 0.18, 0.06, f * 0.8), i * 160);
      });
    },
    pickup: function () {
      [523, 784, 1046].forEach((f, i) => {
        setTimeout(() => w.Solo.tone(f, 'sine', 0.11, 0.05), i * 50);
      });
    }
  };

  w.SwarmData = {
    DICT,
    DIFFICULTIES,
    STAGES,
    HEROES,
    OUTFITS,
    ARENAS,
    WEAPON_MAX_LV,
    WEAPONS,
    PASSIVES,
    RELICS,
    CURSED_PACTS,
    ENDLESS_BONUSES,
    SHOP_ITEMS,
    ENEMIES,
    SPAWN_TYPES,
    DENSITY_CURVE,
    sampleDensity,
    iconSvg,
    Sfx: SwarmSfx,
    byId: function (list, id) {
      for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return null;
    }
  };
})(window);
