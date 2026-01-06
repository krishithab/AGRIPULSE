import React, { useState } from 'react';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import CropPlanner from './components/CropPlanner';
import CropDoctor from './components/CropDoctor';
import MarketAdvisor from './components/MarketAdvisor';
import CropDetail from './components/CropDetail';
import Profile from './components/Profile';
import Login from './components/Login';
import AgriChatbot from './components/AgriChatbot';
import TodoList from './components/TodoList';
import { AppView, Crop, Task } from './types';

function App() {
  const [user, setUser] = useState<{ name: string; email: string; avatar: string } | null>(null);
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [language, setLanguage] = useState('English');

  // Lifted state for crops - Starts empty
  const [myCrops, setMyCrops] = useState<Crop[]>([]);
  
  // State for To-Do List - Starts empty
  const [todos, setTodos] = useState<Task[]>([]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleLogin = (userData: { name: string; email: string; avatar: string }) => {
    setUser(userData);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleCropSelect = (crop: Crop) => {
    setSelectedCrop(crop);
    setCurrentView(AppView.CROP_DETAIL);
  };

  const handleUpdateCrop = (updatedCrop: Crop) => {
    setMyCrops(prev => prev.map(c => c.id === updatedCrop.id ? updatedCrop : c));
    setSelectedCrop(updatedCrop); 
  };

  const handleAddCrop = (newCrop: Crop) => {
    setMyCrops(prev => [...prev, newCrop]);
    
    // Auto-generate tasks for the new crop
    const newTasks: Task[] = [
      {
        id: Date.now().toString() + '-1',
        title: `Water ${newCrop.name}`,
        description: `Newly planted ${newCrop.name} requires consistent moisture for the first week. Water 2 liters per sq meter.`,
        date: 'Today',
        completed: false,
        priority: 'high',
        type: 'water',
        cropId: newCrop.id
      },
      {
        id: Date.now().toString() + '-2',
        title: `Fertilize ${newCrop.name}`,
        description: `Prepare soil with compost or NPK starter mix for ${newCrop.name} to boost initial growth.`,
        date: 'In 2 days',
        completed: false,
        priority: 'medium',
        type: 'fertilize',
        cropId: newCrop.id
      }
    ];
    setTodos(prev => [...prev, ...newTasks]);

    alert(`"${newCrop.name}" added! Tasks generated in your To-Do list.`);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleAddTask = (task: Task) => {
    setTodos(prev => [task, ...prev]);
  };

  const handleDeleteTask = (taskId: string) => {
    setTodos(prev => prev.filter(t => t.id !== taskId));
  };

  const handleDeleteCrop = (cropId: string) => {
    setMyCrops(prev => prev.filter(c => c.id !== cropId));
    setTodos(prev => prev.filter(t => t.cropId !== cropId));
    setSelectedCrop(null);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleBackToDashboard = () => {
    setSelectedCrop(null);
    setCurrentView(AppView.DASHBOARD);
  };
  
  const handleToggleTodo = (id: string) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const renderView = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard setView={setCurrentView} onSelectCrop={handleCropSelect} crops={myCrops} language={language} />;
      case AppView.PLANNER:
        return <CropPlanner onAddCrop={handleAddCrop} />;
      case AppView.TASKS:
        return <TodoList todos={todos} onToggleTodo={handleToggleTodo} onAddTask={handleAddTask} onDeleteTodo={handleDeleteTask} language={language} />;
      case AppView.DOCTOR:
        return <CropDoctor />;
      case AppView.MARKET:
        return <MarketAdvisor />;
      case AppView.PROFILE:
        return <Profile 
          theme={theme} 
          toggleTheme={toggleTheme} 
          language={language} 
          setLanguage={setLanguage} 
          user={user}
          onLogout={handleLogout}
        />;
      case AppView.CROP_DETAIL:
        return selectedCrop ? (
          <CropDetail 
            crop={selectedCrop} 
            onBack={handleBackToDashboard} 
            onUpdateCrop={handleUpdateCrop} 
            onDeleteCrop={handleDeleteCrop}
          />
        ) : (
          <Dashboard setView={setCurrentView} onSelectCrop={handleCropSelect} crops={myCrops} language={language} />
        );
      default:
        return <Dashboard setView={setCurrentView} onSelectCrop={handleCropSelect} crops={myCrops} language={language} />;
    }
  };

  return (
    <div className={`${theme} h-screen w-screen overflow-hidden`}>
      <div className="flex h-full bg-gray-100 dark:bg-gray-950 transition-colors duration-300">
        
        {!user ? (
          <main className="w-full h-full flex items-center justify-center">
             <div className="w-full max-w-md">
                <Login onLogin={handleLogin} language={language} />
             </div>
          </main>
        ) : (
          <>
             {/* Desktop Navigation Sidebar */}
             <div className="hidden md:block h-full z-20 shadow-xl">
               <Navigation currentView={currentView} setView={setCurrentView} language={language} />
             </div>

             {/* Main Content Area */}
             <main className="flex-1 h-full relative flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto no-scrollbar scroll-smooth bg-white dark:bg-slate-900 md:bg-gray-50 md:dark:bg-slate-950/50 p-0 md:p-6 lg:p-8">
                   <div className="max-w-6xl mx-auto h-full md:bg-white md:dark:bg-slate-900 md:rounded-3xl md:shadow-sm md:border md:border-gray-200 md:dark:border-gray-800 md:overflow-hidden md:min-h-[90vh]">
                     <div className="h-full overflow-y-auto custom-scrollbar">
                       {renderView()}
                     </div>
                   </div>
                </div>

                {/* Mobile Navigation Bottom Bar */}
                <div className="md:hidden">
                  {currentView !== AppView.CROP_DETAIL && (
                    <Navigation currentView={currentView} setView={setCurrentView} language={language} />
                  )}
                </div>

                <AgriChatbot />
             </main>
          </>
        )}
      </div>
    </div>
  );
}

export default App;