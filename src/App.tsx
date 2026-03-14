import React, { useState, useMemo, useEffect } from 'react';
import { Search, MapPin, Navigation, ArrowRight, ArrowLeft, QrCode, Info, ChevronRight, X, User, Map as MapIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ROOMS } from './constants';
import { Room, NavStep } from './types';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [destination, setDestination] = useState<Room | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const [showMap, setShowMap] = useState(false);

  // Filter rooms based on search
  const filteredRooms = useMemo(() => {
    if (!searchQuery) return [];
    return ROOMS.filter(room => 
      room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  // Generate navigation steps based on the map logic
  const navigationSteps = useMemo((): NavStep[] => {
    if (!destination) return [];

    const steps: NavStep[] = [
      { instruction: "Start at the Entry Point QR Place.", type: 'move' },
    ];

    // Define landmarks in order from bottom to top
    const lhsLandmarks = ['stair-1', '301', '306', '309', '310', '311', '312', '313', '314', 'stair-3', '317'];
    const rhsLandmarks = ['302', '303', '304', '305', 'washroom-girls', 'sitting-area', 'lobby-1', 'entry-point', 'lobby-2', 'washroom-boys', '316', '315', '318', '319'];

    const entryIndex = rhsLandmarks.indexOf('entry-point');
    const centralIndexLHS = lhsLandmarks.indexOf('312');

    if (destination.side === 'LHS') {
      steps.push({ instruction: "Face the Path Way. Room 312 is directly across from you.", type: 'turn' });
      
      const destIndex = lhsLandmarks.indexOf(destination.id);
      if (destIndex !== -1) {
        if (destIndex < centralIndexLHS) {
          // Destination is "below" 312
          steps.push({ instruction: "Turn LEFT and walk DOWN the Path Way.", type: 'move' });
          if (destIndex <= lhsLandmarks.indexOf('309')) {
            steps.push({ instruction: "Pass Room 311 and 310 on your right.", type: 'move', roomContext: '310' });
          }
        } else if (destIndex > centralIndexLHS) {
          // Destination is "above" 312
          steps.push({ instruction: "Turn RIGHT and walk UP the Path Way.", type: 'move' });
          if (destIndex >= lhsLandmarks.indexOf('314')) {
            steps.push({ instruction: "Pass Room 313 on your left.", type: 'move', roomContext: '313' });
          }
        } else {
          steps.push({ instruction: "Walk straight across. You are at Room 312.", type: 'arrive' });
          return steps;
        }
        
        steps.push({ instruction: `Your destination, ${destination.name}, is ahead on your LEFT.`, type: 'arrive' });
      }
    } else {
      // RHS Logic - Level by Level
      const destIndex = rhsLandmarks.indexOf(destination.id);
      
      if (destIndex > entryIndex) {
        // Going UP (towards 319)
        steps.push({ instruction: "Turn RIGHT and head towards Lobby 2.", type: 'turn' });
        
        // Checkpoints
        if (destIndex >= rhsLandmarks.indexOf('lobby-2')) {
          steps.push({ instruction: "Pass through Lobby 2.", type: 'move', roomContext: 'lobby-2' });
        }
        if (destIndex >= rhsLandmarks.indexOf('washroom-boys')) {
          steps.push({ instruction: "Continue past the Boys Washroom.", type: 'move', roomContext: 'washroom-boys' });
        }
        if (destIndex >= rhsLandmarks.indexOf('316')) {
          steps.push({ instruction: "Pass the Staff Room (316).", type: 'move', roomContext: '316' });
        }
        
        steps.push({ instruction: `You have reached ${destination.name} on your RIGHT.`, type: 'arrive' });
      } else if (destIndex < entryIndex) {
        // Going DOWN (towards 303)
        steps.push({ instruction: "Turn LEFT and head towards Lobby 1.", type: 'turn' });
        
        if (destIndex <= rhsLandmarks.indexOf('lobby-1')) {
          steps.push({ instruction: "Pass through Lobby 1.", type: 'move', roomContext: 'lobby-1' });
        }
        if (destIndex <= rhsLandmarks.indexOf('sitting-area')) {
          steps.push({ instruction: "Walk past the Sitting Area.", type: 'move', roomContext: 'sitting-area' });
        }
        if (destIndex <= rhsLandmarks.indexOf('washroom-girls')) {
          steps.push({ instruction: "Continue past the Girls Washroom.", type: 'move', roomContext: 'washroom-girls' });
        }
        
        steps.push({ instruction: `You have reached ${destination.name} on your RIGHT.`, type: 'arrive' });
      } else {
        steps.push({ instruction: "You are already at the Entry Point area.", type: 'arrive' });
      }
    }

    return steps;
  }, [destination]);

  const handleSelectDestination = (room: Room) => {
    setDestination(room);
    setSearchQuery('');
    setCurrentStepIndex(0);
  };

  const resetNav = () => {
    setDestination(null);
    setCurrentStepIndex(0);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A] font-sans">
      {/* Header */}
      <header className="bg-white border-b border-[#E5E5E0] px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-[#5A5A40] rounded-full flex items-center justify-center text-white">
            <Navigation size={20} />
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold tracking-tight uppercase">clf</h1>
            <p className="text-[10px] uppercase tracking-widest text-[#5A5A40] font-semibold">Connexity Location Finder</p>
          </div>
        </div>
        <button 
          onClick={() => setIsScanning(true)}
          className="p-2 hover:bg-[#F0F0E0] rounded-full transition-colors"
        >
          <QrCode size={24} />
        </button>
      </header>

      <main className="max-w-md mx-auto p-6 pb-24">
        {!destination ? (
          <div className="space-y-8">
            {/* Hero / Welcome */}
            <section className="text-center space-y-4 py-8">
              <h2 className="font-serif text-4xl leading-tight">Where would you like to go today?</h2>
              <p className="text-[#5A5A40] italic">Scan a QR code at any entry point or search for your destination.</p>
            </section>

            {/* Search Bar */}
            <div className="relative">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-[#5A5A40]">
                <Search size={20} />
              </div>
              <input
                type="text"
                placeholder="Search rooms, labs, or staff..."
                className="w-full bg-white border border-[#E5E5E0] rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-[#5A5A40] transition-all shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              
              {/* Search Results */}
              <AnimatePresence>
                {searchQuery && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white border border-[#E5E5E0] rounded-2xl shadow-xl overflow-hidden z-40"
                  >
                    {filteredRooms.length > 0 ? (
                      <div className="max-h-64 overflow-y-auto">
                        {filteredRooms.map(room => (
                          <button
                            key={room.id}
                            onClick={() => handleSelectDestination(room)}
                            className="w-full px-4 py-3 flex items-center gap-3 hover:bg-[#F5F5F0] transition-colors border-b border-[#F0F0E0] last:border-0"
                          >
                            <div className="w-8 h-8 rounded-lg bg-[#F0F0E0] flex items-center justify-center text-[#5A5A40]">
                              <MapPin size={16} />
                            </div>
                            <div className="text-left">
                              <p className="font-medium">{room.name}</p>
                              <p className="text-xs text-[#5A5A40] uppercase tracking-wider">{room.type} • {room.side}</p>
                            </div>
                            <ChevronRight size={16} className="ml-auto text-[#5A5A40]" />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-[#5A5A40]">
                        <p>No rooms found matching "{searchQuery}"</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-2 gap-4">
              <QuickLink icon={<User size={18} />} label="Staff Rooms" onClick={() => setSearchQuery('Staff')} />
              <QuickLink icon={<Info size={18} />} label="Washrooms" onClick={() => setSearchQuery('Washroom')} />
              <QuickLink icon={<MapIcon size={18} />} label="Labs" onClick={() => setSearchQuery('Lab')} />
              <QuickLink icon={<Navigation size={18} />} label="Lobby Areas" onClick={() => setSearchQuery('Lobby')} />
            </div>
          </div>
        ) : (
          /* Navigation View */
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <button 
                onClick={resetNav}
                className="flex items-center gap-1 text-[#5A5A40] hover:text-[#1A1A1A] transition-colors"
              >
                <ArrowLeft size={18} />
                <span className="text-sm font-medium">Cancel</span>
              </button>
              <div className="bg-[#5A5A40] text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                Navigating
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E5E5E0] space-y-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xs uppercase tracking-widest text-[#5A5A40] font-bold mb-1">Destination</h3>
                  <p className="font-serif text-2xl font-bold">{destination.name}</p>
                </div>
                <div className="w-12 h-12 bg-[#F5F5F0] rounded-2xl flex items-center justify-center text-[#5A5A40]">
                  <MapPin size={24} />
                </div>
              </div>

              {/* Progress Bar */}
              <div className="h-1.5 w-full bg-[#F0F0E0] rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-[#5A5A40]"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentStepIndex + 1) / navigationSteps.length) * 100}%` }}
                />
              </div>

              {/* Current Step */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStepIndex}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="min-h-[120px] flex flex-col justify-center"
                >
                  <p className="text-xl leading-relaxed font-medium">
                    {navigationSteps[currentStepIndex].instruction}
                  </p>
                  {navigationSteps[currentStepIndex].roomContext && (
                    <p className="text-sm text-[#5A5A40] mt-2 italic">
                      Context: Passing {ROOMS.find(r => r.id === navigationSteps[currentStepIndex].roomContext)?.name}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Navigation Controls */}
              <div className="flex gap-3">
                <button
                  disabled={currentStepIndex === 0}
                  onClick={() => setCurrentStepIndex(prev => prev - 1)}
                  className="flex-1 py-4 rounded-2xl border border-[#E5E5E0] font-bold text-[#5A5A40] disabled:opacity-30 transition-all hover:bg-[#F5F5F0]"
                >
                  Previous
                </button>
                <button
                  onClick={() => {
                    if (currentStepIndex < navigationSteps.length - 1) {
                      setCurrentStepIndex(prev => prev + 1);
                    } else {
                      resetNav();
                    }
                  }}
                  className="flex-[2] py-4 rounded-2xl bg-[#5A5A40] text-white font-bold flex items-center justify-center gap-2 hover:bg-[#4A4A30] transition-all shadow-md"
                >
                  {currentStepIndex < navigationSteps.length - 1 ? (
                    <>Next Step <ArrowRight size={18} /></>
                  ) : (
                    "Finish"
                  )}
                </button>
              </div>
            </div>

            {/* Mini Map Toggle */}
            <button 
              onClick={() => setShowMap(true)}
              className="w-full bg-white border border-[#E5E5E0] py-4 rounded-2xl flex items-center justify-center gap-2 text-[#5A5A40] font-medium hover:bg-[#F5F5F0] transition-colors"
            >
              <MapIcon size={18} />
              View Floor Map
            </button>
          </div>
        )}
      </main>

      {/* QR Scanner Modal (Simulated) */}
      <AnimatePresence>
        {isScanning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center p-6 text-white"
          >
            <button 
              onClick={() => setIsScanning(false)}
              className="absolute top-8 right-8 p-2 bg-white/10 rounded-full"
            >
              <X size={24} />
            </button>
            <div className="w-64 h-64 border-2 border-white/30 rounded-3xl relative overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#5A5A40]/30 to-transparent animate-scan" />
              <QrCode size={120} className="opacity-50" />
            </div>
            <div className="mt-8 text-center space-y-2">
              <h3 className="text-xl font-bold">Scanning QR Code</h3>
              <p className="text-white/60">Point your camera at the entry point QR</p>
            </div>
            <button 
              onClick={() => {
                setIsScanning(false);
                // Simulate finding a location
              }}
              className="mt-12 px-8 py-3 bg-white text-black rounded-full font-bold"
            >
              Simulate Scan
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floor Map Modal */}
      <AnimatePresence>
        {showMap && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-[100] bg-white flex flex-col"
          >
            <header className="px-6 py-4 border-b border-[#E5E5E0] flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold">Floor Map</h3>
              <button onClick={() => setShowMap(false)} className="p-2 hover:bg-[#F5F5F0] rounded-full">
                <X size={24} />
              </button>
            </header>
            <div className="flex-1 overflow-auto p-6 bg-[#F5F5F0]">
              <div className="bg-white border border-[#E5E5E0] rounded-3xl p-4 shadow-sm min-w-[600px] aspect-[3/4] relative">
                {/* SVG Map Representation */}
                <svg viewBox="0 0 300 400" className="w-full h-full">
                  {/* Central Path */}
                  <rect x="120" y="20" width="60" height="360" fill="#F5F5F0" stroke="#E5E5E0" />
                  <text x="150" y="200" textAnchor="middle" transform="rotate(-90 150 200)" fontSize="12" fill="#5A5A40" fontWeight="bold">PATH WAY</text>
                  
                  {/* LHS Rooms */}
                  <RoomRect x={20} y={20} w={90} h={40} label="317" />
                  <RoomRect x={20} y={70} w={90} h={60} label="314" />
                  <RoomRect x={20} y={140} w={50} h={40} label="313" />
                  <RoomRect x={20} y={190} w={90} h={50} label="312" />
                  <RoomRect x={20} y={250} w={90} h={50} label="311" />
                  <RoomRect x={20} y={310} w={50} h={40} label="310" />
                  <RoomRect x={20} y={360} w={90} h={20} label="309" />
                  <RoomRect x={20} y={385} w={90} h={15} label="306" />

                  {/* RHS Rooms */}
                  <RoomRect x={190} y={20} w={50} h={40} label="318" />
                  <RoomRect x={250} y={20} w={40} h={40} label="319" />
                  <RoomRect x={190} y={70} w={100} h={60} label="Boys Wash" />
                  <RoomRect x={190} y={140} w={100} h={80} label="Lobby 2" />
                  <RoomRect x={190} y={230} w={100} h={80} label="Lobby 1" />
                  <RoomRect x={190} y={320} w={100} h={40} label="Girls Wash" />
                  <RoomRect x={190} y={370} w={50} h={20} label="302" />
                  <RoomRect x={250} y={370} w={40} h={20} label="303" />

                  {/* Entry Point Marker */}
                  <circle cx="200" cy="225" r="5" fill="#5A5A40" />
                  <text x="210" y="228" fontSize="8" fill="#5A5A40" fontWeight="bold">QR START</text>
                </svg>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        .animate-scan {
          animation: scan 2s linear infinite;
        }
      `}</style>
    </div>
  );
}

function QuickLink({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="bg-white border border-[#E5E5E0] p-4 rounded-2xl flex flex-col items-center gap-2 hover:bg-[#F5F5F0] transition-all group shadow-sm"
    >
      <div className="w-10 h-10 rounded-full bg-[#F5F5F0] flex items-center justify-center text-[#5A5A40] group-hover:bg-[#5A5A40] group-hover:text-white transition-colors">
        {icon}
      </div>
      <span className="text-xs font-bold uppercase tracking-wider text-[#5A5A40]">{label}</span>
    </button>
  );
}

function RoomRect({ x, y, w, h, label }: { x: number, y: number, w: number, h: number, label: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="white" stroke="#E5E5E0" strokeWidth="1" />
      <text x={x + w/2} y={y + h/2} textAnchor="middle" alignmentBaseline="middle" fontSize="8" fill="#5A5A40">{label}</text>
    </g>
  );
}
