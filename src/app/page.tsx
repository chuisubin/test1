
'use client'

import { useState } from "react";
import Popup from "./Popup";
export default function Home() {
  const [centerOpen, setCenterOpen] = useState(false);
  const [bottomOpen, setBottomOpen] = useState(false);
  const [initialTab, setInitialTab] = useState(0);

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black">
      <div className="flex flex-col gap-6 items-center">
        <button
          className="px-8 py-3 rounded bg-blue-600 text-white font-semibold shadow hover:bg-blue-700 transition"
          onClick={() => { setInitialTab(0); setCenterOpen(true); }}
        >
          開啟置中 POPUP (A)
        </button>
        <button
          className="px-8 py-3 rounded bg-green-600 text-white font-semibold shadow hover:bg-green-700 transition"
          onClick={() => { setInitialTab(0); setBottomOpen(true); }}
        >
          開啟底部 POPUP (A)
        </button>
        <div className="flex gap-2 mt-2">
          <button
            className="px-4 py-2 rounded bg-blue-200 text-blue-800 font-semibold hover:bg-blue-300 transition"
            onClick={() => { setInitialTab(1); setCenterOpen(true); }}
          >
            直接開啟 B
          </button>
          <button
            className="px-4 py-2 rounded bg-blue-200 text-blue-800 font-semibold hover:bg-blue-300 transition"
            onClick={() => { setInitialTab(2); setCenterOpen(true); }}
          >
            直接開啟 C
          </button>
          <button
            className="px-4 py-2 rounded bg-blue-200 text-blue-800 font-semibold hover:bg-blue-300 transition"
            onClick={() => { setInitialTab(3); setCenterOpen(true); }}
          >
            直接開啟 D
          </button>
        </div>
      </div>


      {/* Centered Popup with animation */}
      {centerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="animate-popup-center bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-8 min-w-[300px] flex flex-col items-center">
            <Popup
              title="置中 POPUP"
              color="blue"
              onClose={() => setCenterOpen(false)}
              onSwitchToBottom={() => {
                setCenterOpen(false);
                setBottomOpen(true);
              }}
              initialTab={initialTab}
            />
          </div>
        </div>
      )}

      {/* Bottom Popup */}
      {bottomOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
          <div className="bg-white dark:bg-zinc-900 rounded-t-2xl shadow-lg p-8 min-w-[300px] w-full max-w-md flex flex-col items-center animate-slideup">
            <Popup title="底部 POPUP" color="green" onClose={() => setBottomOpen(false)} />
          </div>
        </div>
      )}
      <style jsx global>{`
        @keyframes slideup {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slideup {
          animation: slideup 0.3s cubic-bezier(0.4,0,0.2,1);
        }
        @keyframes popup-center {
          from {
            opacity: 0;
            transform: scale(0.85);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-popup-center {
          animation: popup-center 0.3s cubic-bezier(0.4,0,0.2,1);
        }
      `}</style>
    </div>
  );
}
