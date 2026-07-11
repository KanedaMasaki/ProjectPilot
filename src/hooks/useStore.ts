import { useState, useEffect } from 'react';
import { store } from '../store/store';
import type { AppState } from '../types';

export function useStore(): AppState {
  const [state, setState] = useState<AppState>(store.getState());
  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setState(store.getState());
    });
    return unsubscribe;
  }, []);
  return state;
}

export function useStoreSelector<T>(selector: (state: AppState) => T): T {
  const state = useStore();
  return selector(state);
}

export function useCurrentUser() {
  return useStoreSelector(s => s.currentUser);
}

export function useProjects() {
  return useStoreSelector(s => s.projects);
}

export function useTasks(projectId?: string) {
  const tasks = useStoreSelector(s => s.tasks);
  if (projectId) return tasks.filter(t => t.projectId === projectId);
  return tasks;
}

export function useNotifications() {
  return useStoreSelector(s => s.notifications);
}
