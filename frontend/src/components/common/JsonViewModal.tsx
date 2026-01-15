interface JsonViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
  title?: string;
}

export default function JsonViewModal({ isOpen, onClose, data, title = 'Question JSON' }: JsonViewModalProps) {
  if (!isOpen) return null;

  const jsonContent = JSON.stringify(data, null, 4);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(jsonContent);
    alert('Copied to clipboard!');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex min-h-screen items-center justify-center p-4 text-center">
        {/* Overlay - Transparent/Light dim */}
        <div 
            className="fixed inset-0 bg-black/20 transition-opacity backdrop-blur-sm" 
            aria-hidden="true" 
            onClick={onClose}
        ></div>
        
        {/* Modal Dialog */}
        <div className="relative transform overflow-hidden rounded-xl bg-white text-left shadow-2xl ring-1 ring-black/5 transition-all sm:w-full sm:max-w-xl">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold leading-6 text-gray-900" id="modal-title">{title}</h3>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                    <span className="sr-only">Close</span>
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            
            <div className="mt-2">
              <pre className="bg-slate-50 p-4 rounded-lg overflow-auto max-h-[50vh] text-xs text-slate-700 whitespace-pre-wrap font-mono border border-slate-200 shadow-inner">
                {jsonContent}
              </pre>
            </div>

            <div className="mt-6 flex gap-3 justify-end">
                <button
                type="button"
                className="inline-flex justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                onClick={onClose}
                >
                Close
                </button>
                <button
                type="button"
                className="inline-flex justify-center rounded-lg border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                onClick={copyToClipboard}
                >
                Copy JSON
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}