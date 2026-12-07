# Переводчик сигналов животных

## Стек и архитектура

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript (strict + `noUncheckedIndexedAccess`)
- **Архитектура:** Feature-Sliced Design (FSD): `app/`, `widgets/`, `features/`, `entities/`, `shared/`
- **Server State:** TanStack Query (`useInterpretMutation`, `useVerifySourceQuery`) + Next.js Route Handlers (`/api/interpret`, `/api/sources/verify`, `/api/species`)
- **Client State:** Zustand + `persist` (`localStorage`) для параметров адаптации, проверенных наблюдений и аудит-лога
- **Стили:** SCSS Modules с переменными, миксинами и адаптивной сеткой
- **Внешние открытые API:**
  - **Crossref API** (`api.crossref.org`) и **OpenAlex API** (`api.openalex.org`) - живая верификация DOI и цитируемости источников (с fallback на локальные метаданные при недоступности сети)
  - **Web Audio API** (встроен в браузер) - извлечение доминирующей частоты, длительности и ритмичности загруженного аудиосигнала

## Виды животных и проверяемая база

В структурированной базе знаний (`src/entities/animal/data/`) представлено **4 вида**:

1. **Домашняя кошка (*Felis catus*)** - *Scott & Florkiewicz (2023)*, *McComb et al. (2009)*, *Humphrey et al. (2020)*
2. **Домашняя собака (*Canis lupus familiaris*)** - *Quaranta et al. (2007)*, *Pongrácz et al. (2005)*, *Mariti et al. (2017)*
3. **Афалина / дельфин (*Tursiops truncatus*)** - *Janik & Sayigh (2013)*, *Herzing (1996)*
4. **Ворон обыкновенный (*Corvus corax*)** - *Bugnyar et al. (2001)*, *Pika & Bugnyar (2011)*

## Запуск

```bash
npm install
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

### Проверка сборки и типов

```bash
npm run typecheck
npm run build
```
