import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './App';
import registerServiceWorker from './registerServiceWorker';

function blockPinchZoom() {
  if (typeof document === 'undefined') {
    return;
  }

  const preventGesture = event => {
    event.preventDefault();
  };

  document.addEventListener('gesturestart', preventGesture, { passive: false });
  document.addEventListener('gesturechange', preventGesture, { passive: false });
  document.addEventListener('touchmove', event => {
    if ((event.touches && event.touches.length > 1) || (event.scale && event.scale !== 1)) {
      event.preventDefault();
    }
  }, { passive: false });
}

blockPinchZoom();

ReactDOM.render(<App />, document.getElementById('root'));
registerServiceWorker();
