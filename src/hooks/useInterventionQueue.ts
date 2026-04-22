import { useCallback, useEffect, useRef } from 'react';

import { useQueryClient } from '@providers';
import firestore from '@react-native-firebase/firestore';
import { useQuery } from '@tanstack/react-query';
import { Intervention } from '@types';
import { useUserDetailsQuery } from './userDetails';

// Queue management utilities
export class InterventionPriorityQueue {
  private queue: (Intervention | LocalIntervention)[] = [];

  constructor() {
    this.queue = [];
  }

  // Add intervention to queue and sort by priority (higher priority first)
  enqueue(intervention: Intervention | LocalIntervention): void {
    // Check if intervention already exists to avoid duplicates
    const existingIndex = this.queue.findIndex(
      (item) => item.intervention_id === intervention.intervention_id
    );

    if (existingIndex >= 0) {
      // Update existing intervention
      this.queue[existingIndex] = intervention;
    } else {
      // Add new intervention
      this.queue.push(intervention);
    }

    // Sort by priority (higher numbers first), then by created_at (older first)
    this.queue.sort((a, b) => {
      const aIsLocal = 'is_local' in a && a.is_local;
      const bIsLocal = 'is_local' in b && b.is_local;
      if (aIsLocal != bIsLocal) {
        return aIsLocal ? -1 : 1;
      }
      if (a.priority !== b.priority) {
        return (b.priority || 0) - (a.priority || 0); // Higher priority first
      }
      if (a.type !== b.type) {
        return a.type.localeCompare(b.type);
      }
      return (a.created_at || 0) - (b.created_at || 0); // Older first for same priority
    });
  }

  // Get next intervention without removing it
  peek(): Intervention | LocalIntervention | null {
    return this.queue.length > 0 ? this.queue[0] : null;
  }

  // Remove and return the highest priority intervention
  dequeue(): Intervention | LocalIntervention | null {
    return this.queue.shift() || null;
  }

  // Remove specific intervention by ID
  remove(interventionId: string): boolean {
    const index = this.queue.findIndex(
      (item) => item.intervention_id === interventionId
    );
    if (index >= 0) {
      this.queue.splice(index, 1);
      return true;
    }
    return false;
  }

  // Get all interventions in queue
  getAll(): (Intervention | LocalIntervention)[] {
    return [...this.queue];
  }

  // Check if intervention exists in queue
  has(interventionId: string): boolean {
    return this.queue.some((item) => item.intervention_id === interventionId);
  }

  // Get queue size
  size(): number {
    return this.queue.length;
  }

  // Clear entire queue
  clear(): void {
    this.queue = [];
  }

  // Remove expired interventions
  removeExpired(): (Intervention | LocalIntervention)[] {
    const now = Date.now();
    const expiredInterventions = this.queue.filter(
      (intervention) =>
        intervention.expire_at &&
        intervention.expire_at > 0 &&
        intervention.expire_at < now
    );

    this.queue = this.queue.filter(
      (intervention) =>
        !(
          intervention.expire_at &&
          intervention.expire_at > 0 &&
          intervention.expire_at < now
        )
    );

    return expiredInterventions;
  }
}

// Query keys for managing queue state
export const InterventionQueueKeys = {
  QUEUE: ['intervention_queue'] as const,
  CURRENT: ['intervention_queue', 'current'] as const,
  PROCESSING: ['intervention_queue', 'processing'] as const,
} as const;

type QueueState = {
  queue: (Intervention | LocalIntervention)[];
  currentIntervention: Intervention | LocalIntervention | null;
  isProcessing: boolean;
};

// Hook for managing intervention queue
export const useInterventionQueue = () => {
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  const queryClient = useQueryClient();
  const queueRef = useRef(new InterventionPriorityQueue());
  const isProcessingRef = useRef(false);

  // Initialize queue state in query client
  useEffect(() => {
    if (!queryClient.getQueryData(InterventionQueueKeys.QUEUE)) {
      queryClient.setQueryData(InterventionQueueKeys.QUEUE, {
        queue: [],
        currentIntervention: null,
        isProcessing: false,
      } as QueueState);
    }
  }, [queryClient]);

  // Get current queue state
  const getQueueState = useCallback((): QueueState => {
    return (
      queryClient.getQueryData(InterventionQueueKeys.QUEUE) || {
        queue: [],
        currentIntervention: null,
        isProcessing: false,
      }
    );
  }, [queryClient]);

  // Update queue state
  const updateQueueState = useCallback(
    (updates: Partial<QueueState>) => {
      queryClient.setQueryData(
        InterventionQueueKeys.QUEUE,
        (prev: QueueState) => ({
          ...prev,
          ...updates,
        })
      );
      // Invalidate rather than refetch — avoids synchronous render cascades
      // when processNextIntervention is called multiple times in quick succession.
      queryClient.invalidateQueries({
        queryKey: InterventionQueueKeys.CURRENT,
      });
    },
    [queryClient]
  );

  const consumeIntervention = useCallback(
    (interventionId: string) => {
      if (!userId) return;
      firestore()
        .collection('user_interventions')
        .doc(userId.toString())
        .collection('interventions')
        .doc(interventionId)
        .update({
          is_consumed: true,
          consumed_at: Date.now(),
        });
      updateQueueState({
        queue: queueRef.current.getAll(),
        currentIntervention: null,
        isProcessing: false,
      });
    },
    [updateQueueState, userId]
  );

  // Process next intervention in queue
  const processNextIntervention = useCallback(() => {
    if (isProcessingRef.current) return;

    isProcessingRef.current = true;
    updateQueueState({ isProcessing: true });

    // Remove expired interventions first
    const expiredInterventions = queueRef.current.removeExpired();

    // Mark expired interventions as consumed in Firebase
    expiredInterventions.forEach((intervention) => {
      if (userId) {
        firestore()
          .collection('user_interventions')
          .doc(userId.toString())
          .collection('interventions')
          .doc(intervention.intervention_id)
          .update({
            is_consumed: true,
            consumed_at: Date.now(),
          })
          .catch(console.error);
      }
    });

    const nextIntervention = queueRef.current.dequeue();

    updateQueueState({
      queue: queueRef.current.getAll(),
      currentIntervention: nextIntervention,
      isProcessing: false,
    });

    isProcessingRef.current = false;
  }, [updateQueueState, userId]);

  // Add intervention to queue
  const addIntervention = useCallback(
    (intervention: Intervention | LocalIntervention) => {
      queueRef.current.enqueue(intervention);
      updateQueueState({
        queue: queueRef.current.getAll(),
      });

      // If not currently processing, start processing queue
      const state = getQueueState();
      if (!state.isProcessing && !state.currentIntervention) {
        processNextIntervention();
      }
    },
    [updateQueueState, getQueueState, processNextIntervention]
  );

  // Mark current intervention as consumed and process next
  const consumeCurrentIntervention = useCallback(async () => {
    const state = getQueueState();
    const currentIntervention = state.currentIntervention;

    if (!currentIntervention || !userId) return;

    if ('is_local' in currentIntervention && currentIntervention.is_local) {
      updateQueueState({ currentIntervention: null });
      return;
    }

    try {
      // Mark as consumed in Firebase
      await firestore()
        .collection('user_interventions')
        .doc(userId.toString())
        .collection('interventions')
        .doc(currentIntervention.intervention_id)
        .update({
          is_consumed: true,
          consumed_at: Date.now(),
        });

      // Clear current intervention and process next
      updateQueueState({ currentIntervention: null });

      // Process next intervention after a short delay
      // setTimeout(() => {
      //   processNextIntervention();
      // }, 500);
    } catch (error) {
      console.error('Error consuming intervention:', error);
    }
  }, [getQueueState, updateQueueState, userId]);

  // Remove intervention from queue
  const removeIntervention = useCallback(
    (interventionId: string) => {
      const removed = queueRef.current.remove(interventionId);
      if (removed) {
        updateQueueState({
          queue: queueRef.current.getAll(),
        });
      }
      return removed;
    },
    [updateQueueState]
  );

  const peekIntervention = useCallback(() => {
    return queueRef.current.peek();
  }, []);

  const dequeueIntervention = useCallback(() => {
    return queueRef.current.dequeue();
  }, []);

  // Clear entire queue
  const clearQueue = useCallback(() => {
    queueRef.current.clear();
    updateQueueState({
      queue: [],
      currentIntervention: null,
      isProcessing: false,
    });
    isProcessingRef.current = false;
  }, [updateQueueState]);

  // Get queue size
  const getQueueSize = useCallback(() => {
    return queueRef.current.size();
  }, []);

  return {
    addIntervention,
    consumeCurrentIntervention,
    removeIntervention,
    clearQueue,
    processNextIntervention,
    getQueueSize,
    getQueueState,
    peekIntervention,
    dequeueIntervention,
    consumeIntervention,
    // Direct access to queue state via React Query
    queueState: getQueueState(),
  };
};

// Hook for listening to Firebase interventions and managing queue
export const useInterventionFirebaseListener = () => {
  const { addIntervention } = useInterventionQueue();
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  useEffect(() => {
    if (!userId || userId === 0) return;

    const query = firestore()
      .collection('user_interventions')
      .doc(userId.toString())
      .collection('interventions')
      .where('is_consumed', '==', false)
      .where('is_deleted', '==', false);

    const unsubscribe = query.onSnapshot((querySnapshot) => {
      if (querySnapshot) {
        for (const docChange of querySnapshot.docChanges()) {
          if (docChange.type === 'added' || docChange.type === 'modified') {
            const interventionData = docChange.doc.data() as Intervention;
            addIntervention(interventionData);
          }
        }
      }
    });

    return unsubscribe;
  }, [userId, addIntervention]);
};

// Hook for getting current intervention to display
export const useCurrentIntervention = () => {
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: InterventionQueueKeys.CURRENT,
    queryFn: () => {
      const queueState = queryClient.getQueryData(
        InterventionQueueKeys.QUEUE
      ) as QueueState;
      if (!queueState)
        return {
          currentIntervention: null,
          isProcessing: false,
          queue: [],
        };
      return {
        currentIntervention: queueState.currentIntervention,
        isProcessing: queueState.isProcessing,
        queue: queueState.queue,
      };
    },
  });

  return {
    currentIntervention: data?.currentIntervention || null,
    isProcessing: data?.isProcessing || false,
    queueSize: data?.queue?.length || 0,
  };
};

export type LocalIntervention = {
  type: string;
  is_local: true;
  intervention_meta?: object;
  intervention_id?: string;
  expire_at?: number;
  priority?: number;
  created_at?: number;
};
