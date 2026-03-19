import { useState, useEffect } from 'react';
import type { AIAgentType } from '../types/workflow.types';

const FAVORITES_STORAGE_KEY = 'custom-dubbing-favorite-nodes';

export function useFavoriteNodes() {
  const [favoriteNodes, setFavoriteNodes] = useState<AIAgentType[]>([]);

  // Load favorites from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setFavoriteNodes(parsed);
      }
    } catch (error) {
      console.warn('Failed to load favorite nodes from storage:', error);
    }
  }, []);

  // Save favorites to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteNodes));
    } catch (error) {
      console.warn('Failed to save favorite nodes to storage:', error);
    }
  }, [favoriteNodes]);

  const addToFavorites = (nodeType: AIAgentType) => {
    setFavoriteNodes(prev => {
      if (prev.includes(nodeType)) {
        return prev; // Already in favorites
      }
      return [...prev, nodeType];
    });
  };

  const removeFromFavorites = (nodeType: AIAgentType) => {
    setFavoriteNodes(prev => prev.filter(type => type !== nodeType));
  };

  const toggleFavorite = (nodeType: AIAgentType) => {
    if (favoriteNodes.includes(nodeType)) {
      removeFromFavorites(nodeType);
    } else {
      addToFavorites(nodeType);
    }
  };

  const isFavorite = (nodeType: AIAgentType): boolean => {
    return favoriteNodes.includes(nodeType);
  };

  const clearAllFavorites = () => {
    setFavoriteNodes([]);
  };

  return {
    favoriteNodes,
    addToFavorites,
    removeFromFavorites,
    toggleFavorite,
    isFavorite,
    clearAllFavorites,
  };
}