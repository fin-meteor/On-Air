import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserTemplate, WorkflowTemplate, TemplateLibraryItem, TemplateFilters } from '../types/template.types';
import { builtInTemplates } from '../data/templates';
import { templateToLibraryItem } from '../utils/templateUtils';

interface TemplateStore {
  // User templates
  userTemplates: UserTemplate[];

  // Template management
  saveTemplate: (template: WorkflowTemplate) => void;
  updateTemplate: (id: string, template: WorkflowTemplate) => void;
  deleteTemplate: (id: string) => void;
  getTemplate: (id: string) => UserTemplate | undefined;

  // Favorites
  toggleFavorite: (id: string) => void;
  getFavorites: () => UserTemplate[];

  // Usage tracking
  incrementUsage: (id: string) => void;

  // Library access
  getAllTemplates: () => TemplateLibraryItem[];
  getBuiltInTemplates: () => TemplateLibraryItem[];
  getUserTemplates: () => TemplateLibraryItem[];
  filterTemplates: (filters: TemplateFilters) => TemplateLibraryItem[];

  // Utility
  clearAllUserTemplates: () => void;
}

export const useTemplateStore = create<TemplateStore>()(
  persist(
    (set, get) => ({
      userTemplates: [],

      saveTemplate: (template: WorkflowTemplate) => {
        const userTemplate: UserTemplate = {
          ...template,
          metadata: {
            ...template.metadata,
            createdAt: Date.now(),
            updatedAt: Date.now()
          },
          isFavorite: false,
          usageCount: 0,
          lastUsed: undefined
        };

        set((state) => ({
          userTemplates: [...state.userTemplates, userTemplate]
        }));
      },

      updateTemplate: (id: string, template: WorkflowTemplate) => {
        set((state) => ({
          userTemplates: state.userTemplates.map((t) =>
            t.metadata.id === id
              ? {
                  ...t,
                  ...template,
                  metadata: {
                    ...template.metadata,
                    createdAt: t.metadata.createdAt, // Preserve original creation time
                    updatedAt: Date.now()
                  }
                }
              : t
          )
        }));
      },

      deleteTemplate: (id: string) => {
        set((state) => ({
          userTemplates: state.userTemplates.filter((t) => t.metadata.id !== id)
        }));
      },

      getTemplate: (id: string) => {
        return get().userTemplates.find((t) => t.metadata.id === id);
      },

      toggleFavorite: (id: string) => {
        set((state) => ({
          userTemplates: state.userTemplates.map((t) =>
            t.metadata.id === id
              ? { ...t, isFavorite: !t.isFavorite }
              : t
          )
        }));
      },

      getFavorites: () => {
        return get().userTemplates.filter((t) => t.isFavorite);
      },

      incrementUsage: (id: string) => {
        set((state) => ({
          userTemplates: state.userTemplates.map((t) =>
            t.metadata.id === id
              ? {
                  ...t,
                  usageCount: (t.usageCount || 0) + 1,
                  lastUsed: Date.now()
                }
              : t
          )
        }));
      },

      getAllTemplates: () => {
        const builtIn = get().getBuiltInTemplates();
        const user = get().getUserTemplates();
        return [...builtIn, ...user];
      },

      getBuiltInTemplates: () => {
        return builtInTemplates.map((t) => templateToLibraryItem(t, false));
      },

      getUserTemplates: () => {
        return get().userTemplates.map((t) => templateToLibraryItem(t, true));
      },

      filterTemplates: (filters: TemplateFilters) => {
        let templates = get().getAllTemplates();

        // Filter by category
        if (filters.category) {
          templates = templates.filter((t) => t.category === filters.category);
        }

        // Filter by difficulty
        if (filters.difficulty) {
          templates = templates.filter((t) => t.difficulty === filters.difficulty);
        }

        // Filter by tags
        if (filters.tags && filters.tags.length > 0) {
          templates = templates.filter((t) =>
            filters.tags!.some((tag) => t.tags.includes(tag))
          );
        }

        // Filter by search query
        if (filters.searchQuery && filters.searchQuery.trim() !== '') {
          const query = filters.searchQuery.toLowerCase();
          templates = templates.filter(
            (t) =>
              t.title.toLowerCase().includes(query) ||
              t.description.toLowerCase().includes(query) ||
              t.tags.some((tag) => tag.toLowerCase().includes(query))
          );
        }

        // Filter favorites only
        if (filters.onlyFavorites) {
          templates = templates.filter((t) => t.isFavorite);
        }

        // Filter user templates only
        if (filters.onlyUserTemplates) {
          templates = templates.filter((t) => t.isUserTemplate);
        }

        return templates;
      },

      clearAllUserTemplates: () => {
        set({ userTemplates: [] });
      }
    }),
    {
      name: 'custom-dubbing-templates', // localStorage key
      version: 1
    }
  )
);

/**
 * Hook for template operations
 */
export function useTemplate(templateId?: string) {
  const store = useTemplateStore();

  const template = templateId ? store.getTemplate(templateId) : undefined;

  const load = (id: string) => {
    const tmpl = store.getTemplate(id);
    if (tmpl) {
      store.incrementUsage(id);
    }
    return tmpl;
  };

  return {
    template,
    load,
    save: store.saveTemplate,
    update: store.updateTemplate,
    delete: store.deleteTemplate,
    toggleFavorite: store.toggleFavorite
  };
}

/**
 * Hook for template library
 */
export function useTemplateLibrary() {
  const {
    getAllTemplates,
    getBuiltInTemplates,
    getUserTemplates,
    filterTemplates
  } = useTemplateStore();

  return {
    allTemplates: getAllTemplates(),
    builtInTemplates: getBuiltInTemplates(),
    userTemplates: getUserTemplates(),
    filter: filterTemplates
  };
}
