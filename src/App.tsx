// @ts-nocheck
import React, { useState, useEffect, useRef } from 'react';
import { 
  Plane, MapPin, Plus, Navigation, Sun, Cloud, 
  Wallet, Info, Home, Utensils, Train, Phone,
  Trash2, Edit2, ArrowLeftRight, CloudRain,
  Gift, Ticket, Bed, CreditCard, Banknote, Languages, Map as MapIcon,
  ExternalLink, Luggage, Calendar, FileSpreadsheet,
  Lightbulb, X, Clock, Route, Footprints, Notebook, RefreshCw,
  CheckSquare, Square, Briefcase, ShoppingBag, ClipboardList, Trash, 
  Minus, Plus as PlusIcon, ChevronDown, ChevronUp, Link, Search
} from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// --- 設定 ---
const TRIP_START_DATE = '2026-09-22';

// --- 預設資料 ---
const INITIAL_DAYS = [
  {
    id: 'day1', date: '9/22', dayNum: 'Day 1', fullDate: '2026-09-22 (二)', title: '東京抵達', 
    desc: '抵達成田機場，搭乘 Skyliner 前往日暮里。', weather: 'sunny',
    memo: [
      { id: 1, label: '轉乘', content: '日暮里站轉乘 JR 山手線' },
      { id: 2, label: '防寒', content: '9月晚間微涼，帶薄外套' },
      { id: 3, label: '超市', content: '飯店旁有大型超市，必買' }
    ],
    events: [
      { id: 1, time: '13:15', title: '抵達成田機場', type: 'transport', note: '入境約 1hr', address: 'Narita International Airport' },
      { id: 2, time: '15:00', title: 'APA飯店 Check-in', type: 'default', note: '日暮里站前', address: 'APA Hotel TKP Nippori-ekimae' },
      { id: 3, time: '19:00', title: '鶯谷園 燒肉', type: 'food', note: '必吃：特上牛舌 (預約 #8821)', address: 'Uguisudaniuen' }
    ]
  },
  { id: 'day2', date: '9/23', dayNum: 'Day 2', fullDate: '2026-09-23 (三)', title: '淺草懷舊', desc: '雷門、仲見世通吃吃喝喝。', weather: 'cloudy', memo: [], events: [
      { id: 21, time: '10:00', title: '雷門 淺草寺', type: 'spot', note: '必買：人形燒', address: 'Sensō-ji' },
      { id: 22, time: '12:30', title: '淺草今半', type: 'food', note: '必吃：壽喜燒', address: 'Asakusa Imahan' }
  ]},
  { id: 'day3', date: '9/24', dayNum: 'Day 3', fullDate: '2026-09-24 (四)', title: '迪士尼海洋', desc: '全日迪士尼。', weather: 'sunny', memo: [], events: [] },
  { id: 'day4', date: '9/25', dayNum: 'Day 4', fullDate: '2026-09-25 (五)', title: '澀谷購物', desc: 'SHIBUYA SKY 看日落。', weather: 'rain', memo: [], events: [] },
  { id: 'day5', date: '9/26', dayNum: 'Day 5', fullDate: '2026-09-26 (六)', title: '明治神宮', desc: '原宿、表參道散步。', weather: 'cloudy', memo: [], events: [] },
  { id: 'day6', date: '9/27', dayNum: 'Day 6', fullDate: '2026-09-27 (日)', title: '滿載而歸', desc: '前往機場。', weather: 'sunny', memo: [], events: [] },
];

const INITIAL_CHECKLIST = {
  pre: [
    { id: 1, text: 'eSIM 網卡', checked: false, qty: 2 },
    { id: 2, text: 'Skyliner 車票', checked: true, qty: 2 },
    { id: 3, text: '迪士尼海洋門票', checked: false, qty: 2 },
    { id: 4, text: 'Visit Japan Web', checked: false, qty: 1 },
  ],
  pack: [
    { id: 1, text: '護照 (影本)', checked: false, qty: 2 },
    { id: 2, text: '充電器/轉接頭', checked: false, qty: 1 },
    { id: 3, text: '常備藥品', checked: false, qty: 1 },
  ],
  shop: [
    { id: 1, text: '合利他命', checked: false, qty: 3 },
    { id: 2, text: '吹風機', checked: false, qty: 1 },
  ]
};

const INITIAL_CONTACTS = [
  { id: 201, name: '旅外國人急難救助', phone: '+81-3-3280-7811', note: '日本境內直撥' },
  { id: 202, name: '警視廳 (警察)', phone: '110', note: '緊急報案' },
  { id: 203, name: '東京消防廳 (救護)', phone: '119', note: '火災/救護' }
];

const INITIAL_EXPENSES = [
  { id: 1, date: '9/22', item: 'Skyliner 來回票', amountJPY: 5000, paidBy: 'me', category: 'transport', paymentMethod: 'card', note: 'Klook預定' },
];

const EXPENSE_CATS = [
  { id: 'food', label: '食物', icon: Utensils },
  { id: 'transport', label: '交通', icon: Train },
  { id: 'gift', label: '伴手禮', icon: Gift },
  { id: 'stay', label: '住宿', icon: Bed },
  { id: 'ticket', label: '娛樂', icon: Ticket },
  { id: 'other', label: '其他', icon: Wallet },
];

const PAYMENT_METHODS = [
  { id: 'cash', label: '現金', icon: Banknote },
  { id: 'card', label: '刷卡', icon: CreditCard },
  { id: 'suica', label: '西瓜卡', icon: Train },
];

const RECOMMENDATIONS_DB = [
  { keyword: '淺草', name: '淺草寺', address: '2 Chome-3-1 Asakusa, Taito City, Tokyo' },
  { keyword: '淺草', name: '淺草今半', address: '3 Chome-1-12 Nishiasakusa, Taito City' },
  { keyword: '燒肉', name: '鶯谷園', address: '1 Chome-5-15 Negishi, Taito City' },
  { keyword: '迪士尼', name: '東京迪士尼海洋', address: '1-13 Maihama, Urayasu, Chiba' },
  { keyword: '澀谷', name: 'SHIBUYA SKY', address: '2 Chome-24-12 Shibuya, Shibuya City' },
];

const TOKYO_HOTSPOTS = [
  { name: '淺草寺 (Senso-ji)', query: 'Senso-ji' },
  { name: '東京晴空塔 (Skytree)', query: 'Tokyo Skytree' },
  { name: '澀谷十字路口 (Shibuya)', query: 'Shibuya Crossing' },
  { name: '明治神宮 (Meiji Jingu)', query: 'Meiji Jingu' },
  { name: '東京鐵塔 (Tokyo Tower)', query: 'Tokyo Tower' },
  { name: '築地場外市場', query: 'Tsukiji Outer Market' },
  { name: '新宿御苑', query: 'Shinjuku Gyoen National Garden' },
];

// --- 元件 ---
const FlightTicket = ({ type, code, date, time, route, baggage }) => (
  <div className="relative w-full mb-6 group filter drop-shadow-2xl hover:scale-[1.01] transition-transform duration-300">
    <div className="bg-gradient-to-br from-blue-600/90 via-sky-500/80 to-indigo-600/90 backdrop-blur-2xl rounded-2xl text-white relative overflow-hidden border border-white/40 shadow-[0_0_20px_rgba(56,189,248,0.3)]">
      <div className="absolute -top-20 -left-20 w-40 h-40 bg-white/20 rounded-full blur-3xl"></div>
      <div className="absolute top-0 right-0 w-full h-full bg-[linear-gradient(135deg,rgba(255,255,255,0.1)_0%,rgba(255,255,255,0)_50%)]"></div>
      <div className="p-5 flex flex-col gap-4 relative z-10">
        <div className="flex justify-between items-center border-b border-white/20 pb-3">
          <div className="flex items-center gap-2"><span className="text-white drop-shadow-md"><Plane className="w-5 h-5 transform -rotate-45" /></span><span className="font-black tracking-widest text-sm text-white drop-shadow">CHINA AIRLINES</span></div>
          <span className="bg-white/20 text-white text-[10px] px-3 py-1 rounded-full border border-white/40 font-bold backdrop-blur-md shadow-inner">ECO</span>
        </div>
        <div className="flex justify-between items-center">
          <div className="text-center"><div className="text-4xl font-black font-mono text-white drop-shadow-lg">{route.split('->')[0].trim()}</div><div className="text-xs text-blue-100 font-bold mt-1">Dep</div></div>
          <div className="flex-1 px-4 flex flex-col items-center">
            <div className="text-[10px] text-blue-100 font-bold shadow-black">{type === 'dep' ? '3h 20m' : '3h 40m'}</div>
            <div className="w-full h-8 relative my-1">
               <svg className="w-full h-full" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M 5 15 Q 50 -5 95 15" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" strokeDasharray="3 3" /><path d="M 5 15 Q 50 -5 95 15" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="100" pathLength="100" className="animate-[dash_3s_linear_infinite]"><animate attributeName="stroke-dashoffset" from="100" to="0" dur="3s" repeatCount="indefinite" /></path></svg>
               <Plane className="w-3 h-3 absolute top-0 left-1/2 -translate-x-1/2 text-white rotate-90 drop-shadow-md" />
            </div>
            <div className="text-sm font-bold font-mono text-white tracking-wider border border-white/30 px-2 rounded bg-white/10 shadow-sm">{code}</div>
          </div>
          <div className="text-center"><div className="text-4xl font-black font-mono text-white drop-shadow-lg">{route.split('->')[1].trim()}</div><div className="text-xs text-blue-100 font-bold mt-1">Arr</div></div>
        </div>
        <div className="flex justify-between items-end text-xs text-white/90 font-mono mt-2 bg-black/20 p-2.5 rounded-xl backdrop-blur-md border border-white/10 shadow-inner">
          <div><div className="text-blue-200/80 text-[9px] mb-0.5 font-bold">TIME</div><div className="font-bold text-base text-white">{time} <span className="text-xs font-normal text-white/80">{date}</span></div></div>
          <div className="flex flex-col items-end gap-1">
            <div className="font-bold text-sm text-white flex items-center gap-1"><Luggage className="w-3 h-3 text-white"/> {baggage}</div>
            <a href={`https://www.google.com/search?q=${code}+flight+status`} target="_blank" className="flex items-center gap-1 text-[9px] bg-blue-500/80 hover:bg-blue-500 text-white px-2 py-0.5 rounded-full transition-colors mt-1">
              <ExternalLink className="w-2 h-2" /> 航班動態
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const SmartGuideText = ({ text }) => {
  if (!text) return null;
  const parts = text.split(/(必吃[^，\s]*|必點[^，\s]*|必買[^，\s]*|預約[^，\s]*|#\d+|現金|刷卡)/g);
  return (
    <span className="text-sm text-gray-400">
      {parts.map((part, index) => {
        if (part.includes('必吃') || part.includes('必點')) return <span key={index} className="mx-1 px-1.5 py-0.5 rounded bg-orange-900/40 border border-orange-500/50 text-orange-400 font-bold text-xs">{part}</span>;
        if (part.includes('必買')) return <span key={index} className="mx-1 px-1.5 py-0.5 rounded bg-pink-900/40 border border-pink-500/50 text-pink-400 font-bold text-xs">{part}</span>;
        if (part.includes('現金')) return <span key={index} className="mx-1 px-1.5 py-0.5 rounded bg-green-900/40 border border-green-500/50 text-green-400 font-bold text-xs">{part}</span>;
        if (part.includes('預約') || part.includes('#')) return <span key={index} className="mx-1 px-1.5 py-0.5 rounded bg-blue-900/40 border border-blue-500/50 text-blue-300 font-bold text-xs">{part}</span>;
        return part;
      })}
    </span>
  );
};

const GuideTipCard = ({ events }) => {
  let tipText = "出門前記得檢查護照與網卡，保持好心情！";
  if (events.length > 0) {
    if (events.some(e => e.note.includes('現金'))) tipText = "💡 小提醒：今日行程有店家「只收現金」，請準備好零錢！";
    else if (events.some(e => e.note.includes('預約'))) tipText = "💡 小提醒：今日有預約餐廳，請務必準時抵達，建議提早10分鐘。";
    else if (events.some(e => e.title.includes('迪士尼'))) tipText = "💡 小提醒：迪士尼入園建議提早 1 小時排隊，並先下載 App 抽整理券。";
    else if (events.some(e => e.type === 'transport')) tipText = "💡 小提醒：搭乘大眾運輸請備好西瓜卡 (Suica/ICOCA) 或零錢。";
  }
  return (
    <div className="relative mb-6 mt-2">
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500 rounded-l-full"></div>
      <div className="bg-gradient-to-r from-amber-950/40 to-transparent border border-amber-500/20 border-l-0 p-4 rounded-r-xl">
        <h3 className="text-amber-400 font-bold text-xs mb-1 flex items-center gap-1"><Lightbulb className="w-3 h-3" /> 導遊小撇步</h3>
        <p className="text-xs text-gray-300 leading-relaxed">{tipText}</p>
      </div>
    </div>
  );
};

const WeatherForecast = () => {
  const forecasts = [
    { day: 'Tue', date: '9/22', icon: 'sunny', temp: '24°' },
    { day: 'Wed', date: '9/23', icon: 'cloudy', temp: '22°' },
    { day: 'Thu', date: '9/24', icon: 'sunny', temp: '25°' },
    { day: 'Fri', date: '9/25', icon: 'rain', temp: '19°' },
    { day: 'Sat', date: '9/26', icon: 'cloudy', temp: '21°' },
  ];
  return (
    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 mb-6">
      <h3 className="text-xs text-gray-400 mb-3 flex items-center gap-2"><Cloud className="w-4 h-4"/> 未來 5 天天氣預報</h3>
      <div className="flex justify-between items-center overflow-x-auto no-scrollbar gap-4">
        {forecasts.map((f, i) => (
          <div key={i} className="flex flex-col items-center min-w-[50px]">
            <span className="text-[10px] text-gray-500 mb-1">{f.date}</span>
            {f.icon==='sunny'?<Sun className="w-6 h-6 text-amber-400 mb-1"/>:f.icon==='rain'?<CloudRain className="w-6 h-6 text-blue-400 mb-1"/>:<Cloud className="w-6 h-6 text-gray-400 mb-1"/>}
            <span className="text-sm font-bold text-white">{f.temp}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const TravelLog = ({ memoList, onUpdate }) => {
  const [isOpen, setIsOpen] = useState(true);
  const addMemo = (e) => { e.stopPropagation(); const newList = [...(memoList || []), { id: Date.now(), label: '項目', content: '' }]; onUpdate(newList); };
  const updateItem = (id, field, value) => { const newList = memoList.map(item => item.id === id ? { ...item, [field]: value } : item); onUpdate(newList); };
  const removeItem = (id) => { const newList = memoList.filter(item => item.id !== id); onUpdate(newList); };

  return (
    <div className="bg-[#1a1a1a] border border-amber-500/20 rounded-2xl mb-6 shadow-sm overflow-hidden transition-all duration-300">
      <div className="bg-gradient-to-r from-amber-900/30 to-transparent p-4 flex items-center justify-between cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        <div className="flex items-center gap-2"><div className="bg-amber-500 text-black px-3 py-0.5 rounded-full text-xs font-bold shadow-md flex items-center gap-1"><Notebook className="w-3 h-3" /> 旅の心得</div></div>
        <div className="flex items-center gap-2"><button onClick={addMemo} className="text-amber-500 hover:text-amber-300 text-xs flex items-center gap-1 bg-amber-900/50 border border-amber-500/30 px-2 py-1 rounded-md transition hover:bg-amber-900/70"><Plus className="w-3 h-3" /> 新增</button><ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} /></div>
      </div>
      {isOpen && (
        <div className="p-4 pt-0 space-y-3 animate-in slide-in-from-top-2 fade-in duration-300">
          <div className="w-full h-[1px] bg-white/5 mb-3"></div>
          {(memoList || []).map((item) => (
            <div key={item.id} className="flex gap-2 items-start group">
              <div className="flex items-center gap-1 pt-1.5 text-amber-500"><div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div></div>
              <div className="flex-1 space-y-1">
                <input value={item.label} onChange={(e) => updateItem(item.id, 'label', e.target.value)} className="w-full bg-transparent text-sm font-bold text-amber-200 placeholder-amber-500/30 outline-none border-b border-transparent focus:border-amber-500/50 pb-0.5" placeholder="小標題"/>
                <input value={item.content} onChange={(e) => updateItem(item.id, 'content', e.target.value)} className="w-full bg-transparent text-xs text-gray-400 placeholder-gray-700 outline-none" placeholder="內容..."/>
              </div>
              <button onClick={() => removeItem(item.id)} className="text-gray-700 hover:text-red-400 pt-1 opacity-0 group-hover:opacity-100 transition"><Trash2 className="w-3 h-3" /></button>
            </div>
          ))}
          {(!memoList || memoList.length === 0) && <div className="text-center text-xs text-gray-600 py-2 italic">點擊新增開始記錄心得...</div>}
        </div>
      )}
    </div>
  );
};

const TimeDisplay = () => {
  const [times, setTimes] = useState({ tw: '', jp: '' });
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const twTime = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Taipei' });
      const jpTime = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tokyo' });
      setTimes({ tw: twTime, jp: jpTime });
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);
  return (
    <div className="bg-black/30 backdrop-blur-sm border border-white/10 rounded-full px-3 py-1 flex items-center gap-3 text-xs font-mono font-bold text-gray-300 shadow-inner">
      <span className="flex items-center gap-1"><span className="text-[10px] text-gray-500">TW 🇹🇼</span>{times.tw}</span>
      <span className="w-[1px] h-3 bg-gray-600"></span>
      <span className="flex items-center gap-1 text-amber-400"><span className="text-[10px] text-amber-600">JP 🇯🇵</span>{times.jp}</span>
    </div>
  );
};

const TripChecklist = ({ checklist, setChecklist }) => {
  const [activeTab, setActiveTab] = useState('pre'); 
  const tabs = [ { id: 'pre', label: '行前', icon: ClipboardList }, { id: 'pack', label: '行李', icon: Briefcase }, { id: 'shop', label: '購物', icon: ShoppingBag } ];
  const currentList = checklist[activeTab] || [];
  const progress = currentList.length > 0 ? Math.round((currentList.filter(i => i.checked).length / currentList.length) * 100) : 0;
  const toggleCheck = (id) => { const updated = { ...checklist, [activeTab]: currentList.map(i => i.id === id ? { ...i, checked: !i.checked } : i) }; setChecklist(updated); };
  const updateQty = (id, delta) => { const updated = { ...checklist, [activeTab]: currentList.map(i => i.id === id ? { ...i, qty: Math.max(1, (i.qty||1) + delta) } : i) }; setChecklist(updated); };
  const addItem = () => { const text = prompt('新增項目:'); if(text) { const updated = { ...checklist, [activeTab]: [...currentList, { id: Date.now(), text, checked: false, qty: 1 }] }; setChecklist(updated); } };
  const deleteItem = (id) => { if(confirm('刪除?')) { const updated = { ...checklist, [activeTab]: currentList.filter(i => i.id !== id) }; setChecklist(updated); } };

  return (
    <div className="bg-[#1a1a1a] rounded-2xl border border-white/5 p-4 mb-6">
      <div className="flex items-center gap-2 mb-4 font-bold text-white text-sm"><CheckSquare className="w-4 h-4 text-teal-400" /> 行前購買清單</div>
      <div className="flex bg-black/30 p-1 rounded-xl mb-4">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all ${activeTab === tab.id ? 'bg-teal-600/20 text-teal-400 shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}>{tab.label}</button>
        ))}
      </div>
      <div className="mb-4">
        <div className="flex justify-between text-[10px] text-gray-500 mb-1"><span>完成度</span><span>{progress}%</span></div>
        <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden"><div className="h-full bg-teal-500 transition-all duration-500" style={{ width: `${progress}%` }}></div></div>
      </div>
      <div className="space-y-2 max-h-40 overflow-y-auto no-scrollbar">
        {currentList.map(item => (
          <div key={item.id} className="flex items-center justify-between group bg-white/5 p-2 rounded-lg border border-transparent hover:border-white/10 transition">
            <div className="flex items-center gap-3 cursor-pointer flex-1 overflow-hidden" onClick={() => toggleCheck(item.id)}>
              {item.checked ? <div className="w-4 h-4 bg-teal-500 rounded flex items-center justify-center text-black shrink-0"><CheckSquare className="w-3 h-3" /></div> : <div className="w-4 h-4 border-2 border-gray-600 rounded shrink-0"></div>}
              <span className={`text-sm truncate ${item.checked ? 'text-gray-500 line-through' : 'text-gray-200'}`}>{item.text}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-black/30 rounded-md px-1 h-6">
                <button onClick={() => updateQty(item.id, -1)} className="text-gray-500 hover:text-white px-1"><Minus className="w-2.5 h-2.5"/></button>
                <span className="text-xs font-mono w-4 text-center text-teal-400">{item.qty || 1}</span>
                <button onClick={() => updateQty(item.id, 1)} className="text-gray-500 hover:text-white px-1"><PlusIcon className="w-2.5 h-2.5"/></button>
              </div>
              <button onClick={() => deleteItem(item.id)} className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition p-1"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
      <button onClick={addItem} className="mt-3 w-full py-2 border border-dashed border-gray-700 rounded-xl text-xs text-gray-500 hover:text-teal-400 hover:border-teal-500/30 transition">+ 新增項目</button>
    </div>
  );
};

const BottomNav = ({ activeTab, setActiveTab, openMapMenu }) => {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#1a1a1a]/90 backdrop-blur-xl border border-white/20 rounded-full px-2 py-2 flex items-center gap-1 shadow-2xl z-50">
      <button onClick={() => setActiveTab('home')} className={`p-3 rounded-full transition-all ${activeTab === 'home' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><Home className="w-5 h-5" /></button>
      <button onClick={() => setActiveTab('day0')} className={`p-3 rounded-full transition-all ${activeTab.startsWith('day') ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><Calendar className="w-5 h-5" /></button>
      <button onClick={() => setActiveTab('wallet')} className={`p-3 rounded-full transition-all ${activeTab === 'wallet' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><Wallet className="w-5 h-5" /></button>
      <button onClick={openMapMenu} className="p-3 rounded-full text-gray-400 hover:text-blue-400 hover:bg-white/10 transition-all"><MapIcon className="w-5 h-5" /></button>
      <button onClick={() => setActiveTab('info')} className={`p-3 rounded-full transition-all ${activeTab === 'info' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}><Info className="w-5 h-5" /></button>
    </div>
  );
};

// --- 主程式 ---
export default function App() {
  const [activeTab, setActiveTab] = useState('home'); 
  const [days, setDays] = useState(INITIAL_DAYS);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [contacts, setContacts] = useState(INITIAL_CONTACTS);
  const [checklist, setChecklist] = useState(INITIAL_CHECKLIST);
  
  const [rate, setRate] = useState(0.22);
  const [daysLeft, setDaysLeft] = useState(0);
  const [todayDate, setTodayDate] = useState('');
  
  const [convAmount, setConvAmount] = useState('');
  const [convDir, setConvDir] = useState('JPY_TWD'); 
  const [displayCurrency, setDisplayCurrency] = useState('JPY');
  const [homeMemo, setHomeMemo] = useState([{ id: 1, label: '準備', content: '護照, 網卡, 日幣' }]);
  
  const [modalMode, setModalMode] = useState(null); 
  const [showMapMenu, setShowMapMenu] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [eventForm, setEventForm] = useState({ time: '', title: '', type: 'spot', note: '', address: '' });
  const [expenseForm, setExpenseForm] = useState({ date: '9/22', item: '', amount: '', currency: 'JPY', paidBy: 'me', category: 'food', paymentMethod: 'cash', note: '' });
  const [contactForm, setContactForm] = useState({ name: '', phone: '', note: '' });
  const [recommendations, setRecommendations] = useState([]);

  // Load & Save Logic (Local Only)
  useEffect(() => {
    const load = (key, setter) => { const d = localStorage.getItem(key); if(d) setter(JSON.parse(d)); };
    load('jp_days_offline', setDays);
    load('jp_exp_offline', setExpenses);
    load('jp_contacts_offline', setContacts);
    load('jp_home_memo_offline', setHomeMemo);
    load('jp_checklist_offline', setChecklist);

    const now = new Date();
    setTodayDate(`${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日`);
    const target = new Date(TRIP_START_DATE + 'T00:00:00'); 
    const diff = target - now;
    const d = Math.ceil(diff / (1000 * 60 * 60 * 24));
    setDaysLeft(d > 0 ? d : 0);

    fetch('https://api.exchangerate-api.com/v4/latest/JPY')
      .then(res => res.json()).then(data => { if(data.rates?.TWD) setRate(data.rates.TWD); }).catch(() => {});
  }, []);

  const saveData = (key, data, setter) => {
    setter(data);
    localStorage.setItem(key, JSON.stringify(data));
  };

  // Handlers
  const handleInputChange = (field, value) => {
    setEventForm({ ...eventForm, [field]: value });
    if (value.length > 1 && (field === 'title' || field === 'address')) {
      const recs = RECOMMENDATIONS_DB.filter(r => r.keyword.includes(value) || value.includes(r.keyword) || r.name.includes(value));
      setRecommendations(recs);
    } else { setRecommendations([]); }
  };
  const applyRecommendation = (rec) => { setEventForm({ ...eventForm, title: rec.name, address: rec.address }); setRecommendations([]); };
  
  const handleEventSubmit = () => {
    if (!eventForm.title) return;
    const dayIndex = parseInt(activeTab.replace('day', ''));
    const newDays = [...days];
    if (modalMode === 'add_event') newDays[dayIndex].events.push({ ...eventForm, id: Date.now() });
    else { const idx = newDays[dayIndex].events.findIndex(e => e.id === editingId); if(idx > -1) newDays[dayIndex].events[idx] = { ...eventForm, id: editingId }; }
    newDays[dayIndex].events.sort((a, b) => a.time.localeCompare(b.time));
    saveData('jp_days_offline', newDays, setDays); setModalMode(null);
  };
  
  const openEditEvent = (event) => { setEventForm(event); setEditingId(event.id); setModalMode('edit_event'); };
  const openEditExpense = (exp) => { setExpenseForm({...exp, amount: exp.amountJPY, currency: 'JPY'}); setEditingId(exp.id); setModalMode('edit_expense'); };
  const openEditContact = (contact) => { setContactForm(contact); setEditingId(contact.id); setModalMode('edit_contact'); };

  const deleteEvent = (id) => { if(!confirm('刪除?')) return; const dayIndex = parseInt(activeTab.replace('day', '')); const newDays = [...days]; newDays[dayIndex].events = newDays[dayIndex].events.filter(e => e.id !== id); saveData('jp_days_offline', newDays, setDays); };
  const updateDayTitle = (newTitle) => { const dayIndex = parseInt(activeTab.replace('day', '')); const newDays = [...days]; newDays[dayIndex].title = newTitle; saveData('jp_days_offline', newDays, setDays); };
  const updateDayMemoList = (newList) => { const dayIndex = parseInt(activeTab.replace('day', '')); const newDays = [...days]; newDays[dayIndex].memo = newList; saveData('jp_days_offline', newDays, setDays); };
  const updateHomeMemoList = (newList) => { saveData('jp_home_memo_offline', newList, setHomeMemo); };
  const updateChecklist = (newList) => { saveData('jp_checklist_offline', newList, setChecklist); };

  const handleExpenseSubmit = () => { 
    if (!expenseForm.amount) return; 
    let newExp = [...expenses];
    let amtJPY = 0;
    if (expenseForm.currency === 'TWD') amtJPY = Math.round(Number(expenseForm.amount) / rate);
    else amtJPY = Math.round(Number(expenseForm.amount));
    const payload = { ...expenseForm, amountJPY: amtJPY, id: modalMode === 'add_expense' ? Date.now() : editingId }; 
    if (modalMode === 'add_expense') newExp.unshift(payload); 
    else { const idx = newExp.findIndex(e => e.id === editingId); if(idx > -1) newExp[idx] = payload; } 
    saveData('jp_exp_offline', newExp, setExpenses); setModalMode(null); 
  };
  const genericDelete = (list, setList, key, id) => { if(!confirm('刪除?')) return; const newList = list.filter(e => e.id !== id); saveData(key, newList, setList); };
  const handleContactSubmit = () => { let newContacts = [...contacts]; const payload = { ...contactForm, id: modalMode === 'add_contact' ? Date.now() : editingId }; if (modalMode === 'add_contact') newContacts.push(payload); else { const idx = newContacts.findIndex(e => e.id === editingId); if(idx > -1) newContacts[idx] = payload; } saveData('jp_contacts_offline', newContacts, setContacts); setModalMode(null); };

  const openMap = (query) => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query || 'Japan')}`, '_blank');
  const openTranslate = () => window.open('https://translate.google.com/?sl=ja&tl=zh-TW&op=translate', '_blank');
  const planDailyRoute = () => { const dayIndex = parseInt(activeTab.replace('day', '')); const todayEvents = days[dayIndex]?.events.filter(e => e.address) || []; if(todayEvents.length < 2) return alert('至少需要兩個地點'); const origin = todayEvents[0].address; const destination = todayEvents[todayEvents.length-1].address; const waypoints = todayEvents.slice(1, -1).map(e => e.address).join('|'); let url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=transit`; if(waypoints) url += `&waypoints=${encodeURIComponent(waypoints)}`; window.open(url, '_blank'); };
  
  const exportToExcel = () => { 
    let csvContent = "\uFEFFDate,Time,Type,Title,Address,Note\n"; 
    days.forEach(d => { d.events.forEach(e => { csvContent += `${d.date},${e.time},${e.type},${e.title},"${e.address}","${e.note}"\n`; }); }); 
    csvContent += "\n\nDate,Item,Category,Amount(JPY),Payer,Method,Note\n"; 
    expenses.forEach(e => { csvContent += `${e.date},${e.item},${e.category},${e.amountJPY},${e.paidBy},${e.paymentMethod},"${e.note}"\n`; }); 
    csvContent += "\n\nLog Type,Title,Content\n";
    homeMemo.forEach(m => csvContent += `Home Memo,"${m.label}","${m.content.replace(/\n/g, ' ')}"\n`);
    days.forEach(d => { if(Array.isArray(d.memo)) { d.memo.forEach(m => csvContent += `Day ${d.dayNum} Log,"${m.label}","${m.content.replace(/\n/g, ' ')}"\n`); } });
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }); 
    const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.setAttribute("download", "japan_trip_2026.csv"); document.body.appendChild(link); link.click(); document.body.removeChild(link); 
  };

  const totalSpent = expenses.reduce((acc, cur) => acc + cur.amountJPY, 0);
  const paidByMe = expenses.filter(e => e.paidBy === 'me').reduce((acc, cur) => acc + cur.amountJPY, 0);
  const paidByPartner = expenses.filter(e => e.paidBy === 'partner').reduce((acc, cur) => acc + cur.amountJPY, 0);
  const splitDiff = (paidByMe - paidByPartner) / 2;
  const currentDayData = activeTab.startsWith('day') ? days[parseInt(activeTab.replace('day', ''))] : null;

  return (
    <div className="flex h-screen w-full bg-[#0f0f0f] text-gray-200 font-sans overflow-hidden selection:bg-amber-500/30">
      
      {/* Main Content */}
      <div className="flex-1 relative overflow-y-auto bg-[#0f0f0f] pb-24">
        
        {/* === HOME === */}
        {activeTab === 'home' && (
          <div className="p-6 max-w-md mx-auto space-y-6 pt-8 relative min-h-full">
            <div className="flex justify-between items-center mb-2">
               <div>
                 <div className="text-amber-400 text-xs font-bold mb-1 flex items-center gap-1"><Calendar className="w-3 h-3"/> {todayDate}</div>
                 <h1 className="text-2xl font-bold text-white">👋 東京之旅</h1>
               </div>
               <button onClick={exportToExcel} className="text-green-400 hover:text-green-300 p-2 bg-green-900/20 rounded-xl transition">
                 <FileSpreadsheet className="w-6 h-6" />
               </button>
            </div>
            
            <div className="bg-gradient-to-br from-amber-900/40 to-black rounded-2xl p-6 border border-amber-500/30 relative overflow-hidden shadow-lg">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-50"></div>
               <div className="flex justify-between items-end relative z-10">
                 <div>
                   <p className="text-[10px] text-amber-400 tracking-[0.2em] mb-1 uppercase">Distance</p>
                   <p className="text-6xl font-extrabold text-white tracking-tighter" style={{ fontFamily: '"Adobe Caslon Pro Bold", "Times New Roman", serif' }}>{daysLeft}</p>
                   <p className="text-xs text-gray-500 mt-1">Days To Go</p>
                 </div>
                 <div className="text-right">
                   <div className="flex items-center gap-2 justify-end text-amber-400"><Sun className="w-8 h-8"/><span className="text-2xl font-bold">24°</span></div>
                   <p className="text-[10px] text-gray-500 mt-1">Tokyo Live</p>
                 </div>
               </div>
            </div>

            <div className="bg-[#1a1a1a] rounded-2xl p-1 border border-white/5 relative overflow-hidden shadow-lg cursor-pointer group" onClick={() => setShowMapMenu(true)}>
               <div className="p-3 flex justify-between items-center">
                 <span className="text-sm font-bold text-gray-300 flex items-center gap-2"><MapIcon className="w-4 h-4 text-amber-500"/> 熱門景點地圖</span>
                 <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-amber-400 transition-colors" />
               </div>
               <div className="w-full h-32 bg-[#222] rounded-b-xl z-0 grayscale-[50%] contrast-[1.1] flex items-center justify-center bg-[url('https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Skyscrapers_of_Shinjuku_2009_January.jpg/640px-Skyscrapers_of_Shinjuku_2009_January.jpg')] bg-cover bg-center">
                 <div className="bg-black/60 p-2 rounded-full border border-white/20 backdrop-blur-sm"><MapIcon className="w-6 h-6 text-white"/></div>
               </div>
            </div>

            <TripChecklist checklist={checklist} setChecklist={updateChecklist} />
            <TravelLog memoList={homeMemo} onUpdate={updateHomeMemoList} />
            
            <div className="bg-[#1a1a1a] p-4 rounded-2xl border border-white/5">
               <div className="flex justify-between items-center mb-2">
                 <h3 className="text-xs text-gray-400 flex items-center gap-1"><RefreshCw className="w-3 h-3"/> 快速換算</h3>
                 <button onClick={() => setConvDir(convDir==='JPY_TWD'?'TWD_JPY':'JPY_TWD')} className="text-xs text-amber-400 font-bold bg-amber-900/20 px-2 py-1 rounded">{convDir==='JPY_TWD'?'JPY → TWD':'TWD → JPY'}</button>
               </div>
               <div className="flex gap-2 items-center">
                 <input type="number" placeholder="輸入金額" value={convAmount} onChange={e=>setConvAmount(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl p-2 text-white outline-none focus:border-amber-500"/>
                 <ArrowLeftRight className="w-4 h-4 text-gray-500"/>
                 <div className="w-full bg-black/20 rounded-xl p-2 text-right text-amber-400 font-mono font-bold">
                   {convAmount ? (convDir==='JPY_TWD' ? (convAmount*rate).toFixed(0) : (convAmount/rate).toFixed(0)) : '0'}
                 </div>
               </div>
               <p className="text-[9px] text-gray-600 mt-1 text-right">Rate: {rate}</p>
            </div>
            
            <WeatherForecast />
          </div>
        )}

        {/* === INFO === */}
        {activeTab === 'info' && (
          <div className="p-6 max-w-md mx-auto min-h-full pb-24 space-y-8 pt-8">
            <h1 className="text-2xl font-bold text-white">Trip Info</h1>
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-400 flex items-center gap-2 mb-2"><Plane className="w-4 h-4"/> 航班資訊</h3>
              <FlightTicket type="dep" code="CI100" date="2026-09-22" time="08:55" route="TPE -> NRT" baggage="23kg x 1" />
              <FlightTicket type="arr" code="CI105" date="2026-09-27" time="17:55" route="NRT -> TPE" baggage="23kg x 2" />
            </div>
            <div>
               <h3 className="text-sm font-bold text-gray-400 mb-4 flex items-center gap-2"><Bed className="w-4 h-4"/> 住宿飯店</h3>
               <div className="bg-[#1a1a1a] border border-white/5 p-5 rounded-2xl">
                 <p className="font-bold text-lg mb-1 text-white">APA Hotel TKP Nippori</p>
                 <p className="text-xs text-gray-400 mb-4">東京都荒川區東日暮里 5-52-9</p>
                 <button onClick={() => openMap('APA Hotel TKP Nippori-ekimae')} className="text-xs bg-white/5 border border-white/10 px-4 py-2 rounded-lg hover:bg-white/10 text-gray-300 w-full transition">查看地圖</button>
               </div>
            </div>
            <div className="space-y-4">
               <h3 className="text-sm font-bold text-gray-400 flex items-center gap-2"><Phone className="w-4 h-4"/> 緊急聯絡</h3>
               {contacts.map(c => (
                 <div key={c.id} className="bg-red-950/10 border border-red-500/20 p-4 rounded-xl flex justify-between items-center group">
                    <div><p className="font-bold text-red-400">{c.name}</p><p className="text-lg font-mono font-bold text-red-200">{c.phone}</p></div>
                    <div className="flex gap-2">
                      <button onClick={()=>openEditContact(c)}><Edit2 className="w-4 h-4 text-gray-500 hover:text-white"/></button>
                      <button onClick={()=>genericDelete(contacts, setContacts, 'jp_contacts_offline', c.id)}><Trash2 className="w-4 h-4 text-gray-600 hover:text-red-400"/></button>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        )}

        {/* === DAILY PLAN === */}
        {activeTab.startsWith('day') && currentDayData && (
          <div className="p-6 max-w-md mx-auto min-h-full pb-32 pt-8">
             <div className="mb-6 flex items-start justify-between">
               <div className="flex-1">
                 <div className="flex items-center gap-2 mb-2">
                   <span className="text-amber-400 text-xs font-bold tracking-widest border border-amber-500/30 px-2 py-0.5 rounded bg-amber-950/30">{currentDayData.fullDate}</span>
                 </div>
                 <input value={currentDayData.title} onChange={(e) => updateDayTitle(e.target.value)} className="text-3xl font-bold text-white bg-transparent border-b border-transparent hover:border-gray-700 focus:border-amber-500 focus:outline-none w-full pb-1 transition-colors" />
                 <p className="text-sm text-gray-500 mt-2">{currentDayData.desc}</p>
               </div>
               <TimeDisplay />
             </div>

             <div className="flex overflow-x-auto gap-2 pb-4 mb-4 no-scrollbar">
                {days.map((day, idx) => (
                  <button key={day.id} onClick={() => setActiveTab(`day${idx}`)} className={`flex-shrink-0 w-12 h-16 rounded-xl flex flex-col items-center justify-center border transition-all ${activeTab===`day${idx}`?'bg-amber-500 text-black border-amber-500':'bg-[#1a1a1a] text-gray-500 border-white/5'}`}>
                    <span className="text-[10px] font-bold">{day.date.split('/')[1]}</span>
                    <span className="text-xs">{day.date.split('/')[0]}</span>
                  </button>
                ))}
             </div>

             <GuideTipCard events={currentDayData.events} />
             <TravelLog memoList={currentDayData.memo} onUpdate={updateDayMemoList} />

             <div className="relative space-y-6 mt-8 pl-2">
               <div className="absolute left-[15px] top-4 bottom-0 w-[2px] border-l-2 border-dashed border-gray-800"></div>
               {currentDayData.events.map((event, idx) => {
                 let cardStyle = 'bg-[#1a1a1a] border-white/5'; let iconColor = 'text-gray-400'; let timeColor = 'text-gray-500'; let iconBg = 'bg-gray-800';
                 if(event.type === 'transport') { cardStyle = 'bg-blue-950/20 border-blue-500/20'; iconColor = 'text-blue-400'; timeColor = 'text-blue-400'; iconBg = 'bg-blue-900'; }
                 if(event.type === 'food') { cardStyle = 'bg-orange-950/20 border-orange-500/20'; iconColor = 'text-orange-400'; timeColor = 'text-orange-400'; iconBg = 'bg-orange-900'; }
                 if(event.type === 'spot') { cardStyle = 'bg-purple-950/20 border-purple-500/20'; iconColor = 'text-purple-400'; timeColor = 'text-purple-400'; iconBg = 'bg-purple-900'; }
                 if(event.type === 'default') { cardStyle = 'bg-emerald-950/20 border-emerald-500/20'; iconColor = 'text-emerald-400'; timeColor = 'text-emerald-400'; iconBg = 'bg-emerald-900'; }

                 return (
                   <React.Fragment key={event.id}>
                     <div className="relative pl-10 group">
                        <div className={`absolute left-2.5 top-2 w-3 h-3 rounded-full ${iconBg} border-2 border-[#0f0f0f] flex items-center justify-center z-10 ring-2 ring-[#1a1a1a]`}><div className={`w-1.5 h-1.5 rounded-full ${iconColor.replace('text','bg')}`}></div></div>
                        <div className={`rounded-2xl p-4 border backdrop-blur-sm transition-all hover:bg-white/5 ${cardStyle}`}>
                           <div className="flex justify-between items-start mb-2">
                              <div><span className={`font-mono text-xl font-bold ${timeColor}`}>{event.time}</span><span className={`ml-2 text-[10px] uppercase border px-1.5 py-0.5 rounded font-bold ${timeColor.replace('text','border')} ${timeColor}`}>{event.type === 'default' ? '預設' : event.type}</span></div>
                              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity"><button onClick={() => openEditEvent(event)}><Edit2 className="w-4 h-4 text-gray-500 hover:text-white"/></button><button onClick={() => deleteEvent(event.id)}><Trash2 className="w-4 h-4 text-gray-500 hover:text-red-400"/></button></div>
                           </div>
                           <h3 className="text-lg font-bold text-white mb-2">{event.title}</h3>
                           <div className="text-sm text-gray-400 mb-4 block leading-relaxed"><SmartGuideText text={event.note} /></div>
                           <button onClick={() => openMap(event.address || event.title)} className="flex items-center gap-2 text-xs text-gray-500 hover:text-white transition-colors bg-black/20 w-full justify-center py-2 rounded-lg hover:bg-white/10"><Navigation className="w-3 h-3" /> {event.address || '導航至目的地'}</button>
                        </div>
                     </div>
                     {idx < currentDayData.events.length - 1 && (
                       <div className="pl-10 relative h-12">
                         <div className="absolute left-[15px] top-0 bottom-0 w-[2px] border-l-2 border-dashed border-gray-800"></div>
                         {(() => {
                           const t1 = event.time.split(':').map(Number);
                           const t2 = currentDayData.events[idx+1].time.split(':').map(Number);
                           const diff = (t2[0]*60+t2[1]) - (t1[0]*60+t1[1]);
                           if(diff > 0) return (<div className="absolute top-1/2 left-10 -translate-y-1/2 flex items-center gap-2 text-[10px] text-gray-500 bg-[#1a1a1a] px-2 py-1 rounded-full border border-white/5">{diff > 20 ? <Train className="w-3 h-3 text-blue-400"/> : <Footprints className="w-3 h-3 text-gray-400"/>}<span>約 {Math.floor(diff/60) > 0 ? `${Math.floor(diff/60)}h ` : ''}{diff%60}m</span></div>);
                         })()}
                       </div>
                     )}
                   </React.Fragment>
                 );
               })}
             </div>
             
             <div className="mt-8 space-y-3">
               <button onClick={() => { setEventForm({time:'',title:'',type:'spot',note:'',address:''}); setModalMode('add_event'); }} className="w-full bg-white/10 backdrop-blur-md border border-white/30 py-4 rounded-2xl text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-white/20 transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)] relative overflow-hidden group"><div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div><Plus className="w-5 h-5" /> 新增行程</button>
               <div className="grid grid-cols-2 gap-3">
                 <button onClick={planDailyRoute} className="bg-blue-900/40 border border-blue-500/40 py-3 rounded-2xl text-blue-300 text-xs font-bold flex items-center justify-center gap-2 hover:bg-blue-900/60 transition-colors"><Route className="w-4 h-4" /> 行程導航</button>
                 <div className="bg-[#1a1a1a] border border-white/10 py-3 rounded-2xl text-gray-400 text-xs font-bold flex items-center justify-center gap-2"><Clock className="w-4 h-4" /> {currentDayData.events.length > 1 ? `預計 ${currentDayData.events[0].time} - ${currentDayData.events[currentDayData.events.length-1].time}` : '計算中...'}</div>
               </div>
             </div>
          </div>
        )}

        {/* === WALLET === */}
        {activeTab === 'wallet' && (
          <div className="p-6 max-w-md mx-auto min-h-full pb-24 pt-8">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold text-white">Wallet</h1>
              <div className="flex bg-[#1a1a1a] rounded-lg p-1 border border-white/10">
                <button onClick={()=>setDisplayCurrency('JPY')} className={`px-3 py-1 text-xs rounded-md font-bold transition-all ${displayCurrency==='JPY'?'bg-amber-500 text-black':'text-gray-500'}`}>JPY</button>
                <button onClick={()=>setDisplayCurrency('TWD')} className={`px-3 py-1 text-xs rounded-md font-bold transition-all ${displayCurrency==='TWD'?'bg-amber-500 text-black':'text-gray-500'}`}>TWD</button>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-gray-800 to-black border border-white/10 p-6 rounded-2xl mb-6 shadow-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10"><Wallet className="w-24 h-24 text-white"/></div>
               <p className="text-xs text-gray-500 mb-2 uppercase tracking-widest">Total Expenses</p>
               <div className="text-4xl font-mono font-bold text-white mb-1">
                 {displayCurrency === 'JPY' ? `¥${totalSpent.toLocaleString()}` : `NT$${Math.round(totalSpent * rate).toLocaleString()}`}
               </div>
               <div className="text-sm font-bold text-amber-400 mb-4 font-mono">
                 {displayCurrency === 'JPY' ? `≈ NT$ ${Math.round(totalSpent * rate).toLocaleString()}` : `≈ ¥${totalSpent.toLocaleString()}`}
               </div>
               
               <div className="grid grid-cols-2 gap-4 mb-4 mt-4">
                 <div className="bg-white/5 p-3 rounded-xl border border-white/5"><p className="text-xs text-gray-500 mb-1">我的花費</p><p className="font-mono font-bold text-blue-400">
                   {displayCurrency === 'JPY' ? `¥${paidByMe.toLocaleString()}` : `NT$${Math.round(paidByMe * rate).toLocaleString()}`}
                 </p></div>
                 <div className="bg-white/5 p-3 rounded-xl border border-white/5"><p className="text-xs text-gray-500 mb-1">旅伴花費</p><p className="font-mono font-bold text-pink-400">
                   {displayCurrency === 'JPY' ? `¥${paidByPartner.toLocaleString()}` : `NT$${Math.round(paidByPartner * rate).toLocaleString()}`}
                 </p></div>
               </div>
               <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                 <div className="flex items-center gap-2 text-sm text-gray-400"><span className="bg-gray-700 px-2 py-0.5 rounded text-xs text-white">{splitDiff>0?'伴':'我'}</span><ArrowLeftRight className="w-3 h-3"/><span className="bg-amber-500 text-black px-2 py-0.5 rounded text-xs font-bold">{splitDiff>0?'我':'伴'}</span></div>
                 <span className="text-amber-400 font-bold font-mono">
                   {displayCurrency === 'JPY' ? `¥ ${Math.abs(splitDiff).toLocaleString()}` : `NT$ ${Math.round(Math.abs(splitDiff) * rate).toLocaleString()}`}
                 </span>
               </div>
            </div>

            <div className="flex justify-between items-center mb-4"><h3 className="text-sm font-bold text-gray-400">HISTORY</h3><button onClick={() => { setExpenseForm({date:'9/22',item:'',amount:'',currency: 'JPY', paidBy:'me',category:'food',paymentMethod:'cash',note:''}); setModalMode('add_expense'); }} className="text-xs bg-white text-black px-3 py-1.5 rounded-full font-bold">+ 記一筆</button></div>
            <div className="space-y-3">
              {expenses.map(exp => (
                <div key={exp.id} className="bg-[#1a1a1a] border border-white/5 p-4 rounded-xl relative group hover:bg-white/5 transition-colors">
                   <div className="absolute top-3 right-3 flex gap-2">
                      <button onClick={() => openEditExpense(exp)} className="text-gray-500 hover:text-white p-1"><Edit2 className="w-3.5 h-3.5"/></button>
                      <button onClick={() => {const n=[...expenses].filter(e=>e.id!==exp.id); setExpenses(n); saveData('jp_exp_offline', n, setExpenses)}} className="text-gray-600 hover:text-red-400 p-1"><Trash2 className="w-3.5 h-3.5"/></button>
                   </div>
                   <div className="flex items-center gap-3 pr-16">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs shrink-0 ${exp.method==='card'?'bg-blue-900 text-blue-300':exp.method==='suica'?'bg-green-900 text-green-300':'bg-orange-900 text-orange-300'}`}>{exp.method==='card'?<CreditCard className="w-4 h-4"/>:exp.method==='suica'?<Train className="w-4 h-4"/>:<Banknote className="w-4 h-4"/>}</div>
                      <div className="min-w-0"><div className="text-[10px] text-amber-500 font-bold mb-0.5">{exp.date}</div><div className="font-bold text-white text-sm truncate">{exp.item}</div><div className="text-[10px] text-gray-500 truncate">{exp.payer} 付款 • {exp.note}</div></div>
                   </div>
                   <div className="text-right mt-2"><span className="font-mono font-bold text-white block text-lg">{displayCurrency === 'JPY' ? `¥${exp.amountJPY.toLocaleString()}` : `NT$${Math.round(exp.amountJPY * rate).toLocaleString()}`}</span><span className="text-[10px] text-gray-500 font-mono block">{displayCurrency === 'JPY' ? `(NT$ ${Math.round(exp.amountJPY * rate).toLocaleString()})` : `(¥${exp.amountJPY.toLocaleString()})`}</span></div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} openMapMenu={() => setShowMapMenu(true)} />

      {/* === Modals === */}
      {showMapMenu && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[60] flex items-center justify-center p-6 animate-in fade-in">
          <div className="bg-[#1a1a1a] border border-white/10 w-full max-w-sm rounded-3xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2"><MapIcon className="w-5 h-5 text-amber-500"/> 熱門景點導航</h3>
              <button onClick={()=>setShowMapMenu(false)}><X className="w-6 h-6 text-gray-400 hover:text-white"/></button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {TOKYO_HOTSPOTS.map((spot, i) => (
                <button key={i} onClick={() => { openMap(spot.query); setShowMapMenu(false); }} className="bg-white/5 hover:bg-amber-500/20 border border-white/5 hover:border-amber-500/50 p-3 rounded-xl text-left transition-all group">
                  <div className="font-bold text-sm text-gray-200 group-hover:text-amber-400">{spot.name.split(' ')[0]}</div>
                  <div className="text-[10px] text-gray-500 group-hover:text-amber-500/70">{spot.name.split(' ')[1] || 'Tokyo'}</div>
                </button>
              ))}
            </div>
            <div className="relative">
              <input type="text" placeholder="搜尋其他地點..." onKeyDown={(e) => { if(e.key==='Enter') { openMap(e.target.value); setShowMapMenu(false); } }} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 pl-10 text-white outline-none focus:border-amber-500"/>
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3.5"/>
            </div>
          </div>
        </div>
      )}

      {modalMode && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-[#1a1a1a]/90 backdrop-blur-xl border border-white/10 w-full max-w-sm rounded-3xl p-6 shadow-2xl overflow-y-auto max-h-[90vh] ring-1 ring-white/10">
            <div className="flex justify-between items-center mb-6">
               <h3 className="text-xl font-bold text-white">{modalMode.includes('add')?'新增':'編輯'}{modalMode.includes('event')?'行程':'消費'}</h3>
               <button onClick={()=>setModalMode(null)}><X className="w-5 h-5 text-gray-400 hover:text-white"/></button>
            </div>

            {(modalMode === 'add_event' || modalMode === 'edit_event') && (
              <>
                <div className="space-y-4 mb-6">
                   <div className="grid grid-cols-3 gap-2"><input type="time" className="col-span-1 bg-black/40 border border-white/10 rounded-xl p-3 text-white text-center focus:border-amber-500 outline-none" value={eventForm.time} onChange={e=>setEventForm({...eventForm, time:e.target.value})}/><input placeholder="標題 (輸入美食名)" className="col-span-2 bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:border-amber-500 outline-none" value={eventForm.title} onChange={e=>handleInputChange('title', e.target.value)}/></div>
                   {recommendations.length > 0 && <div className="bg-black/60 border border-amber-500/30 rounded-xl p-2 max-h-32 overflow-y-auto"><p className="text-[10px] text-amber-400 mb-1 px-2">💡 智能推薦</p>{recommendations.map((rec, i) => (<div key={i} onClick={() => applyRecommendation(rec)} className="p-2 hover:bg-white/10 rounded-lg cursor-pointer text-sm border-b border-white/5 last:border-0 text-gray-300"><div className="font-bold text-white">{rec.name}</div><div className="text-[10px] text-gray-500 truncate">{rec.address}</div></div>))}</div>}
                   <div className="flex gap-2 flex-wrap">{['spot','food','transport','default'].map(t => (<button key={t} onClick={()=>setEventForm({...eventForm, type:t})} className={`flex-1 py-2 text-xs border rounded-lg transition-colors ${eventForm.type===t?'bg-white text-black border-white font-bold':'border-gray-700 text-gray-500 hover:bg-white/5'}`}>{t === 'default' ? '預設' : t}</button>))}</div>
                   <input placeholder="備註 (輸入'必吃'試試)" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:border-amber-500 outline-none" value={eventForm.note} onChange={e=>setEventForm({...eventForm, note:e.target.value})}/>
                   <input placeholder="地址" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:border-amber-500 outline-none" value={eventForm.address} onChange={e=>handleInputChange('address', e.target.value)}/>
                </div>
                <button onClick={handleEventSubmit} className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors shadow-lg">儲存行程</button>
              </>
            )}

            {(modalMode === 'add_expense' || modalMode === 'edit_expense') && (
              <>
                <div className="space-y-4 mb-6">
                   <div className="flex gap-2 bg-black/40 p-1 rounded-xl"><button onClick={()=>setExpenseForm({...expenseForm, paidBy:'me'})} className={`flex-1 py-2 rounded-lg text-sm transition-colors ${expenseForm.paidBy==='me'?'bg-gray-700 text-white':'text-gray-500'}`}>我付的</button><button onClick={()=>setExpenseForm({...expenseForm, paidBy:'partner'})} className={`flex-1 py-2 rounded-lg text-sm transition-colors ${expenseForm.paidBy==='partner'?'bg-gray-700 text-white':'text-gray-500'}`}>旅伴付的</button></div>
                   <div className="grid grid-cols-3 gap-2">{PAYMENT_METHODS.map(m => (<button key={m.id} onClick={()=>setExpenseForm({...expenseForm, paymentMethod:m.id})} className={`p-2 text-xs border rounded-xl flex flex-col items-center justify-center gap-1 transition-colors ${expenseForm.paymentMethod===m.id?'border-green-500 text-green-400 bg-green-900/20':'border-gray-700 text-gray-500'}`}><m.icon className="w-4 h-4"/> {m.label}</button>))}</div>
                   <div className="grid grid-cols-3 gap-2">{EXPENSE_CATS.slice(0,3).map(c => <button key={c.id} onClick={()=>setExpenseForm({...expenseForm, category:c.id})} className={`p-2 text-xs border rounded-xl flex items-center justify-center gap-1 ${expenseForm.category===c.id?'border-amber-500 text-amber-400':'border-gray-700 text-gray-500'}`}><c.icon className="w-3 h-3"/> {c.label}</button>)}</div>
                   <div className="grid grid-cols-3 gap-2">{EXPENSE_CATS.slice(3).map(c => <button key={c.id} onClick={()=>setExpenseForm({...expenseForm, category:c.id})} className={`p-2 text-xs border rounded-xl flex items-center justify-center gap-1 ${expenseForm.category===c.id?'border-amber-500 text-amber-400':'border-gray-700 text-gray-500'}`}><c.icon className="w-3 h-3"/> {c.label}</button>)}</div>
                   <div className="grid grid-cols-3 gap-2">
                     <select className="col-span-1 bg-black/40 border border-white/10 rounded-xl p-3 text-white text-sm outline-none" value={expenseForm.date} onChange={e=>setExpenseForm({...expenseForm, date:e.target.value})}>{days.map(d=><option key={d.id} value={d.date} className="bg-gray-900">{d.date}</option>)}</select>
                     <div className="col-span-2 relative">
                        <input type="number" placeholder="金額" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 pl-3 pr-16 text-white outline-none focus:border-amber-500" value={expenseForm.amount} onChange={e=>setExpenseForm({...expenseForm, amount:e.target.value})}/>
                        <div className="absolute right-1 top-1 flex bg-black/20 rounded-lg p-0.5 border border-white/5">
                           <button onClick={()=>setExpenseForm({...expenseForm, currency: 'JPY'})} className={`px-2 py-1.5 text-xs rounded-md font-bold transition-all ${expenseForm.currency==='JPY'?'bg-amber-500 text-black':'text-gray-500'}`}>JPY</button>
                           <button onClick={()=>setExpenseForm({...expenseForm, currency: 'TWD'})} className={`px-2 py-1.5 text-xs rounded-md font-bold transition-all ${expenseForm.currency==='TWD'?'bg-amber-500 text-black':'text-gray-500'}`}>TWD</button>
                        </div>
                     </div>
                   </div>
                   <input placeholder="項目" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-amber-500" value={expenseForm.item} onChange={e=>setExpenseForm({...expenseForm, item:e.target.value})}/>
                   <input placeholder="備註 (選填)" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-amber-500" value={expenseForm.note} onChange={e=>setExpenseForm({...expenseForm, note:e.target.value})}/>
                </div>
                <button onClick={handleExpenseSubmit} className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors shadow-lg">儲存消費</button>
              </>
            )}

            {(modalMode === 'add_contact' || modalMode === 'edit_contact') && (
              <>
                <div className="space-y-3 mb-6">
                   <input placeholder="名稱" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-amber-500" value={contactForm.name} onChange={e=>setContactForm({...contactForm, name:e.target.value})}/>
                   <input placeholder="電話" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-amber-500" value={contactForm.phone} onChange={e=>setContactForm({...contactForm, phone:e.target.value})}/>
                   <input placeholder="備註" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white outline-none focus:border-amber-500" value={contactForm.note} onChange={e=>setContactForm({...contactForm, note:e.target.value})}/>
                </div>
                <button onClick={handleContactSubmit} className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors shadow-lg">儲存聯絡人</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}