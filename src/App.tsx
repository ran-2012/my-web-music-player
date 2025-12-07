import React from 'react';
import { Background } from './components/Background/Background';
import { VinylRecord } from './components/VinylRecord/VinylRecord';
import { Controls } from './components/Controls/Controls';
import { Visualizer } from './components/Visualizer/Visualizer';
import { Lyrics } from './components/Lyrics/Lyrics';
import { LayoutEditor } from './components/LayoutEditor/LayoutEditor';
import { useAudioEngine } from './hooks/useAudioEngine';

function App() {
  useAudioEngine();

  return (
    <div className="relative w-full h-screen overflow-hidden select-none">
      <Background />
      
      <div className="relative w-full h-full">
        {/* Center point for relative positioning */}
        <div className="absolute top-1/2 left-1/2 w-0 h-0">
          <VinylRecord />
          <Controls />
          <Visualizer />
          <Lyrics />
        </div>
      </div>

      <LayoutEditor />
    </div>
  );
}

export default App;
