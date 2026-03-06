import React from 'react';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';
import toast from 'react-hot-toast';

export const Toast = {
  success: (message) => {
    toast.custom((t) => (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-gap-3">
        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
        <span className="text-green-800">{message}</span>
      </div>
    ));
  },

  error: (message) => {
    toast.custom((t) => (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-gap-3">
        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
        <span className="text-red-800">{message}</span>
      </div>
    ));
  },

  info: (message) => {
    toast.custom((t) => (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-gap-3">
        <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <span className="text-blue-800">{message}</span>
      </div>
    ));
  },
};

export const Alert = ({ type = 'info', title, message, onClose }) => {
  const bgColor = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    info: 'bg-blue-50 border-blue-200',
    warning: 'bg-yellow-50 border-yellow-200',
  }[type];

  const textColor = {
    success: 'text-green-800',
    error: 'text-red-800',
    info: 'text-blue-800',
    warning: 'text-yellow-800',
  }[type];

  const Icon = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
    warning: AlertCircle,
  }[type];

  return (
    <div className={`border rounded-lg p-4 ${bgColor}`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${textColor}`} />
        <div className="flex-1">
          {title && <h3 className={`font-semibold ${textColor}`}>{title}</h3>}
          {message && <p className={textColor}>{message}</p>}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className={`flex-shrink-0 ${textColor} hover:opacity-70`}
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};
