import type { SpeciesId, SpeciesProfile } from '@/entities/animal/model/types';

export const SPECIES_CATALOG: readonly SpeciesProfile[] = [
  {
    id: 'cat',
    commonName: 'Домашняя кошка',
    scientificName: 'Felis catus',
    shortDescription: 'Тонкая мимика (276 выражений), положение ушей, хвоста и модуляции мурлыканья.',
    communicationNote: 'В отличие от собак, виляние/резкие взмахи хвостом у кошек чаще сигнализируют о раздражении или возбуждении, а не о радости.',
    features: [
      {
        id: 'cat_slow_blink',
        label: 'Медленное моргание / прищур',
        modality: 'visual',
        keywords: ['моргает', 'медленно моргает', 'прищур', 'щурится', 'slow blink', 'narrowing eyes'],
      },
      {
        id: 'cat_solicitation_purr',
        label: 'Мурлыканье с высоким призвуком',
        modality: 'vocal',
        keywords: ['мурлычет', 'мурчит', 'высокое мурлыканье', 'purr', 'solicitation purr', 'просящее'],
        acousticHint: { minPitchHz: 180, maxPitchHz: 560, rhythmic: true },
      },
      {
        id: 'cat_flattened_ears',
        label: 'Прижатые в стороны/назад уши',
        modality: 'posture',
        keywords: ['прижал уши', 'уши прижаты', 'уши назад', 'flattened ears', 'ears back'],
      },
      {
        id: 'cat_hissing',
        label: 'Шипение / открытая пасть',
        modality: 'vocal',
        keywords: ['шипит', 'шипение', 'hiss', 'hissing', 'рычит'],
        acousticHint: { minPitchHz: 800, maxPitchHz: 4000 },
      },
      {
        id: 'cat_tail_lashing',
        label: 'Резкие взмахи хвостом',
        modality: 'posture',
        keywords: ['бьёт хвостом', 'машет хвостом', 'хлещет хвостом', 'tail lash', 'twitching tail'],
      },
      {
        id: 'cat_relaxed_posture',
        label: 'Расслабленный корпус, хвост трубой',
        modality: 'posture',
        keywords: ['расслаблен', 'хвост трубой', 'поднят хвост', 'relaxed', 'tail up'],
      },
    ],
    contexts: [
      {
        id: 'cat_ctx_feeding',
        label: 'Перед кормлением / у миски',
        description: 'Животное взаимодействует с человеком в ожидании еды.',
        keywords: ['еда', 'миска', 'корм', 'утро', 'голод', 'food', 'feeding'],
      },
      {
        id: 'cat_ctx_calm_contact',
        label: 'Спокойный контакт с хозяином',
        description: 'Тихая обстановка, привычная территория, нет угроз.',
        keywords: ['спокойно', 'на диване', 'хозяин', 'гладит', 'calm', 'owner'],
      },
      {
        id: 'cat_ctx_stranger_threat',
        label: 'Незнакомец / чужое животное / ветклиника',
        description: 'Потенциальный стрессор или нарушение личного пространства.',
        keywords: ['незнакомец', 'курьер', 'чужой', 'ветеринар', 'stranger', 'vet', 'threat'],
      },
      {
        id: 'cat_ctx_unknown',
        label: 'Контекст не указан',
        description: 'Снижает точность трактовки из-за неоднозначности сигналов.',
        keywords: [],
      },
    ],
    examplePrompts: [
      {
        label: 'Дружелюбный контакт',
        text: 'Кот спокойно сидит на диване, смотрит на меня и медленно моргает, корпус расслаблен.',
        contextId: 'cat_ctx_calm_contact',
        featureIds: ['cat_slow_blink', 'cat_relaxed_posture'],
      },
      {
        label: 'Оборона при стрессе',
        text: 'Когда зашёл курьер, кошка прижала уши, шипит и резко бьёт хвостом.',
        contextId: 'cat_ctx_stranger_threat',
        featureIds: ['cat_flattened_ears', 'cat_hissing', 'cat_tail_lashing'],
      },
      {
        label: 'Недостаток данных (тест)',
        text: 'Кот просто сидит у окна и смотрит вдаль.',
        contextId: 'cat_ctx_unknown',
        featureIds: [],
      },
    ],
  },
  {
    id: 'dog',
    commonName: 'Домашняя собака',
    scientificName: 'Canis lupus familiaris',
    shortDescription: 'Асимметрия виляния хвостом, акустика лая и визуальные сигналы примирения.',
    communicationNote: 'Облизывание носа и зевота вне сна у собак - ключевые сигналы деэскалации, тогда как у кошек они имеют иное значение.',
    features: [
      {
        id: 'dog_tail_right',
        label: 'Виляние хвостом со смещением вправо',
        modality: 'posture',
        keywords: ['хвост вправо', 'виляет вправо', 'tail right', 'right wag'],
      },
      {
        id: 'dog_tail_left',
        label: 'Виляние хвостом со смещением влево',
        modality: 'posture',
        keywords: ['хвост влево', 'виляет влево', 'tail left', 'left wag'],
      },
      {
        id: 'dog_lip_lick_yawn',
        label: 'Облизывание носа / зевота / отведение взгляда',
        modality: 'visual',
        keywords: ['облизывает нос', 'зевает', 'отводит взгляд', 'lip lick', 'yawn', 'calming signal'],
      },
      {
        id: 'dog_low_bark',
        label: 'Низкий хриплый ритмичный лай',
        modality: 'vocal',
        keywords: ['низкий лай', 'грубый лай', 'лает низко', 'low bark', 'harsh bark'],
        acousticHint: { minPitchHz: 150, maxPitchHz: 550, rhythmic: true },
      },
      {
        id: 'dog_high_bark',
        label: 'Высокий тональный лай с паузами',
        modality: 'vocal',
        keywords: ['высокий лай', 'звонкий лай', 'скулит', 'high bark', 'play bark'],
        acousticHint: { minPitchHz: 600, maxPitchHz: 1800 },
      },
      {
        id: 'dog_tense_body',
        label: 'Напряжённый корпус / замирание',
        modality: 'posture',
        keywords: ['напряжена', 'замерла', 'жёсткая поза', 'tense', 'freeze'],
      },
    ],
    contexts: [
      {
        id: 'dog_ctx_owner_greeting',
        label: 'Встреча с хозяином / игра',
        description: 'Положительный социальный контакт со знакомым человеком.',
        keywords: ['хозяин', 'пришёл домой', 'игра', 'owner', 'play', 'greeting'],
      },
      {
        id: 'dog_ctx_social_pressure',
        label: 'Близкий контакт / незнакомая собака / нависание',
        description: 'Социальное давление, осмотр или встреча с доминантной особью.',
        keywords: ['незнакомая собака', 'нависает', 'обнимает', 'осмотр', 'stranger', 'pressure'],
      },
      {
        id: 'dog_ctx_guarding',
        label: 'Незнакомец у двери / охрана территории',
        description: 'Реакция на вторжение или резкий внешний стимул.',
        keywords: ['дверь', 'звонок', 'чужой', 'охрана', 'door', 'intruder'],
      },
      {
        id: 'dog_ctx_unknown',
        label: 'Контекст не указан',
        description: 'Без контекста лай и виляние хвостом могут трактоваться двояко.',
        keywords: [],
      },
    ],
    examplePrompts: [
      {
        label: 'Сигнал примирения',
        text: 'Когда незнакомец наклонился погладить собаку, она отвела взгляд, облизала нос и зевнула.',
        contextId: 'dog_ctx_social_pressure',
        featureIds: ['dog_lip_lick_yawn'],
      },
      {
        label: 'Охранный лай',
        text: 'У входной двери собака замерла в напряжённой позе и выдаёт низкий хриплый ритмичный лай.',
        contextId: 'dog_ctx_guarding',
        featureIds: ['dog_low_bark', 'dog_tense_body'],
      },
    ],
  },
  {
    id: 'dolphin',
    commonName: 'Афалина (дельфин)',
    scientificName: 'Tursiops truncatus',
    shortDescription: 'Индивидуальные сигнатурные свисты, импульсные серии (burst-pulse) и хлопки челюстями.',
    communicationNote: 'Акустическая коммуникация под водой доминирует над мимикой; частотные диапазоны (4–20 кГц) принципиально выше, чем у наземных млекопитающих.',
    features: [
      {
        id: 'dolphin_signature_whistle',
        label: 'Тональный свист с устойчивым контуром',
        modality: 'acoustic',
        keywords: ['свист', 'сигнатурный свист', 'whistle', 'signature whistle', 'тональный'],
        acousticHint: { minPitchHz: 2500, maxPitchHz: 18000 },
      },
      {
        id: 'dolphin_burst_pulse',
        label: 'Серия быстрых импульсов (burst-pulse / скрежет)',
        modality: 'acoustic',
        keywords: ['импульсы', 'burst-pulse', 'скрежет', 'треск', 'squawk'],
        acousticHint: { minPitchHz: 500, maxPitchHz: 4000, rhythmic: true },
      },
      {
        id: 'dolphin_jaw_clap',
        label: 'Резкий хлопок челюстями (jaw clap)',
        modality: 'visual',
        keywords: ['хлопок челюстями', 'щёлкает челюстями', 'jaw clap', 'открытая пасть'],
      },
    ],
    contexts: [
      {
        id: 'dolphin_ctx_separation',
        label: 'Разделение группы / поиск сородича',
        description: 'Особи потеряли визуальный контакт в толще воды.',
        keywords: ['разделение', 'потерял', 'стая', 'separation', 'pod'],
      },
      {
        id: 'dolphin_ctx_conflict',
        label: 'Конкуренция / конфликтное сближение',
        description: 'Спор за ресурс, самку или нарушение дистанции.',
        keywords: ['конфликт', 'конкуренция', 'агрессия', 'conflict', 'chase'],
      },
      {
        id: 'dolphin_ctx_unknown',
        label: 'Контекст не указан',
        description: 'Акустические сигналы без поведенческого контекста могут быть игровыми.',
        keywords: [],
      },
    ],
    examplePrompts: [
      {
        label: 'Контактный свист',
        text: 'После разделения группы афалина повторяет чистый тональный свист с одинаковым контуром.',
        contextId: 'dolphin_ctx_separation',
        featureIds: ['dolphin_signature_whistle'],
      },
      {
        label: 'Предупреждение в конфликте',
        text: 'При резком сближении соперника дельфин издаёт burst-pulse и делает хлопок челюстями.',
        contextId: 'dolphin_ctx_conflict',
        featureIds: ['dolphin_burst_pulse', 'dolphin_jaw_clap'],
      },
    ],
  },
  {
    id: 'raven',
    commonName: 'Ворон обыкновенный',
    scientificName: 'Corvus corax',
    shortDescription: 'Пищевые призывы «haa» и референциальные жесты с предметами в клюве.',
    communicationNote: 'У врановых отсутствуют лицевые мышцы млекопитающих; ключевую роль играют вокализации и демонстрация объектов клювом.',
    features: [
      {
        id: 'raven_food_yell',
        label: 'Громкий протяжный крик «haa»',
        modality: 'vocal',
        keywords: ['крик haa', 'пищевой крик', 'громкий крик', 'yell', 'food call', 'haa'],
        acousticHint: { minPitchHz: 400, maxPitchHz: 1800, minDurationMs: 300 },
      },
      {
        id: 'raven_object_showing',
        label: 'Демонстрация/протягивание предмета клювом',
        modality: 'visual',
        keywords: ['предмет в клюве', 'протягивает ветку', 'показывает камень', 'showing', 'offering', 'gesture'],
      },
    ],
    contexts: [
      {
        id: 'raven_ctx_carcass',
        label: 'Найден источник пищи (падаль / корм)',
        description: 'Обнаружение крупного пищевого ресурса, часто охраняемого другими.',
        keywords: ['еда', 'пища', 'падаль', 'корм', 'food', 'carcass'],
      },
      {
        id: 'raven_ctx_pair_bonding',
        label: 'Взаимодействие с партнёром',
        description: 'Социальный контакт между двумя воронами в паре.',
        keywords: ['партнёр', 'пара', 'ухаживание', 'partner', 'pair'],
      },
      {
        id: 'raven_ctx_unknown',
        label: 'Контекст не указан',
        description: 'Недостаточно данных о социальной ситуации.',
        keywords: [],
      },
    ],
    examplePrompts: [
      {
        label: 'Призыв к пище',
        text: 'Молодой ворон у найденной пищи издаёт громкий протяжный крик haa.',
        contextId: 'raven_ctx_carcass',
        featureIds: ['raven_food_yell'],
      },
      {
        label: 'Референциальный жест',
        text: 'Ворон держит веточку в клюве и протягивает её партнёру, привлекая внимание.',
        contextId: 'raven_ctx_pair_bonding',
        featureIds: ['raven_object_showing'],
      },
    ],
  },
];

export const SPECIES_BY_ID: ReadonlyMap<SpeciesId, SpeciesProfile> = new Map(
  SPECIES_CATALOG.map((species) => [species.id, species])
);
