
import React, { useState, useEffect, useRef, useCallback } from 'react';

// --- SVG Icon Components ---

const ShieldIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm.53 5.47a.75.75 0 00-1.06 0l-3 3a.75.75 0 101.06 1.06l1.72-1.72v5.69a.75.75 0 001.5 0v-5.69l1.72 1.72a.75.75 0 101.06-1.06l-3-3z" clipRule="evenodd" />
  </svg>
);

const VideoCameraIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9A2.25 2.25 0 0013.5 5.25h-9A2.25 2.25 0 002.25 7.5v9A2.25 2.25 0 004.5 18.75z" />
    </svg>
);

// --- Main App Component ---

enum AppState {
  Deactivated,
  Activated,
  Recording,
  Error
}

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.Deactivated);
  const [error, setError] = useState<string | null>(null);

  const cameraVideoRef = useRef<HTMLVideoElement>(null);
  const streamsRef = useRef<MediaStream[]>([]);

  const startRecording = useCallback(async () => {
    // Prevent multiple recording starts
    if (appState !== AppState.Activated) return;

    try {
      const cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });

      streamsRef.current = [cameraStream];

      if (cameraVideoRef.current) {
        cameraVideoRef.current.srcObject = cameraStream;
      }
      
      setAppState(AppState.Recording);
      setError(null);

    } catch (err) {
      console.error("Error starting recording:", err);
      let errorMessage = "An unknown error occurred.";
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          errorMessage = "Permission denied. Please allow camera access to use this feature.";
        } else if (err.name === 'NotFoundError') {
            errorMessage = "No camera found. Please ensure a camera is connected and enabled.";
        } else {
          errorMessage = `Could not start recording: ${err.message}`;
        }
      }
      setError(errorMessage);
      setAppState(AppState.Error);
    }
  }, [appState]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && appState === AppState.Activated) {
        startRecording();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [appState, startRecording]);

  // Cleanup streams on component unmount
  useEffect(() => {
    return () => {
      streamsRef.current.forEach(stream => stream.getTracks().forEach(track => track.stop()));
    };
  }, []);

  const handleActivate = () => {
    setAppState(AppState.Activated);
  };
  
  const handleReset = () => {
    setAppState(AppState.Deactivated);
    setError(null);
  }

  const renderContent = () => {
    switch (appState) {
      case AppState.Deactivated:
        return (
          <div className="text-center p-8 flex flex-col items-center justify-center h-full">
            <ShieldIcon className="w-24 h-24 text-blue-500 mb-6" />
            <h1 className="text-4xl font-bold text-white mb-2">Anti-Theft Protection</h1>
            <p className="text-lg text-gray-400 mb-8 max-w-md">
              Activate protection to record the front camera automatically the next time this application is opened.
            </p>
            <button
              onClick={handleActivate}
              className="px-8 py-4 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-800 transition-transform transform hover:scale-105"
            >
              Activate Protection
            </button>
          </div>
        );
      case AppState.Activated:
        return (
          <div className="text-center p-8 flex flex-col items-center justify-center h-full">
            <ShieldIcon className="w-24 h-24 text-green-500 animate-pulse mb-6" />
            <h1 className="text-4xl font-bold text-green-400 mb-2">PROTECTION IS ACTIVE</h1>
            <p className="text-lg text-gray-300 max-w-lg">
              This device is now monitored. Lock the screen. Any attempt to unlock and return to this app will trigger a silent, unstoppable recording of the camera.
            </p>
          </div>
        );
      case AppState.Recording:
        return (
          <div className="w-full h-full flex flex-col">
            <div className="w-full bg-red-600 p-3 text-center text-white font-bold text-xl animate-pulse">
              🔴 RECORDING IN PROGRESS
            </div>
            <div className="flex-grow relative bg-black">
              <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-600">
                  <VideoCameraIcon className="w-16 h-16 mb-2"/>
                  <p className="text-lg font-medium">Camera Recording</p>
              </div>
              <video ref={cameraVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4 bg-black bg-opacity-70 p-3 rounded-lg text-yellow-300 max-w-sm">
                <p className="font-semibold">Recording cannot be stopped.</p>
                <p className="text-sm">To end the recording, close this browser tab or power off the device.</p>
              </div>
            </div>
          </div>
        );
      case AppState.Error:
        return (
            <div className="text-center p-8 flex flex-col items-center justify-center h-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-red-500 mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h1 className="text-3xl font-bold text-red-400 mb-2">Activation Failed</h1>
                <p className="text-lg text-gray-300 mb-8 max-w-md">
                    {error}
                </p>
                <button
                onClick={handleReset}
                className="px-8 py-4 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-gray-800"
                >
                Try Again
                </button>
            </div>
        );
    }
  };

  return (
    <main className="w-screen h-screen bg-gray-900 text-white flex items-center justify-center font-sans">
      {renderContent()}
    </main>
  );
}
