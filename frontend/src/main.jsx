import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { installStaleChunkReload } from './core/utils/staleChunkReload';

installStaleChunkReload();

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
