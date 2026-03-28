import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes } from 'react-router-dom';
import '@assets/styles/tailwind.css'
import App from './App';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import { ErrorBoundary } from './components/errorboundary';
import 'primereact/resources/primereact.min.css';
import 'react-datepicker/dist/react-datepicker.css';
// import 'primeicons/primeicons.css';
import 'primereact/resources/themes/saga-blue/theme.css';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
       <ErrorBoundary>   
        <App />
         <ToastContainer
      position="top-right"
      autoClose={5000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme="colored"
    />
        </ErrorBoundary>
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
