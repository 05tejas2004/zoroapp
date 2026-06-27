import React from 'react';

interface ReportConfirmationModalProps {
  currentName: string;
  newName: string;
  onConfirm: (useNewName: boolean) => void;
  onCancel: () => void;
}

const ReportConfirmationModal: React.FC<ReportConfirmationModalProps> = ({ currentName, newName, onConfirm, onCancel }) => {
  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      aria-modal="true"
      role="dialog"
    >
      <div
        className="bg-[#F7F3EC] w-full max-w-lg rounded-[20px] shadow-2xl p-6 md:p-8"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold text-[#1A3D28]">Name Mismatch Detected</h2>
        <p className="mt-4 text-[#2D5A3D]">
          The name on the uploaded report (<strong className="text-[#C9963A]">{newName}</strong>) does not match the name in your profile (<strong className="text-[#2D5A3D]">{currentName}</strong>).
        </p>
        <p className="mt-2 text-[#2D5A3D]">
          Please verify if this report belongs to you or if a different person's report was mistakenly included.
        </p>

        <div className="mt-6 space-y-4">
            <button
                onClick={() => onConfirm(true)}
                className="w-full text-left p-4 bg-[#E8F2EB] hover:bg-[#E8F2EB] border-2 border-[#C8E0CE] rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2D5A3D]"
            >
                <p className="font-semibold text-[#1A3D28]">This is my report. Update my profile name to "{newName}".</p>
                <p className="text-sm text-[#2D5A3D]">Select this if you've entered your name incorrectly or want to use the name from the report.</p>
            </button>
            <button
                onClick={() => onConfirm(false)}
                className="w-full text-left p-4 bg-[#FDF3DC] hover:bg-[#FDF3DC] border-2 border-[#C9963A] rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#C9963A]"
            >
                <p className="font-semibold text-[#C9963A]">The report is mine. Keep my current name "{currentName}".</p>
                 <p className="text-sm text-[#C9963A]">Select this if the name on the report is a typo or an alternative spelling.</p>
            </button>
        </div>

        <div className="mt-6 pt-4 border-t border-[#EDE7D9] flex justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-[#EDE7D9] text-[#2D5A3D] font-semibold rounded-lg hover:bg-[#D5CCB8]"
          >
            This is not my report. Cancel upload.
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportConfirmationModal;
