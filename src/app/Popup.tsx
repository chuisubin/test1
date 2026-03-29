
'use client'

import { useState, useRef, useLayoutEffect, useEffect } from "react";

interface PopupProps {
  title: string;
  color: "blue" | "green";
  onClose: () => void;
  onSwitchToBottom?: () => void;
  initialTab?: number;
}

export default function Popup({ title, color, onClose, onSwitchToBottom, initialTab = 0 }: PopupProps) {
  const tabs = [
    { label: "A", width: 60, content: <div style={{height: '20vh'}}>A 內容區塊（20vh）</div> },
    { label: "B", width: 90, content: <div style={{height: '30vh'}}>B 內容區塊（30vh）</div> },
    { label: "C", width: 120, content: <div style={{height: '40vh'}}>C 內容區塊（40vh）</div> },
    { label: "D", width: 80, content: <div style={{height: '50vh'}}>D 內容區塊（50vh）</div> },
    { label: "E", width: 100, content: <div style={{height: '35vh'}}>E 內容區塊（35vh）</div> },
    { label: "F", width: 70, content: <div style={{height: '45vh'}}>F 內容區塊（45vh）</div> },
  ];
  const [activeTab, setActiveTab] = useState(initialTab);
  const [height, setHeight] = useState('auto');
  const contentRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabBarRef = useRef<HTMLDivElement>(null);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const [animated, setAnimated] = useState(false);

  // Sync activeTab with initialTab prop when popup is opened
  useLayoutEffect(() => {
    setActiveTab(initialTab);
    setAnimated(false); // disable transition until position is set
  }, [initialTab]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      setHeight(el.offsetHeight + 'px');
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Set position before paint (no transition)
  useLayoutEffect(() => {
    const el = tabRefs.current[activeTab];
    if (el) {
      setIndicatorStyle({
        left: el.offsetLeft,
        width: el.offsetWidth,
      });
      // Scroll tab bar based on position
      const bar = tabBarRef.current;
      if (bar) {
        const behavior: ScrollBehavior = animated ? 'smooth' : 'instant';
        if (activeTab === 0) {
          bar.scrollTo({ left: 0, behavior });
        } else if (activeTab === tabs.length - 1) {
          bar.scrollTo({ left: bar.scrollWidth, behavior });
        } else {
          const center = el.offsetLeft - bar.offsetWidth / 2 + el.offsetWidth / 2;
          bar.scrollTo({ left: center, behavior });
        }
      }
    }
  }, [activeTab]);

  // Enable transition only after position is already painted
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setAnimated(true);
    });
    return () => cancelAnimationFrame(raf);
  }, [activeTab]);

  return (
    <div
      className="flex flex-col items-center w-full popup-height-animate"
      style={{ minWidth: 300, height }}
    >
      {/* Tab Scroll Buttons */}
      <div className="flex gap-2 mb-1 self-start">
        <button
          type="button"
          className="w-7 h-7 flex items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition text-sm font-bold"
          onClick={() => tabBarRef.current?.scrollBy({ left: -80, behavior: 'smooth' })}
          aria-label="Scroll tabs left"
        >‹</button>
        <button
          type="button"
          className="w-7 h-7 flex items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition text-sm font-bold"
          onClick={() => tabBarRef.current?.scrollBy({ left: 80, behavior: 'smooth' })}
          aria-label="Scroll tabs right"
        >›</button>
      </div>
      {/* Tab Bar */}
      <div className="mb-4 border-b border-zinc-200 dark:border-zinc-700" style={{ maxWidth: 400, width: '100%' }}>
        <div ref={tabBarRef} className="relative flex overflow-x-auto tab-bar-scroll" style={{height: 44}}>
          {/* Sliding indicator as tab background */}
          <span
            className={
              "absolute top-1 rounded-[1.5rem] z-0" +
              (animated ? " transition-all duration-700 ease-[cubic-bezier(0.33,1,0.68,1)]" : "")
            }
            style={{
              left: indicatorStyle.left,
              width: indicatorStyle.width,
              height: 40,
              background: color === "blue" ? "#2563eb22" : "#16a34a22",
              boxShadow: color === "blue"
                ? "0 2px 8px 0 #2563eb22"
                : "0 2px 8px 0 #16a34a22",
              borderRadius: '1.5rem',
            }}
          />
          {tabs.map((tab, idx) => (
            <button
              key={tab.label}
              ref={el => { tabRefs.current[idx] = el; }}
              className={
                "py-2 my-1 mx-1 flex-shrink-0 relative z-10 text-center font-semibold transition border-b-2 bg-transparent rounded-[1.5rem] " +
                (activeTab === idx
                  ? (color === "blue"
                      ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                      : "border-green-600 text-green-600 dark:border-green-400 dark:text-green-400")
                  : "border-transparent text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200")
              }
              onClick={() => setActiveTab(idx)}
              style={{ outline: "none", height: 40, width: tab.width }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      <div ref={contentRef} className="w-full flex-1 flex flex-col items-center justify-center">
       
          {/* Action Buttons always visible at bottom */}
      <div className="flex gap-4 mt-4 w-full justify-center z-10">
        <button
          className={[
            "px-6 py-2 rounded text-white font-semibold transition",
            color === "blue"
              ? "bg-green-600 hover:bg-green-700"
              : "bg-blue-600 hover:bg-blue-700"
          ].join(" ")}
          onClick={onSwitchToBottom}
          type="button"
        >
          切換成底部 POPUP
        </button>
        <button
          className={[
            "px-6 py-2 rounded text-white font-semibold transition",
            color === "blue"
              ? "bg-blue-600 hover:bg-blue-700"
              : "bg-green-600 hover:bg-green-700"
          ].join(" ")}
          onClick={onClose}
          type="button"
        >
          關閉 POPUP
        </button>
      </div>
       {tabs[activeTab].content}
      </div>
    
      <style jsx>{`
        .popup-height-animate {
          transition: height 0.4s cubic-bezier(0.4,0,0.2,1);
          overflow: hidden;
        }
        .tab-bar-scroll {
          overflow-x: auto;
          scrollbar-width: none;
        }
        .tab-bar-scroll::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
