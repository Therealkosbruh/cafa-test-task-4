'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MAX_ADAPTATION_DELTA } from '@/entities/animal/lib/interpretSignal';
import type {
  AdaptationDeltaEntry,
  AdaptationLogItem,
  SpeciesId,
  UserVerifiedNote,
} from '@/entities/animal/model/types';

const FEEDBACK_STEP = 0.04;
const VERIFIED_NOTE_STEP = 0.06;

function clampDelta(value: number): number {
  return Number(Math.min(MAX_ADAPTATION_DELTA, Math.max(-MAX_ADAPTATION_DELTA, value)).toFixed(2));
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

interface ApplyFeedbackParams {
  ruleId: string;
  ruleTitle: string;
  speciesId: SpeciesId;
  action: 'confirm' | 'dispute';
  rationale: string;
}

interface AddVerifiedNoteParams {
  ruleId: string;
  ruleTitle: string;
  speciesId: SpeciesId;
  note: string;
  doi?: string;
}

interface AdaptationState {
  deltas: Record<string, AdaptationDeltaEntry>;
  logs: AdaptationLogItem[];
  verifiedNotes: UserVerifiedNote[];
  applyFeedback: (params: ApplyFeedbackParams) => void;
  addVerifiedNote: (params: AddVerifiedNoteParams) => void;
  resetRule: (ruleId: string) => void;
  resetAll: () => void;
}

export const useAdaptationStore = create<AdaptationState>()(
  persist(
    (set) => ({
      deltas: {},
      logs: [],
      verifiedNotes: [],

      applyFeedback: ({ ruleId, ruleTitle, speciesId, action, rationale }) => {
        set((state) => {
          const current = state.deltas[ruleId];
          const previousDelta = current?.delta ?? 0;
          const step = action === 'confirm' ? FEEDBACK_STEP : -FEEDBACK_STEP;
          const newDelta = clampDelta(previousDelta + step);
          const now = new Date().toISOString();

          const nextEntry: AdaptationDeltaEntry = {
            ruleId,
            speciesId,
            delta: newDelta,
            feedbackCount: (current?.feedbackCount ?? 0) + 1,
            lastUpdatedAt: now,
          };

          const logItem: AdaptationLogItem = {
            id: createId(),
            timestamp: now,
            ruleId,
            ruleTitle,
            speciesId,
            action,
            previousDelta,
            newDelta,
            rationale: rationale.trim() || (action === 'confirm' ? 'Подтверждение наблюдением' : 'Оспаривание трактовки'),
          };

          return {
            deltas: { ...state.deltas, [ruleId]: nextEntry },
            logs: [logItem, ...state.logs].slice(0, 50),
          };
        });
      },

      addVerifiedNote: ({ ruleId, ruleTitle, speciesId, note, doi }) => {
        set((state) => {
          const current = state.deltas[ruleId];
          const previousDelta = current?.delta ?? 0;
          const newDelta = clampDelta(previousDelta + VERIFIED_NOTE_STEP);
          const now = new Date().toISOString();

          const nextEntry: AdaptationDeltaEntry = {
            ruleId,
            speciesId,
            delta: newDelta,
            feedbackCount: (current?.feedbackCount ?? 0) + 1,
            lastUpdatedAt: now,
          };

          const verifiedNote: UserVerifiedNote = {
            id: createId(),
            speciesId,
            ruleId,
            note: note.trim(),
            doi: doi?.trim() || undefined,
            createdAt: now,
          };

          const logItem: AdaptationLogItem = {
            id: createId(),
            timestamp: now,
            ruleId,
            ruleTitle,
            speciesId,
            action: 'verified_note',
            previousDelta,
            newDelta,
            rationale: note.trim(),
            referenceDoi: doi?.trim() || undefined,
          };

          return {
            deltas: { ...state.deltas, [ruleId]: nextEntry },
            verifiedNotes: [verifiedNote, ...state.verifiedNotes].slice(0, 30),
            logs: [logItem, ...state.logs].slice(0, 50),
          };
        });
      },

      resetRule: (ruleId) => {
        set((state) => {
          const nextDeltas = { ...state.deltas };
          delete nextDeltas[ruleId];
          return {
            deltas: nextDeltas,
            verifiedNotes: state.verifiedNotes.filter((n) => n.ruleId !== ruleId),
          };
        });
      },

      resetAll: () => {
        set({
          deltas: {},
          logs: [],
          verifiedNotes: [],
        });
      },
    }),
    {
      name: 'animal-translator-adaptation-v1',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
