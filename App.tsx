
import React, { useState, useCallback } from 'react';
import { Wine, TabId, Tab } from './types';
import { initialWines } from './constants';
import Tabs from './components/Tabs';
import InventoryView from './components/InventoryView';
import StatisticsView from './components/StatisticsView';
import AISearchView from './components/AISearchView';
import WineForm from './components/WineForm';
import { WineGlassIcon, ChartBarIcon, SparklesIcon, PlusCircleIcon } from './components/icons';

const App: React.FC = () => {
  const [wines, setWines] = useState<Wine[]>(initialWines);
  const [activeTab, setActiveTab] = useState<TabId>('inventory');

  const handleAddWine = useCallback((newWine: Omit<Wine, 'id'>) => {
    setWines(prevWines => [...prevWines, { ...newWine, id: crypto.randomUUID() }]);
    setActiveTab('inventory');
  }, []);

  const handleUpdateWine = useCallback((updatedWine: Wine) => {
    setWines(prevWines => prevWines.map(wine => wine.id === updatedWine.id ? updatedWine : wine));
  }, []);

  const handleDeleteWine = useCallback((wineId: string) => {
    setWines(prevWines => prevWines.filter(wine => wine.id !== wineId));
  }, []);

  const tabs: Tab[] = [
    { id: 'inventory', label: 'Inventario', icon: WineGlassIcon },
    { id: 'add', label: 'Añadir Vino', icon: PlusCircleIcon },
    { id: 'stats', label: 'Estadísticas', icon: ChartBarIcon },
    { id: 'ai_search', label: 'Búsqueda IA', icon: SparklesIcon },
  ];
  
  const renderContent = () => {
    switch (activeTab) {
      case 'inventory':
        return <InventoryView wines={wines} onUpdateWine={handleUpdateWine} onDeleteWine={handleDeleteWine} />;
      case 'add':
        return <div className="p-4 md:p-8 max-w-4xl mx-auto"><WineForm onSubmit={handleAddWine} /></div>;
      case 'stats':
        return <StatisticsView wines={wines} />;
      case 'ai_search':
        return <AISearchView wines={wines} />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-cream min-h-screen font-sans text-wine-dark">
      <header className="bg-wine-dark shadow-lg sticky top-0 z-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-xl md:text-3xl font-serif font-bold text-cream">
              Vinoteca <span className="text-gold">AI</span>
            </h1>
          </div>
          <Tabs tabs={tabs} activeTab={activeTab} onTabClick={setActiveTab} />
        </div>
      </header>
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>

      <footer className="bg-wine-dark text-cream text-center p-4 mt-8">
        <p>&copy; {new Date().getFullYear()} Vinoteca AI. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
};

export default App;
