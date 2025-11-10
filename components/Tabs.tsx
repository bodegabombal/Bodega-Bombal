
import React from 'react';
import { Tab, TabId } from '../types';

interface TabsProps {
  tabs: Tab[];
  activeTab: TabId;
  onTabClick: (tabId: TabId) => void;
}

const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onTabClick }) => {
  return (
    <nav className="-mb-px flex space-x-4 sm:space-x-8" aria-label="Tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabClick(tab.id)}
          className={`${
            activeTab === tab.id
              ? 'border-gold text-gold'
              : 'border-transparent text-cream hover:text-gold hover:border-gold'
          } group inline-flex items-center py-3 px-1 border-b-2 font-medium text-sm transition-colors duration-200 focus:outline-none`}
          aria-current={activeTab === tab.id ? 'page' : undefined}
        >
          <tab.icon className="-ml-0.5 mr-2 h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
};

export default Tabs;
