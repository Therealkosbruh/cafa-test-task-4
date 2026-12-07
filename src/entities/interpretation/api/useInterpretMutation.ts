'use client';

import { useMutation } from '@tanstack/react-query';
import type {
  InterpretationRequest,
  InterpretationResult,
} from '@/entities/animal/model/types';

async function postInterpretation(
  payload: InterpretationRequest
): Promise<InterpretationResult> {
  const response = await fetch('/api/interpret', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = 'Ошибка сервера при трактовке сигнала.';
    try {
      const errData = (await response.json()) as { error?: string };
      if (errData.error) {
        message = errData.error;
      }
    } catch {
      // 
    }
    throw new Error(message);
  }

  return (await response.json()) as InterpretationResult;
}

export function useInterpretMutation() {
  return useMutation<InterpretationResult, Error, InterpretationRequest>({
    mutationFn: postInterpretation,
  });
}
