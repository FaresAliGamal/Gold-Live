import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Register the service worker for caching and offline capabilities
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Construct an absolute URL for the service worker to prevent cross-origin errors
    // in specific hosting environments where the script's origin might be misinterpreted.
    const swUrl = `${window.location.origin}/sw.js`;
    navigator.serviceWorker.register(swUrl)
      .then(registration => {
        console.log('Service Worker registered successfully with absolute URL:', registration.scope);
      })
      .catch(registrationError => {
        console.error('Service Worker registration failed:', registrationError);
      });
  });
}


const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);