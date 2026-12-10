import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { InboxItemType } from '@/types';
import type { AssistantMessage } from '@/features/assistant/types';
import { ASSISTANT_GREETING } from '@/features/assistant/types';

export type CompanionTab = 'inbox' | 'assistant' | 'task';

function createGreeting(): AssistantMessage {
  return {
    id: 'assistant-greeting',
    role: 'assistant',
    content: ASSISTANT_GREETING,
    createdAt: new Date().toISOString(),
  };
}

type UiState = {
  isSidebarCollapsed: boolean;
  toggleSidebar(): void;

  isOffline: boolean;
  setOffline(offline: boolean): void;

  isQuickCaptureOpen: boolean;
  quickCaptureType: InboxItemType;
  openQuickCapture(type?: InboxItemType): void;
  closeQuickCapture(): void;

  isCommandPaletteOpen: boolean;
  openCommandPalette(): void;
  closeCommandPalette(): void;

  companionPane: CompanionTab | null;
  openCompanionPane(tab: CompanionTab): void;
  toggleInboxPane(): void;
  closeCompanionPane(): void;

  isAssistantOpen: boolean;
  toggleAssistant(): void;
  closeAssistant(): void;

  assistantMessages: AssistantMessage[];
  appendAssistantMessage(message: AssistantMessage): void;
  clearAssistantMessages(): void;

  selectedTaskId: string | null;
  openTaskPanel(id: string): void;
  closeTaskPanel(): void;

  isNoteFocusMode: boolean;
  setNoteFocusMode(open: boolean): void;
  toggleNoteFocusMode(): void;
};

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      isSidebarCollapsed: false,
      toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),

      isOffline: false,
      setOffline: (offline) => set({ isOffline: offline }),

      isQuickCaptureOpen: false,
      quickCaptureType: 'note',
      openQuickCapture: (type = 'note') => set({ isQuickCaptureOpen: true, quickCaptureType: type }),
      closeQuickCapture: () => set({ isQuickCaptureOpen: false }),

      isCommandPaletteOpen: false,
      openCommandPalette: () => set({ isCommandPaletteOpen: true }),
      closeCommandPalette: () => set({ isCommandPaletteOpen: false }),

      companionPane: null,
      openCompanionPane: (tab) =>
        set((state) => ({
          companionPane: tab,
          isAssistantOpen: tab === 'assistant',
          selectedTaskId: tab === 'task' ? state.selectedTaskId : state.selectedTaskId,
        })),
      toggleInboxPane: () =>
        set((state) => {
          const closing = state.companionPane === 'inbox';
          return {
            companionPane: closing ? null : 'inbox',
            isAssistantOpen: false,
          };
        }),
      closeCompanionPane: () =>
        set({
          companionPane: null,
          isAssistantOpen: false,
          selectedTaskId: null,
        }),

      isAssistantOpen: false,
      toggleAssistant: () =>
        set((state) => {
          const nextOpen = !state.isAssistantOpen && state.companionPane !== 'assistant';
          return {
            isAssistantOpen: nextOpen,
            companionPane: nextOpen ? 'assistant' : null,
          };
        }),
      closeAssistant: () =>
        set((state) => ({
          isAssistantOpen: false,
          companionPane: state.companionPane === 'assistant' ? null : state.companionPane,
        })),

      assistantMessages: [createGreeting()],
      appendAssistantMessage: (message) =>
        set((state) => ({ assistantMessages: [...state.assistantMessages, message] })),
      clearAssistantMessages: () => set({ assistantMessages: [createGreeting()] }),

      selectedTaskId: null,
      openTaskPanel: (id) =>
        set({
          selectedTaskId: id,
          companionPane: 'task',
          isAssistantOpen: false,
        }),
      closeTaskPanel: () =>
        set((state) => ({
          selectedTaskId: null,
          companionPane: state.companionPane === 'task' ? null : state.companionPane,
        })),

      isNoteFocusMode: false,
      setNoteFocusMode: (open) => set({ isNoteFocusMode: open }),
      toggleNoteFocusMode: () =>
        set((state) => ({ isNoteFocusMode: !state.isNoteFocusMode })),
    }),
    {
      name: 'second-brain:ui',
      partialize: (state) => ({ isSidebarCollapsed: state.isSidebarCollapsed }),
    },
  ),
);
