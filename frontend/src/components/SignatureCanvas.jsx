import React, { useRef, useEffect } from 'react';
import { RotateCcw, Download, Save } from 'lucide-react';

/**
 * Signature Canvas Component for drawing signatures
 */
export const SignatureCanvas = React.forwardRef(
  ({ onSave, onClear }, ref) => {
    const canvasRef = useRef(null);
    const isDrawingRef = useRef(false);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }, []);

    const startDrawing = (e) => {
      isDrawingRef.current = true;
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const ctx = canvas.getContext('2d');
      ctx.beginPath();
      ctx.moveTo(
        e.clientX - rect.left,
        e.clientY - rect.top
      );
    };

    const draw = (e) => {
      if (!isDrawingRef.current) return;

      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const ctx = canvas.getContext('2d');

      ctx.lineTo(
        e.clientX - rect.left,
        e.clientY - rect.top
      );
      ctx.stroke();
    };

    const stopDrawing = () => {
      isDrawingRef.current = false;
    };

    const handleClear = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      onClear?.();
    };

    const handleSave = () => {
      const canvas = canvasRef.current;
      const imageData = canvas.toDataURL('image/png');
      onSave?.(imageData);
    };

    React.useImperativeHandle(ref, () => ({
      getSignature: () => canvasRef.current?.toDataURL('image/png'),
      clear: handleClear,
    }));

    return (
      <div className="border-2 border-dashed border-gray-300 rounded-lg bg-white">
        <canvas
          ref={canvasRef}
          className="w-full border-b border-gray-300 cursor-crosshair"
          style={{ height: '200px' }}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
        />
        <div className="flex gap-2 p-4">
          <button
            onClick={handleClear}
            className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg"
          >
            <RotateCcw className="w-4 h-4" />
            Clear
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg ml-auto"
          >
            <Save className="w-4 h-4" />
            Save Signature
          </button>
        </div>
      </div>
    );
  }
);

SignatureCanvas.displayName = 'SignatureCanvas';
