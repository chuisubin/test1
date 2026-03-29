# Popup & Tab 關鍵技術文件

> 本文件記錄 `Popup.tsx` 中兩項核心 UI 技術的實作原理與注意事項。

---

## 一、Popup 高度動畫

### 原理

Popup 的高度不是寫死的數值，而是**量測內容實際高度**後再套用 CSS transition，以模擬真實場景中內容高度不定的彈性 Popup。

### 實作步驟

1. **用 `useRef` 取得內容 DOM 元素**

```tsx
const contentRef = useRef<HTMLDivElement>(null);
```

2. **在 `useLayoutEffect` 中量測高度**（每次 activeTab 改變時觸發）

```tsx
useLayoutEffect(() => {
  if (contentRef.current) {
    const newHeight = contentRef.current.offsetHeight;
    setHeight(newHeight + 'px');
  }
}, [activeTab]);
```

- 用 `useLayoutEffect` 而非 `useEffect`，確保在瀏覽器 paint 前取得正確高度，避免閃爍。
- `offsetHeight` 反映真實渲染高度，不受 CSS `height: auto` 限制。

3. **將高度套用到外層容器，並加入 CSS transition**

```tsx
<div style={{ height }} className="popup-height-animate">
```

```css
.popup-height-animate {
  transition: height 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}
```

> ⚠️ **重點**：CSS `transition` 對 `height: auto` 無效，必須使用具體的 `px` 值才能動畫。

### 效果

切換 Tab 時，Popup 會平滑地伸縮到新內容的高度，無論內容高度是固定值或動態計算。

---

## 二、Tab 滑動指示器動畫

### 原理

指示器（`<span>`）使用 `position: absolute`，透過 JavaScript 量測每個 Tab 按鈕的實際位置與寬度，再用 CSS transition 平滑移動。這樣支援**不同寬度的 Tab**，且不依賴任何預設數值。

### 實作步驟

1. **用 `useRef` 陣列記錄每個 Tab 按鈕的 DOM**

```tsx
const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

// 每個 button 綁定 ref
ref={el => { tabRefs.current[idx] = el; }}
```

2. **在 `useLayoutEffect` 中量測目標 Tab 的位置與寬度**

```tsx
useLayoutEffect(() => {
  const el = tabRefs.current[activeTab];
  if (el) {
    setIndicatorStyle({
      left: el.offsetLeft,
      width: el.offsetWidth,
    });
  }
}, [activeTab]);
```

- `offsetLeft`：相對於 **scroll 容器**（`position: relative`）的水平偏移。
- `offsetWidth`：元素實際寬度（含 padding）。

3. **指示器 `<span>` 必須是 scroll 容器的直接子元素**

```tsx
{/* scroll 容器需設 position: relative */}
<div ref={tabBarRef} className="relative flex overflow-x-auto ...">
  <span style={{ left: indicatorStyle.left, width: indicatorStyle.width }} />
  {tabs.map(...)}
</div>
```

> ⚠️ **常見錯誤**：若 `position: relative` 設在外層（非 scroll 容器），`offsetLeft` 超出可視範圍的 Tab（如 E、F）會導致指示器定位錯誤。**`relative` 必須與 scroll 容器同層。**

### 解決「開啟時由 A 滑過去」的問題

初次開啟 Popup 時，若預設 Tab 不是 A，指示器會從 `left: 0`（A 的位置）動畫到目標位置，體驗不佳。

**修正方法**：分離「設定位置」與「啟用動畫」兩個時機：

```tsx
const [animated, setAnimated] = useState(false);

// 1. initialTab 改變時：重置 animated，禁止 transition
useLayoutEffect(() => {
  setActiveTab(initialTab);
  setAnimated(false);
}, [initialTab]);

// 2. useLayoutEffect：在 paint 前設定正確位置（無 transition）
useLayoutEffect(() => {
  const el = tabRefs.current[activeTab];
  if (el) {
    setIndicatorStyle({ left: el.offsetLeft, width: el.offsetWidth });
  }
}, [activeTab]);

// 3. useEffect + requestAnimationFrame：paint 後才啟用 transition
useEffect(() => {
  const raf = requestAnimationFrame(() => setAnimated(true));
  return () => cancelAnimationFrame(raf);
}, [activeTab]);
```

```tsx
<span
  className={
    "absolute top-1 rounded-[1.5rem]" +
    (animated ? " transition-all duration-700 ease-[cubic-bezier(0.33,1,0.68,1)]" : "")
  }
/>
```

**執行順序**：

```
setAnimated(false)          ← initialTab 變更時
       ↓
useLayoutEffect             ← 同步設定正確位置（paint 前，無 transition）
       ↓
瀏覽器 paint                ← 指示器直接出現在正確位置
       ↓
requestAnimationFrame       ← paint 後才加上 transition class
       ↓
下次 activeTab 變更         ← 有 transition，平滑滑動
```

---

## 三、可捲動 Tab Bar

當 Tab 數量超出容器寬度時，Tab Bar 需要橫向捲動。

### 關鍵 CSS

```css
/* 隱藏 scrollbar，但保留捲動功能 */
.tab-bar-scroll {
  overflow-x: auto;
  scrollbar-width: none;        /* Firefox */
}
.tab-bar-scroll::-webkit-scrollbar {
  display: none;                /* Chrome / Safari */
}
```

### 切換 Tab 時自動捲動

依照選中 Tab 的位置採用不同捲動策略：

```tsx
const bar = tabBarRef.current;
if (bar) {
  const behavior: ScrollBehavior = animated ? 'smooth' : 'instant';
  if (activeTab === 0) {
    bar.scrollTo({ left: 0, behavior });                              // 第一個 → 捲到最左
  } else if (activeTab === tabs.length - 1) {
    bar.scrollTo({ left: bar.scrollWidth, behavior });                // 最後一個 → 捲到最右
  } else {
    const center = el.offsetLeft - bar.offsetWidth / 2 + el.offsetWidth / 2;
    bar.scrollTo({ left: center, behavior });                         // 其他 → 置中
  }
}
```

- **第一個 Tab**：捲到 `scrollLeft = 0`（最左端）。
- **最後一個 Tab**：捲到 `scrollLeft = scrollWidth`（最右端）。
- **其餘 Tab**：計算使該 Tab 水平置中於 Tab Bar 的 `scrollLeft` 後捲過去。
- 初次開啟：`instant`，直接定位，不觸發捲動動畫。
- 切換 Tab：`smooth`，平滑捲動。

### 手動左右捲動按鈕

```tsx
tabBarRef.current?.scrollBy({ left: -80, behavior: 'smooth' });
tabBarRef.current?.scrollBy({ left: 80, behavior: 'smooth' });
```

---

## 總結

| 技術 | 核心 API | 關鍵注意事項 |
|------|----------|-------------|
| Popup 高度動畫 | `offsetHeight` + CSS `transition` | 必須用 `px` 值，`height: auto` 無法動畫 |
| 指示器定位 | `offsetLeft` / `offsetWidth` | `position: relative` 必須在 scroll 容器上 |
| 指示器初始無動畫 | `useLayoutEffect` + `requestAnimationFrame` | 先 paint 位置，再啟用 transition |
| Tab Bar 捲動 | `overflow-x: auto` + `scrollTo` | 首尾捲到邊界，其他置中；隱藏 scrollbar 用 `scrollbar-width: none` |
