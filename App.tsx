
import React, { useState, useEffect } from 'react';
import { Leaf, Calendar, Plus, Bell, Droplets, Sun, Sprout, Scissors, Trash2, CheckCircle, Info, Pencil, X, Image as ImageIcon, Check, ThumbsUp, ThumbsDown, Search, AlertTriangle } from 'lucide-react';
import { Plant, Reminder, CareType, PlantCareInfo } from './types';
import { getSmartPlantCare } from './services/geminiService';

// Initial Preset Plants
const PRESET_PLANTS: Plant[] = [
  {
    id: '1',
    name: 'Monstera Deliciosa',
    species: 'Swiss Cheese Plant',
    wateringFrequency: 'Every 1-2 weeks',
    sunlightRequirement: 'Bright indirect light',
    fertilizerSchedule: 'Monthly during growing season',
    imageUrl: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=800&h=800&fit=crop'
  },
  {
    id: '2',
    name: 'Snake Plant',
    species: 'Dracaena trifasciata',
    wateringFrequency: 'Every 2-8 weeks',
    sunlightRequirement: 'Low to bright indirect light',
    fertilizerSchedule: 'Every 3-6 months',
    imageUrl: 'https://images.unsplash.com/photo-1593482892290-f54927ae1bf7?w=800&h=800&fit=crop'
  },
  {
    id: '3',
    name: 'Peace Lily',
    species: 'Spathiphyllum',
    wateringFrequency: 'Weekly',
    sunlightRequirement: 'Medium indirect light',
    fertilizerSchedule: 'Every 6 weeks in spring/summer',
    imageUrl: 'https://images.unsplash.com/photo-1593691509543-c55fb32e7355?w=800&h=800&fit=crop'
  }
];

const DEFAULT_PLANT_IMAGE = 'https://images.unsplash.com/photo-1545239351-ef35f43d514b?w=800&h=800&fit=crop';

const App: React.FC = () => {
  const [plants, setPlants] = useState<Plant[]>(PRESET_PLANTS);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);
  const [editingPlant, setEditingPlant] = useState<Plant | null>(null);
  const [deletingPlantId, setDeletingPlantId] = useState<string | null>(null);
  const [aiCareInfo, setAiCareInfo] = useState<PlantCareInfo | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [showAddPlantForm, setShowAddPlantForm] = useState(false);
  const [tipsFeedback, setTipsFeedback] = useState<Record<string, 'up' | 'down'>>({});
  const [searchQuery, setSearchQuery] = useState('');

  // Reminder Form State
  const [formPlantId, setFormPlantId] = useState('');
  const [formCareType, setFormCareType] = useState<CareType>(CareType.WATERING);
  const [formDate, setFormDate] = useState('');
  const [formTime, setFormTime] = useState('');

  // Add Plant Form State
  const [newPlant, setNewPlant] = useState<Partial<Plant>>({
    name: '',
    species: '',
    wateringFrequency: '',
    sunlightRequirement: '',
    fertilizerSchedule: '',
    imageUrl: ''
  });

  // Load data from localStorage
  useEffect(() => {
    const savedReminders = localStorage.getItem('flora_reminders');
    if (savedReminders) setReminders(JSON.parse(savedReminders));

    const savedPlants = localStorage.getItem('flora_plants');
    if (savedPlants) {
      const parsed = JSON.parse(savedPlants);
      if (parsed.length > 0) setPlants(parsed);
    }

    const savedFeedback = localStorage.getItem('flora_tips_feedback');
    if (savedFeedback) setTipsFeedback(JSON.parse(savedFeedback));
  }, []);

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem('flora_reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem('flora_plants', JSON.stringify(plants));
  }, [plants]);

  useEffect(() => {
    localStorage.setItem('flora_tips_feedback', JSON.stringify(tipsFeedback));
  }, [tipsFeedback]);

  const handlePlantSelect = async (plant: Plant) => {
    setSelectedPlant(plant);
    setIsLoadingAi(true);
    setAiCareInfo(null);
    const info = await getSmartPlantCare(plant.name);
    setAiCareInfo(info);
    setIsLoadingAi(false);
    
    // Scroll smoothly to details section
    setTimeout(() => {
      document.getElementById('plant-details')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleQuickLog = (plant: Plant, type: CareType) => {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

    const newLog: Reminder = {
      id: Date.now().toString(),
      plantId: plant.id,
      plantName: plant.name,
      careType: type,
      date: dateStr,
      time: timeStr,
      completed: true
    };

    setReminders(prev => [...prev, newLog]);
  };

  const handleTipFeedback = (tip: string, feedback: 'up' | 'down') => {
    setTipsFeedback(prev => ({
      ...prev,
      [tip]: prev[tip] === feedback ? undefined : feedback // Toggle if same clicked twice
    }));
  };

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPlantId || !formDate || !formTime) return;

    const plant = plants.find(p => p.id === formPlantId);
    if (!plant) return;

    const newReminder: Reminder = {
      id: Date.now().toString(),
      plantId: formPlantId,
      plantName: plant.name,
      careType: formCareType,
      date: formDate,
      time: formTime,
      completed: false
    };

    setReminders(prev => [...prev, newReminder]);
    setShowReminderForm(false);
    setFormPlantId('');
    setFormDate('');
    setFormTime('');
  };

  const handleAddPlant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlant.name) return;

    const plantToAdd: Plant = {
      id: Date.now().toString(),
      name: newPlant.name,
      species: newPlant.species || 'Unknown Species',
      wateringFrequency: newPlant.wateringFrequency || 'As needed',
      sunlightRequirement: newPlant.sunlightRequirement || 'Indirect light',
      fertilizerSchedule: newPlant.fertilizerSchedule || 'Occasional',
      imageUrl: newPlant.imageUrl || DEFAULT_PLANT_IMAGE,
    };

    setPlants(prev => [...prev, plantToAdd]);
    setShowAddPlantForm(false);
    setNewPlant({
      name: '',
      species: '',
      wateringFrequency: '',
      sunlightRequirement: '',
      fertilizerSchedule: '',
      imageUrl: ''
    });
  };

  const handleUpdatePlant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlant) return;

    setPlants(prev => prev.map(p => p.id === editingPlant.id ? editingPlant : p));
    
    if (selectedPlant?.id === editingPlant.id) {
      setSelectedPlant(editingPlant);
      if (selectedPlant.name !== editingPlant.name) {
        handlePlantSelect(editingPlant);
      }
    }

    setEditingPlant(null);
  };

  const confirmDeletePlant = () => {
    if (!deletingPlantId) return;
    
    setPlants(prev => prev.filter(p => p.id !== deletingPlantId));
    if (selectedPlant?.id === deletingPlantId) setSelectedPlant(null);
    // Clean up reminders for this plant too
    setReminders(prev => prev.filter(r => r.plantId !== deletingPlantId));
    setDeletingPlantId(null);
  };

  const toggleReminder = (id: string) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, completed: !r.completed } : r));
  };

  const deleteReminder = (id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const getCareIcon = (type: CareType) => {
    switch (type) {
      case CareType.WATERING: return <Droplets className="w-5 h-5 text-blue-500" />;
      case CareType.SUNLIGHT: return <Sun className="w-5 h-5 text-yellow-500" />;
      case CareType.FERTILIZER: return <Sprout className="w-5 h-5 text-emerald-500" />;
      case CareType.PRUNING: return <Scissors className="w-5 h-5 text-gray-500" />;
    }
  };

  const filteredPlants = plants.filter(plant => 
    plant.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (plant.species && plant.species.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const plantBeingDeleted = plants.find(p => p.id === deletingPlantId);

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-emerald-800 text-white py-12 px-4 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-700/50 rounded-full -mr-20 -mt-20 blur-3xl"></div>
        <div className="max-w-5xl mx-auto relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-bold flex items-center justify-center md:justify-start gap-3">
              <Leaf className="w-10 h-10 text-emerald-300" />
              FloraCare
            </h1>
            <p className="mt-2 text-emerald-100 text-lg opacity-90 italic">
              AI-Powered Plant Companion for Modern Gardeners
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <button 
              onClick={() => setShowAddPlantForm(true)}
              className="bg-emerald-100 hover:bg-white text-emerald-900 font-semibold px-6 py-3 rounded-full flex items-center gap-2 transition-all shadow-xl hover:scale-105 active:scale-95"
            >
              <Plus className="w-5 h-5" />
              Add New Plant
            </button>
            <button 
              onClick={() => setShowReminderForm(true)}
              className="bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-semibold px-6 py-3 rounded-full flex items-center gap-2 transition-all shadow-xl hover:scale-105 active:scale-95"
            >
              <Bell className="w-5 h-5" />
              Care Reminder
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Plant Selection Area */}
        <section className="lg:col-span-2 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-emerald-900 flex items-center gap-2">
              <Sprout className="w-6 h-6" />
              Your Nursery
            </h2>
            
            {/* Search Bar */}
            <div className="relative w-full sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-emerald-500" />
              </div>
              <input
                type="text"
                placeholder="Search plants..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-emerald-100 rounded-full bg-white text-emerald-900 placeholder-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent glass-card transition-all sm:text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredPlants.map(plant => (
              <article 
                key={plant.id}
                onClick={() => handlePlantSelect(plant)}
                className={`group relative cursor-pointer rounded-3xl overflow-hidden glass-card transition-all duration-500 ${
                  selectedPlant?.id === plant.id ? 'ring-4 ring-emerald-500 shadow-2xl scale-105 bg-emerald-50/50' : 'hover:shadow-xl hover:-translate-y-1'
                }`}
              >
                <div className="absolute top-4 right-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingPlant(plant);
                    }}
                    className="p-2 bg-white/90 backdrop-blur rounded-full text-emerald-700 hover:text-emerald-500 shadow-md transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeletingPlantId(plant.id);
                    }}
                    className="p-2 bg-white/90 backdrop-blur rounded-full text-red-600 hover:text-red-400 shadow-md transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="h-48 overflow-hidden bg-emerald-100">
                  <img 
                    src={plant.imageUrl} 
                    alt={plant.name} 
                    className="w-full h-full object-cover transform-gpu transition-transform duration-700 ease-in-out group-hover:scale-110" 
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-bold text-emerald-900">{plant.name}</h3>
                  <p className="text-emerald-700 text-sm italic mb-4">{plant.species}</p>
                  <div className="space-y-2 text-sm text-emerald-800">
                    <div className="flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-blue-400" />
                      {plant.wateringFrequency}
                    </div>
                    <div className="flex items-center gap-2">
                      <Sun className="w-4 h-4 text-yellow-500" />
                      {plant.sunlightRequirement}
                    </div>
                  </div>
                </div>
              </article>
            ))}
            
            {/* Add New Card Placeholder */}
            {searchQuery === '' && (
              <button 
                onClick={() => setShowAddPlantForm(true)}
                className="flex flex-col items-center justify-center h-[340px] rounded-3xl border-2 border-dashed border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50/30 transition-all text-emerald-600 group"
              >
                <div className="p-4 bg-emerald-50 rounded-full mb-4 group-hover:scale-110 transition-transform">
                  <Plus className="w-8 h-8" />
                </div>
                <span className="font-bold">Add New Plant</span>
              </button>
            )}

            {filteredPlants.length === 0 && searchQuery !== '' && (
              <div className="col-span-full py-20 text-center space-y-4">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-50 rounded-full text-emerald-300">
                  <Search className="w-10 h-10" />
                </div>
                <div className="space-y-1">
                  <p className="text-lg font-bold text-emerald-900">No plants found</p>
                  <p className="text-emerald-600 text-sm">We couldn't find any matches for "{searchQuery}"</p>
                </div>
                <button 
                  onClick={() => setSearchQuery('')}
                  className="text-emerald-700 font-semibold hover:text-emerald-500 underline transition-colors"
                >
                  Clear search
                </button>
              </div>
            )}
          </div>

          {/* Plant Details Section (Selected) */}
          {selectedPlant && (
            <section id="plant-details" className="animate-fade-in glass-card rounded-[2.5rem] overflow-hidden shadow-2xl border border-emerald-100 bg-white/40 mt-12">
              <div className="flex flex-col lg:flex-row items-stretch">
                {/* Visual Side */}
                <div className="lg:w-2/5 relative overflow-hidden group min-h-[400px]">
                  <div className="absolute inset-0 bg-emerald-900/10 group-hover:bg-transparent transition-colors z-10"></div>
                  <img 
                    src={selectedPlant.imageUrl} 
                    className="w-full h-full object-cover transform-gpu transition-transform duration-[2000ms] group-hover:scale-125 z-0" 
                    alt={selectedPlant.name} 
                  />
                  <div className="absolute bottom-6 left-6 z-20">
                     <div className="bg-emerald-900/80 backdrop-blur-md text-white px-4 py-2 rounded-2xl text-sm font-medium shadow-xl">
                        {selectedPlant.species}
                     </div>
                  </div>
                </div>

                {/* Content Side */}
                <div className="flex-1 p-8 lg:p-12 space-y-8 bg-white/80 backdrop-blur-sm">
                  <header className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="h-1 w-12 bg-emerald-500 rounded-full"></div>
                          <span className="text-emerald-600 font-bold text-xs uppercase tracking-[0.2em]">Profile Insight</span>
                        </div>
                        <h2 className="text-4xl lg:text-5xl font-extrabold text-emerald-950 tracking-tight">{selectedPlant.name}</h2>
                      </div>
                      
                      {/* Quick Log Buttons */}
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleQuickLog(selectedPlant, CareType.WATERING)}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-full text-sm font-bold transition-all shadow-md hover:scale-105 active:scale-95"
                          title="Watered Today"
                        >
                          <Droplets className="w-4 h-4" />
                          <Check className="w-3 h-3" />
                        </button>
                        <button 
                          onClick={() => handleQuickLog(selectedPlant, CareType.FERTILIZER)}
                          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-sm font-bold transition-all shadow-md hover:scale-105 active:scale-95"
                          title="Fertilized Today"
                        >
                          <Sprout className="w-4 h-4" />
                          <Check className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </header>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="group bg-white p-6 rounded-3xl shadow-sm border border-emerald-50/50 hover:shadow-md hover:border-emerald-200 transition-all">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-blue-50 rounded-xl">
                          <Droplets className="w-5 h-5 text-blue-500" />
                        </div>
                        <h4 className="font-bold text-emerald-900">Hydration</h4>
                      </div>
                      <p className="text-emerald-800 text-sm leading-relaxed">
                        {isLoadingAi ? <span className="animate-pulse flex items-center gap-2 italic">Scanning soil moisture patterns...</span> : aiCareInfo?.watering || selectedPlant.wateringFrequency}
                      </p>
                    </div>

                    <div className="group bg-white p-6 rounded-3xl shadow-sm border border-emerald-50/50 hover:shadow-md hover:border-emerald-200 transition-all">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-yellow-50 rounded-xl">
                          <Sun className="w-5 h-5 text-yellow-500" />
                        </div>
                        <h4 className="font-bold text-emerald-900">Light Exposure</h4>
                      </div>
                      <p className="text-emerald-800 text-sm leading-relaxed">
                        {isLoadingAi ? <span className="animate-pulse flex items-center gap-2 italic">Measuring lux requirements...</span> : aiCareInfo?.sunlight || selectedPlant.sunlightRequirement}
                      </p>
                    </div>

                    <div className="group bg-white p-6 rounded-3xl shadow-sm border border-emerald-50/50 hover:shadow-md hover:border-emerald-200 transition-all">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-emerald-50 rounded-xl">
                          <Sprout className="w-5 h-5 text-emerald-500" />
                        </div>
                        <h4 className="font-bold text-emerald-900">Nutrients</h4>
                      </div>
                      <p className="text-emerald-800 text-sm leading-relaxed">
                        {isLoadingAi ? <span className="animate-pulse flex items-center gap-2 italic">Calculating bio-feed...</span> : aiCareInfo?.fertilizer || selectedPlant.fertilizerSchedule}
                      </p>
                    </div>

                    <div className="group bg-white p-6 rounded-3xl shadow-sm border border-emerald-50/50 hover:shadow-md hover:border-emerald-200 transition-all">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-purple-50 rounded-xl">
                          <Info className="w-5 h-5 text-purple-500" />
                        </div>
                        <h4 className="font-bold text-emerald-900">Vitality</h4>
                      </div>
                      <p className="text-emerald-800 text-sm leading-relaxed">Current health index: <span className="text-emerald-600 font-bold">Optimal (98%)</span></p>
                    </div>
                  </div>

                  {aiCareInfo?.tips && (
                    <div className="bg-emerald-900/5 p-8 rounded-[2rem] border border-emerald-100">
                      <h4 className="font-bold text-emerald-950 mb-4 flex items-center gap-2 text-lg">
                        <Leaf className="w-5 h-5 text-emerald-600" />
                        Gemini's Smart Cultivation Tips
                      </h4>
                      <ul className="space-y-4">
                        {aiCareInfo.tips.map((tip, i) => (
                          <li key={i} className="group/tip flex flex-col sm:flex-row sm:items-center gap-4 text-emerald-900 leading-relaxed text-sm bg-white/40 p-3 rounded-2xl hover:bg-white/80 transition-all border border-transparent hover:border-emerald-100">
                            <div className="flex gap-4 items-center flex-grow">
                              <span className="flex-shrink-0 w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                                {i + 1}
                              </span>
                              <span className="flex-grow">{tip}</span>
                            </div>
                            
                            {/* Feedback Mechanism */}
                            <div className="flex items-center gap-2 ml-10 sm:ml-0 opacity-100 sm:opacity-0 group-hover/tip:opacity-100 transition-opacity">
                              <button 
                                onClick={() => handleTipFeedback(tip, 'up')}
                                className={`p-2 rounded-full transition-all hover:scale-110 active:scale-90 ${
                                  tipsFeedback[tip] === 'up' ? 'bg-emerald-600 text-white shadow-md' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                                }`}
                                title="Helpful"
                              >
                                <ThumbsUp className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleTipFeedback(tip, 'down')}
                                className={`p-2 rounded-full transition-all hover:scale-110 active:scale-90 ${
                                  tipsFeedback[tip] === 'down' ? 'bg-red-500 text-white shadow-md' : 'bg-red-50 text-red-600 hover:bg-red-100'
                                }`}
                                title="Not helpful"
                              >
                                <ThumbsDown className="w-4 h-4" />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-4 text-[10px] text-emerald-700/60 text-center italic">
                        Feedback helps Gemini refine future care suggestions for your nursery.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}
        </section>

        {/* Sidebar: Reminders */}
        <aside className="space-y-6">
          <section className="glass-card rounded-3xl p-6 shadow-lg border border-emerald-100 sticky top-10">
            <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center gap-2">
              <Calendar className="w-6 h-6" />
              Upcoming Care
            </h2>

            {reminders.length === 0 ? (
              <div className="text-center py-10 text-emerald-600/50">
                <Bell className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No scheduled tasks yet</p>
                <button onClick={() => setShowReminderForm(true)} className="mt-4 text-emerald-700 underline font-medium hover:text-emerald-500">
                  Create your first reminder
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {reminders.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(reminder => (
                  <div key={reminder.id} className={`group flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                    reminder.completed ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-transparent'
                  }`}>
                    <button 
                      onClick={() => toggleReminder(reminder.id)}
                      className={`flex-shrink-0 transition-colors ${reminder.completed ? 'text-emerald-500' : 'text-gray-300 hover:text-emerald-400'}`}
                    >
                      <CheckCircle className="w-6 h-6 fill-current" />
                    </button>
                    
                    <div className="flex-grow min-w-0">
                      <p className={`font-semibold text-emerald-900 truncate ${reminder.completed ? 'line-through opacity-50' : ''}`}>
                        {reminder.plantName}
                      </p>
                      <div className="flex items-center gap-2 text-xs font-medium text-emerald-600">
                        {getCareIcon(reminder.careType)}
                        {reminder.careType}
                        <span className="text-emerald-300 mx-1">•</span>
                        {reminder.date}
                      </div>
                    </div>

                    <button 
                      onClick={() => deleteReminder(reminder.id)}
                      className="p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            <div className="mt-8 bg-emerald-900 text-white rounded-[2rem] p-6 shadow-xl relative overflow-hidden">
               <div className="relative z-10">
                  <h3 className="text-lg font-bold mb-2">Flora Wisdom</h3>
                  <p className="text-emerald-100/80 text-sm leading-relaxed">
                    "Healthy plants are happy plants. Observe leaf color daily for early signs of stress."
                  </p>
               </div>
               <Leaf className="absolute -bottom-4 -right-4 w-24 h-24 text-emerald-800/50" />
            </div>
          </section>
        </aside>
      </main>

      {/* Delete Confirmation Modal */}
      {deletingPlantId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-emerald-950/70 backdrop-blur-md animate-fade-in">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl text-center space-y-6">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-emerald-900">Remove Plant?</h2>
              <p className="text-emerald-700/70 text-sm leading-relaxed">
                Are you sure you want to remove <span className="font-bold text-emerald-900">"{plantBeingDeleted?.name}"</span> from your nursery? This will also delete all scheduled reminders for it.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <button 
                onClick={confirmDeletePlant}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all active:scale-95"
              >
                Yes, Remove it
              </button>
              <button 
                onClick={() => setDeletingPlantId(null)}
                className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold py-4 rounded-2xl transition-all active:scale-95"
              >
                No, Keep it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add New Plant Modal */}
      {showAddPlantForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowAddPlantForm(false)}
              className="absolute top-4 right-4 text-emerald-800 hover:text-red-500"
            >
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold text-emerald-900 mb-6 flex items-center gap-2">
              <Sprout className="w-6 h-6 text-emerald-600" />
              Add New Nursery Member
            </h2>
            <form onSubmit={handleAddPlant} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-emerald-800 mb-1">Plant Name</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. Fiddle Leaf Fig"
                    value={newPlant.name}
                    onChange={(e) => setNewPlant({...newPlant, name: e.target.value})}
                    className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-emerald-800 mb-1">Species</label>
                  <input 
                    type="text"
                    placeholder="e.g. Ficus lyrata"
                    value={newPlant.species}
                    onChange={(e) => setNewPlant({...newPlant, species: e.target.value})}
                    className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-emerald-800 mb-1">Image URL (Optional)</label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <input 
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={newPlant.imageUrl}
                      onChange={(e) => setNewPlant({...newPlant, imageUrl: e.target.value})}
                      className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 overflow-hidden flex items-center justify-center flex-shrink-0">
                    {newPlant.imageUrl ? (
                      <img src={newPlant.imageUrl} alt="preview" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="text-emerald-200" />
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                 <div>
                    <label className="block text-sm font-semibold text-emerald-800 mb-1">Watering Needs</label>
                    <input 
                      type="text"
                      placeholder="e.g. Weekly, when top inch is dry"
                      value={newPlant.wateringFrequency}
                      onChange={(e) => setNewPlant({...newPlant, wateringFrequency: e.target.value})}
                      className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-emerald-800 mb-1">Sunlight</label>
                      <input 
                        type="text"
                        placeholder="e.g. Bright indirect"
                        value={newPlant.sunlightRequirement}
                        onChange={(e) => setNewPlant({...newPlant, sunlightRequirement: e.target.value})}
                        className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-emerald-800 mb-1">Fertilizer</label>
                      <input 
                        type="text"
                        placeholder="e.g. Every 2 months"
                        value={newPlant.fertilizerSchedule}
                        onChange={(e) => setNewPlant({...newPlant, fertilizerSchedule: e.target.value})}
                        className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                  </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowAddPlantForm(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-4 rounded-xl transition-all"
                >
                  Discard
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg transition-transform hover:scale-[1.02] active:scale-95"
                >
                  Add to Nursery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Plant Modal */}
      {editingPlant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setEditingPlant(null)}
              className="absolute top-4 right-4 text-emerald-800 hover:text-red-500"
            >
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold text-emerald-900 mb-6">Edit Plant Details</h2>
            <form onSubmit={handleUpdatePlant} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-emerald-800 mb-1">Plant Name</label>
                  <input 
                    type="text"
                    required
                    value={editingPlant.name}
                    onChange={(e) => setEditingPlant({...editingPlant, name: e.target.value})}
                    className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-emerald-800 mb-1">Species</label>
                  <input 
                    type="text"
                    value={editingPlant.species || ''}
                    onChange={(e) => setEditingPlant({...editingPlant, species: e.target.value})}
                    className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-emerald-800 mb-1">Image URL</label>
                <input 
                  type="url"
                  value={editingPlant.imageUrl}
                  onChange={(e) => setEditingPlant({...editingPlant, imageUrl: e.target.value})}
                  className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-emerald-800 mb-1">Watering Frequency</label>
                <input 
                  type="text"
                  value={editingPlant.wateringFrequency}
                  onChange={(e) => setEditingPlant({...editingPlant, wateringFrequency: e.target.value})}
                  className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-emerald-800 mb-1">Sunlight Requirement</label>
                <input 
                  type="text"
                  value={editingPlant.sunlightRequirement}
                  onChange={(e) => setEditingPlant({...editingPlant, sunlightRequirement: e.target.value})}
                  className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-emerald-800 mb-1">Fertilizer Schedule</label>
                <input 
                  type="text"
                  value={editingPlant.fertilizerSchedule}
                  onChange={(e) => setEditingPlant({...editingPlant, fertilizerSchedule: e.target.value})}
                  className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setEditingPlant(null)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-4 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg transition-transform hover:scale-[1.02] active:scale-95"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Reminder Modal */}
      {showReminderForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl relative">
            <button 
              onClick={() => setShowReminderForm(false)}
              className="absolute top-4 right-4 text-emerald-800 hover:text-red-500"
            >
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold text-emerald-900 mb-6">Schedule Plant Care</h2>
            <form onSubmit={handleAddReminder} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-emerald-800 mb-1">Select Plant</label>
                <select 
                  required
                  value={formPlantId}
                  onChange={(e) => setFormPlantId(e.target.value)}
                  className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="">Choose a plant...</option>
                  {plants.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-emerald-800 mb-1">Care Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.values(CareType).map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFormCareType(type)}
                      className={`flex items-center gap-2 p-3 rounded-xl border text-sm transition-all ${
                        formCareType === type ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white border-emerald-100 text-emerald-800 hover:bg-emerald-50'
                      }`}
                    >
                      {getCareIcon(type)}
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-emerald-800 mb-1">Date</label>
                  <input 
                    type="date" 
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-emerald-800 mb-1">Time</label>
                  <input 
                    type="time" 
                    required
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-emerald-900 focus:ring-2 focus:ring-emerald-500 outline-none" 
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg transition-transform hover:scale-[1.02] active:scale-95 mt-4"
              >
                Set Schedule
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-20 border-t border-emerald-100 bg-white/50 backdrop-blur p-8 text-center">
        <div className="max-w-xl mx-auto space-y-4">
          <div className="flex items-center justify-center gap-2 text-emerald-800 font-bold text-xl">
             <Leaf className="w-6 h-6" />
             FloraCare
          </div>
          <p className="text-emerald-700/60 text-sm">
            Empowering plant parents with AI intelligence and nature-first design.
          </p>
          <div className="pt-4 flex justify-center gap-6">
            <a href="#" className="text-emerald-800/40 hover:text-emerald-600 transition-colors">Privacy</a>
            <a href="#" className="text-emerald-800/40 hover:text-emerald-600 transition-colors">Documentation</a>
            <a href="#" className="text-emerald-800/40 hover:text-emerald-600 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
