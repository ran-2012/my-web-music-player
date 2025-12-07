import React from 'react';
import { useStore } from '../../store/useStore';
import { Layout, Save } from 'lucide-react';

export const LayoutEditor: React.FC = () => {
  const { isLayoutMode, toggleLayoutMode } = useStore();

  return (
    <div className="fixed top-4 right-4 z-50 flex gap-2">
      <button
        onClick={toggleLayoutMode}
        className={`p-3 rounded-full shadow-lg transition-all ${
          isLayoutMode 
            ? 'bg-blue-600 text-white hover:bg-blue-700' 
            : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20'
        }`}
        title="Toggle Layout Mode"
      >
        <Layout className="w-5 h-5" />
      </button>
      
      {isLayoutMode && (
        <button
          onClick={() => {
            // Zustand persist middleware handles saving automatically, 
            // but we can add a visual feedback here if needed.
            toggleLayoutMode();
          }}
          className="p-3 bg-green-600 text-white rounded-full shadow-lg hover:bg-green-700 transition-all"
          title="Save Layout"
        >
          <Save className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};
