import { create } from 'zustand';

const useDocumentStore = create((set) => ({
  documents: [],
  selectedDocument: null,
  isLoading: false,
  error: null,

  setDocuments: (documents) => set({ documents }),

  setSelectedDocument: (document) => set({ selectedDocument: document }),

  addDocument: (document) =>
    set((state) => ({
      documents: [document, ...state.documents],
    })),

  updateDocument: (id, updates) =>
    set((state) => ({
      documents: state.documents.map((doc) =>
        doc._id === id ? { ...doc, ...updates } : doc
      ),
    })),

  removeDocument: (id) =>
    set((state) => ({
      documents: state.documents.filter((doc) => doc._id !== id),
    })),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  clearError: () => set({ error: null }),
}));

export default useDocumentStore;
