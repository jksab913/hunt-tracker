import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Play, Pause, RotateCcw, Swords, Coins, FlaskConical, X, Edit3, Check, TrendingUp, Clock } from 'lucide-react';

const STORAGE_KEY = 'hunt-tracker-data';

export default function App() {
  const [characters, setCharacters] = useState([]);
  const [activeCharId, setActiveCharId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(null);
  const [tempName, setTempName] = useState('');
  const [addingItem, setAddingItem] = useState(null);
  const [newItemName, setNewItemName] = useState('');
  const [confirmDialog, setConfirmDialog] = useState(null);
  const intervalRef = useRef(null);

  // localStorage에서 데이터 불러오기
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        const migrated = (data.characters || []).map(c => ({
          ...c,
          potions: (c.potions || []).map(p => ({ ...p, price: p.price ?? 0 })),
          hasBeenRun: c.hasBeenRun ?? false,
        }));
        setCharacters(migrated);
        setActiveCharId(data.activeCharId || null);
      }
    } catch (e) {
      console.error('Failed to load data', e);
    }
    setLoading(false);
  }, []);

  // localStorage에 자동 저장
  useEffect(() => {
    if (loading) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ characters, activeCharId }));
    } catch (e) {
      console.error('Failed to save data', e);
    }
  }, [characters, activeCharId, loading]);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCharacters(prev => {
        const hasRunning = prev.some(c => c.isRunning);
        if (!hasRunning) return prev;
        return prev.map(c => {
          if (!c.isRunning) return c;
          return { ...c, elapsedMs: Date.now() - c.startedAt + c.accumulatedMs };
        });
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const addCharacter = () => {
    const newChar = {
      id: Date.now().toString(),
      name: `캐릭터 ${characters.length + 1}`,
      potions: [],
      resources: [],
      isRunning: false,
      startedAt: null,
      accumulatedMs: 0,
      elapsedMs: 0,
      hasBeenRun: false,
    };
    setCharacters([...characters, newChar]);
    setActiveCharId(newChar.id);
  };

  const deleteCharacter = (id) => {
    setConfirmDialog({
      message: '이 캐릭터를 삭제할까요?',
      onConfirm: () => {
        const next = characters.filter(c => c.id !== id);
        setCharacters(next);
        if (activeCharId === id) setActiveCharId(next[0]?.id || null);
        setConfirmDialog(null);
      }
    });
  };

  const updateChar = (id, updates) => {
    setCharacters(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const saveName = (id) => {
    if (tempName.trim()) updateChar(id, { name: tempName.trim() });
    setEditingName(null);
    setTempName('');
  };

  const openAddItem = (charId, type) => {
    setAddingItem({ charId, type });
    setNewItemName('');
  };

  const confirmAddItem = () => {
    if (!addingItem || !newItemName.trim()) return;
    const char = characters.find(c => c.id === addingItem.charId);
    if (!char) return;
    const newItem = addingItem.type === 'potion'
      ? { id: Date.now().toString(), name: newItemName.trim(), start: 0, end: 0, price: 0 }
      : { id: Date.now().toString(), name: newItemName.trim(), start: 0, end: 0 };
    const key = addingItem.type === 'potion' ? 'potions' : 'resources';
    updateChar(addingItem.charId, { [key]: [...char[key], newItem] });
    setAddingItem(null);
    setNewItemName('');
  };

  const removeItem = (charId, type, itemId) => {
    const char = characters.find(c => c.id === charId);
    if (!char) return;
    const key = type === 'potion' ? 'potions' : 'resources';
    updateChar(charId, { [key]: char[key].filter(i => i.id !== itemId) });
  };

  const updateItem = (charId, type, itemId, field, value) => {
    const char = characters.find(c => c.id === charId);
    if (!char) return;
    const key = type === 'potion' ? 'potions' : 'resources';
    const num = value === '' ? 0 : parseInt(value, 10);
    if (isNaN(num)) return;
    updateChar(charId, { [key]: char[key].map(i => i.id === itemId ? { ...i, [field]: num } : i) });
  };

  const startTimer = (id) => updateChar(id, { isRunning: true, startedAt: Date.now(), hasBeenRun: true });

  const pauseTimer = (id) => {
    const char = characters.find(c => c.id === id);
    if (!char) return;
    const newAccum = Date.now() - char.startedAt + char.accumulatedMs;
    updateChar(id, { isRunning: false, accumulatedMs: newAccum, elapsedMs: newAccum, startedAt: null });
  };

  const resetTimer = (id) => {
    setConfirmDialog({
      message: '타이머와 입력값을 모두 초기화할까요? (물약 가격은 유지됩니다)',
      onConfirm: () => {
        const char = characters.find(c => c.id === id);
        if (!char) {
          setConfirmDialog(null);
          return;
        }
        updateChar(id, {
          isRunning: false, startedAt: null, accumulatedMs: 0, elapsedMs: 0, hasBeenRun: false,
          potions: char.potions.map(i => ({ ...i, start: 0, end: 0 })),
          resources: char.resources.map(i => ({ ...i, start: 0, end: 0 })),
        });
        setConfirmDialog(null);
      }
    });
  };

  const formatTime = (ms) => {
    const totalSec = Math.floor(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const formatRemaining = (ms) => {
    if (ms <= 0) return '0분';
    const totalSec = Math.floor(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    if (h > 0) return `${h}시간 ${m}분`;
    if (m > 0) return `${m}분`;
    return '1분 미만';
  };

  const calcPerHour = (start, end, elapsedMs) => {
    if (elapsedMs <= 0) return null;
    return (start - end) / (elapsedMs / 3600000);
  };

  const calcGainPerHour = (start, end, elapsedMs) => {
    if (elapsedMs <= 0) return null;
    return (end - start) / (elapsedMs / 3600000);
  };

  const calcRemainingHuntMs = (item, char) => {
    if (char.isRunning) return null;
    if (!char.hasBeenRun) return null;
    if (char.elapsedMs <= 0) return null;
    const used = item.start - item.end;
    if (used <= 0) return null;
    const currentAmount = item.end;
    if (currentAmount <= 0) return null;
    const consumePerMs = used / char.elapsedMs;
    if (consumePerMs <= 0) return null;
    return currentAmount / consumePerMs;
  };

  const formatNumber = (n) => {
    if (n === null) return '-';
    return (Math.round(n * 10) / 10).toLocaleString('ko-KR');
  };

  const activeChar = characters.find(c => c.id === activeCharId);
  const showPerHour = activeChar && !activeChar.isRunning && activeChar.hasBeenRun && activeChar.elapsedMs > 0;
  const totalPotionCost = activeChar
    ? activeChar.potions.reduce((sum, p) => sum + (p.start - p.end) * (p.price || 0), 0)
    : 0;

  if (loading) {
    return <div className="min-h-screen bg-zinc-950 flex items-center justify-center"><div className="text-amber-500">불러오는 중...</div></div>;
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="bg-parchment min-h-screen">
        <header className="border-b border-amber-900/40 px-6 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Swords className="text-amber-500" size={28} />
              <div>
                <h1 className="font-display text-2xl font-bold text-amber-400">HUNT LOGBOOK</h1>
                <p className="text-xs text-zinc-500 font-mono-c">사냥 효율 추적기</p>
              </div>
            </div>
            <button onClick={addCharacter} className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold rounded font-mono-c text-sm">
              <Plus size={16} /> 캐릭터 추가
            </button>
          </div>
        </header>

        <div className="max-w-6xl mx-auto p-6">
          {characters.length === 0 ? (
            <div className="text-center py-20">
              <Swords className="mx-auto text-zinc-700 mb-4" size={64} />
              <p className="text-zinc-500 font-mono-c mb-4">아직 등록된 캐릭터가 없습니다</p>
              <button onClick={addCharacter} className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold rounded font-mono-c">
                첫 캐릭터 추가하기
              </button>
            </div>
          ) : (
            <>
              <div className="flex gap-2 mb-6 flex-wrap">
                {characters.map(char => (
                  <button key={char.id} onClick={() => setActiveCharId(char.id)}
                    className={`px-4 py-2 rounded font-mono-c text-sm flex items-center gap-2 ${activeCharId === char.id ? 'bg-amber-600 text-zinc-950 font-bold' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 border border-zinc-800'}`}>
                    {char.isRunning && <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />}
                    {char.name}
                  </button>
                ))}
              </div>

              {activeChar && (
                <div className={`bg-zinc-900/60 border border-amber-900/40 rounded-lg p-6 ${activeChar.isRunning ? 'running' : ''}`}>
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-800">
                    {editingName === activeChar.id ? (
                      <div className="flex items-center gap-2 flex-1">
                        <input value={tempName} onChange={(e) => setTempName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && saveName(activeChar.id)} autoFocus
                          className="bg-zinc-800 border border-amber-700 rounded px-3 py-1 text-amber-300 font-display text-xl outline-none" />
                        <button onClick={() => saveName(activeChar.id)} className="text-green-400 hover:text-green-300"><Check size={20} /></button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <h2 className="font-display text-2xl text-amber-300">{activeChar.name}</h2>
                        <button onClick={() => { setEditingName(activeChar.id); setTempName(activeChar.name); }} className="text-zinc-500 hover:text-amber-400"><Edit3 size={16} /></button>
                      </div>
                    )}
                    <button onClick={() => deleteCharacter(activeChar.id)} className="text-zinc-600 hover:text-red-400 p-2"><Trash2 size={18} /></button>
                  </div>

                  <div className="mb-6 text-center">
                    <div className="text-zinc-500 text-xs font-mono-c mb-2 tracking-widest">사냥 시간</div>
                    <div className={`font-mono-c text-6xl font-bold mb-4 ${activeChar.isRunning ? 'text-green-400' : 'text-amber-300'}`}>
                      {formatTime(activeChar.elapsedMs)}
                    </div>
                    <div className="flex justify-center gap-3">
                      {!activeChar.isRunning ? (
                        <button onClick={() => startTimer(activeChar.id)} className="flex items-center gap-2 px-6 py-2 bg-green-700 hover:bg-green-600 text-white font-bold rounded font-mono-c">
                          <Play size={16} /> 시작
                        </button>
                      ) : (
                        <button onClick={() => pauseTimer(activeChar.id)} className="flex items-center gap-2 px-6 py-2 bg-red-700 hover:bg-red-600 text-white font-bold rounded font-mono-c">
                          <Pause size={16} /> 일시정지
                        </button>
                      )}
                      <button onClick={() => resetTimer(activeChar.id)} className="flex items-center gap-2 px-6 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded font-mono-c">
                        <RotateCcw size={16} /> 초기화
                      </button>
                    </div>
                  </div>

                  {showPerHour && (() => {
                    const remainingItems = activeChar.potions
                      .map(p => ({ item: p, remainingMs: calcRemainingHuntMs(p, activeChar) }))
                      .filter(x => x.remainingMs !== null);
                    if (remainingItems.length === 0) return null;
                    const shortest = remainingItems.reduce((min, cur) =>
                      cur.remainingMs < min.remainingMs ? cur : min
                    );
                    return (
                      <div className="mb-6 bg-gradient-to-r from-blue-950/40 to-purple-950/40 border border-blue-800/40 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <Clock className="text-blue-400" size={20} />
                          <span className="font-display text-lg text-blue-300">예상 추가 사냥 시간</span>
                        </div>
                        <div className="space-y-2">
                          {remainingItems.map(({ item, remainingMs }) => (
                            <div key={item.id} className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0">
                              <span className="text-zinc-300 font-mono-c text-sm">{item.name} 기준</span>
                              <span className="font-mono-c text-lg font-bold text-blue-300">
                                +{formatRemaining(remainingMs)}
                              </span>
                            </div>
                          ))}
                        </div>
                        {remainingItems.length > 1 && (
                          <div className="mt-3 pt-3 border-t border-blue-800/40 flex items-center justify-between">
                            <span className="text-zinc-400 font-mono-c text-xs">⚠️ 가장 빨리 소진되는 물약 기준</span>
                            <span className="font-mono-c text-xl font-bold text-amber-300">
                              {formatRemaining(shortest.remainingMs)}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {showPerHour && (totalPotionCost !== 0 || activeChar.resources.length > 0) && (
                    <div className="mb-6 bg-gradient-to-r from-red-950/40 to-amber-950/40 border border-amber-800/40 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingUp className="text-amber-400" size={20} />
                        <span className="font-display text-lg text-amber-300">사냥 결산</span>
                      </div>

                      {totalPotionCost !== 0 && (
                        <div className="flex items-center justify-between py-2 border-b border-zinc-800">
                          <div className="flex items-center gap-2">
                            <FlaskConical className={totalPotionCost > 0 ? "text-red-400" : "text-green-400"} size={16} />
                            <span className="text-zinc-300 font-mono-c text-sm">
                              {totalPotionCost > 0 ? '물약 총비용' : '물약 순이득 (획득)'}
                            </span>
                          </div>
                          <span className={`font-mono-c text-lg font-bold ${totalPotionCost > 0 ? 'text-red-300' : 'text-green-300'}`}>
                            {totalPotionCost > 0 ? '-' : '+'}{Math.abs(totalPotionCost).toLocaleString('ko-KR')}
                          </span>
                        </div>
                      )}

                      {activeChar.resources.map(res => {
                        const gained = res.end - res.start;
                        const netProfit = gained - totalPotionCost;
                        const isPositive = netProfit >= 0;
                        const netPerHour = activeChar.elapsedMs > 0
                          ? netProfit / (activeChar.elapsedMs / 3600000)
                          : null;
                        return (
                          <div key={res.id} className="py-3 border-b border-zinc-800 last:border-0">
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <Coins className="text-amber-400" size={16} />
                                <span className="text-zinc-300 font-mono-c text-sm">{res.name} 순수익</span>
                              </div>
                              <span className={`font-mono-c text-xl font-bold ${isPositive ? 'text-green-300' : 'text-red-300'}`}>
                                {isPositive ? '+' : ''}{netProfit.toLocaleString('ko-KR')}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-xs font-mono-c text-zinc-500 pl-6">
                              <span>
                                획득 {gained.toLocaleString('ko-KR')}
                                {totalPotionCost > 0 && ` - 물약 ${totalPotionCost.toLocaleString('ko-KR')}`}
                                {totalPotionCost < 0 && ` + 물약획득 ${Math.abs(totalPotionCost).toLocaleString('ko-KR')}`}
                              </span>
                              {netPerHour !== null && (
                                <span>시간당 <span className={isPositive ? 'text-green-300' : 'text-red-300'}>{formatNumber(netPerHour)}</span></span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-zinc-950/60 border border-red-900/30 rounded p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <FlaskConical className="text-red-400" size={20} />
                          <h3 className="font-display text-lg text-red-300">물약 (소비/획득)</h3>
                        </div>
                        <button onClick={() => openAddItem(activeChar.id, 'potion')} className="text-xs px-2 py-1 bg-red-900/40 hover:bg-red-800/60 text-red-200 rounded font-mono-c flex items-center gap-1">
                          <Plus size={12} /> 추가
                        </button>
                      </div>

                      {activeChar.potions.length === 0 ? (
                        <p className="text-zinc-600 text-xs font-mono-c text-center py-4">+ 추가 버튼으로 물약을 등록하세요</p>
                      ) : (
                        <div className="space-y-3">
                          {activeChar.potions.map(item => {
                            const change = item.start - item.end;
                            const perHour = calcPerHour(item.start, item.end, activeChar.elapsedMs);
                            const cost = change * (item.price || 0);
                            const remainingMs = calcRemainingHuntMs(item, activeChar);
                            return (
                              <div key={item.id} className="bg-zinc-900/60 border border-zinc-800 rounded p-3">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-zinc-200 font-mono-c text-sm">{item.name}</span>
                                  <button onClick={() => removeItem(activeChar.id, 'potion', item.id)} className="text-zinc-600 hover:text-red-400"><X size={14} /></button>
                                </div>
                                <div className="grid grid-cols-2 gap-2 mb-2">
                                  <div>
                                    <label className="text-xs text-zinc-500 font-mono-c">시작</label>
                                    <input type="number" value={item.start || ''} onChange={(e) => updateItem(activeChar.id, 'potion', item.id, 'start', e.target.value)}
                                      className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-zinc-200 text-sm font-mono-c outline-none focus:border-amber-700" placeholder="0" />
                                  </div>
                                  <div>
                                    <label className="text-xs text-zinc-500 font-mono-c">종료</label>
                                    <input type="number" value={item.end || ''} onChange={(e) => updateItem(activeChar.id, 'potion', item.id, 'end', e.target.value)}
                                      className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-zinc-200 text-sm font-mono-c outline-none focus:border-amber-700" placeholder="0" />
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <label className="text-xs text-zinc-500 font-mono-c">개당 가격</label>
                                  <input type="number" value={item.price || ''} onChange={(e) => updateItem(activeChar.id, 'potion', item.id, 'price', e.target.value)}
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-zinc-200 text-sm font-mono-c outline-none focus:border-amber-700" placeholder="0" />
                                </div>
                                <div className="flex flex-col gap-1 text-xs font-mono-c pt-2 border-t border-zinc-800">
                                  <div className="flex justify-between">
                                    <span className="text-zinc-500">
                                      {change >= 0 ? '사용: ' : '획득: '}
                                      <span className={change >= 0 ? 'text-red-300' : 'text-green-300'}>
                                        {Math.abs(change).toLocaleString('ko-KR')}
                                      </span>
                                    </span>
                                    {showPerHour && (
                                      <span className="text-zinc-500">시간당: <span className="text-amber-300 font-bold">{formatNumber(perHour)}</span></span>
                                    )}
                                  </div>
                                  {item.price > 0 && change !== 0 && (
                                    <div className="text-zinc-500">
                                      {cost >= 0 ? '비용: ' : '이득: '}
                                      <span className={cost >= 0 ? 'text-red-300 font-bold' : 'text-green-300 font-bold'}>
                                        {cost >= 0 ? '-' : '+'}{Math.abs(cost).toLocaleString('ko-KR')}
                                      </span>
                                    </div>
                                  )}
                                  {remainingMs !== null && (
                                    <div className="text-zinc-500 flex items-center gap-1">
                                      <Clock size={11} />
                                      추가 사냥 가능: <span className="text-blue-300 font-bold">{formatRemaining(remainingMs)}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="bg-zinc-950/60 border border-amber-900/30 rounded p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Coins className="text-amber-400" size={20} />
                          <h3 className="font-display text-lg text-amber-300">재화 (획득)</h3>
                        </div>
                        <button onClick={() => openAddItem(activeChar.id, 'resource')} className="text-xs px-2 py-1 bg-amber-900/40 hover:bg-amber-800/60 text-amber-200 rounded font-mono-c flex items-center gap-1">
                          <Plus size={12} /> 추가
                        </button>
                      </div>

                      {activeChar.resources.length === 0 ? (
                        <p className="text-zinc-600 text-xs font-mono-c text-center py-4">+ 추가 버튼으로 재화를 등록하세요</p>
                      ) : (
                        <div className="space-y-3">
                          {activeChar.resources.map(item => {
                            const gained = item.end - item.start;
                            const perHour = calcGainPerHour(item.start, item.end, activeChar.elapsedMs);
                            return (
                              <div key={item.id} className="bg-zinc-900/60 border border-zinc-800 rounded p-3">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-zinc-200 font-mono-c text-sm">{item.name}</span>
                                  <button onClick={() => removeItem(activeChar.id, 'resource', item.id)} className="text-zinc-600 hover:text-red-400"><X size={14} /></button>
                                </div>
                                <div className="grid grid-cols-2 gap-2 mb-2">
                                  <div>
                                    <label className="text-xs text-zinc-500 font-mono-c">시작</label>
                                    <input type="number" value={item.start || ''} onChange={(e) => updateItem(activeChar.id, 'resource', item.id, 'start', e.target.value)}
                                      className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-zinc-200 text-sm font-mono-c outline-none focus:border-amber-700" placeholder="0" />
                                  </div>
                                  <div>
                                    <label className="text-xs text-zinc-500 font-mono-c">종료</label>
                                    <input type="number" value={item.end || ''} onChange={(e) => updateItem(activeChar.id, 'resource', item.id, 'end', e.target.value)}
                                      className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-zinc-200 text-sm font-mono-c outline-none focus:border-amber-700" placeholder="0" />
                                  </div>
                                </div>
                                <div className="flex justify-between text-xs font-mono-c pt-2 border-t border-zinc-800">
                                  <span className="text-zinc-500">획득: <span className="text-green-300">{gained.toLocaleString('ko-KR')}</span></span>
                                  {showPerHour && (
                                    <span className="text-zinc-500">시간당: <span className="text-amber-300 font-bold">{formatNumber(perHour)}</span></span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {activeChar.isRunning && (
                    <div className="mt-4 text-center text-xs text-zinc-500 font-mono-c">
                      사냥 중... 일시정지 후 현재 수량을 '종료' 칸에 입력하면 추가 사냥 가능 시간이 계산됩니다
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          <footer className="mt-8 text-center text-xs text-zinc-700 font-mono-c">
            데이터는 브라우저에 자동 저장됩니다
          </footer>
        </div>

        {addingItem && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setAddingItem(null)}>
            <div className="bg-zinc-900 border border-amber-900/60 rounded-lg p-6 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
              <h3 className="font-display text-xl text-amber-300 mb-4">
                {addingItem.type === 'potion' ? '물약 추가' : '재화 추가'}
              </h3>
              <input
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') confirmAddItem();
                  if (e.key === 'Escape') setAddingItem(null);
                }}
                autoFocus
                placeholder={addingItem.type === 'potion' ? '예: HP물약, MP물약' : '예: 골드, 경험치'}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-zinc-100 font-mono-c outline-none focus:border-amber-600 mb-4"
              />
              <div className="flex gap-2 justify-end">
                <button onClick={() => setAddingItem(null)} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded font-mono-c text-sm">
                  취소
                </button>
                <button onClick={confirmAddItem} disabled={!newItemName.trim()}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-zinc-950 font-bold rounded font-mono-c text-sm">
                  추가
                </button>
              </div>
            </div>
          </div>
        )}

        {confirmDialog && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setConfirmDialog(null)}>
            <div className="bg-zinc-900 border border-amber-900/60 rounded-lg p-6 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
              <p className="text-zinc-200 font-mono-c mb-6">{confirmDialog.message}</p>
              <div className="flex gap-2 justify-end">
                <button onClick={() => setConfirmDialog(null)} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded font-mono-c text-sm">
                  취소
                </button>
                <button onClick={confirmDialog.onConfirm} className="px-4 py-2 bg-red-700 hover:bg-red-600 text-white font-bold rounded font-mono-c text-sm">
                  확인
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
