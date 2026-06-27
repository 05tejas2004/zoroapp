



import React, { useState, useMemo } from 'react';
import { SHOPPING_LIST_DATA } from '../shoppingData';
import type { ShoppingItem } from '../types';

interface ShoppingListProps {
  isOpen: boolean;
  onClose: () => void;
}

type Country = 'IN' | 'US' | 'UK';
type Category = 'supplement' | 'protein' | 'herbal';

const ProductCard: React.FC<{ item: ShoppingItem; country: Country }> = ({ item, country }) => {
  const link = item.links[country];

  return (
    <div className="bg-[#F7F3EC] dark:bg-slate-800 rounded-[20px] shadow-sm border border-[#EDE7D9] dark:border-slate-700 overflow-hidden flex flex-col">
      <div className="h-40 bg-[#E8F2EB] dark:bg-slate-700 flex items-center justify-center">
        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" />
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h4 className="font-bold text-[#1A3D28] dark:text-slate-100">{item.name}</h4>
        <p className="text-sm text-[#2D5A3D] dark:text-slate-300 mt-1 flex-grow">{item.description}</p>
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-4 block text-center w-full px-4 py-2 text-sm font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
            link
              ? 'bg-[#2D5A3D] text-white hover:bg-[#1A3D28] focus:ring-[#2D5A3D]'
              : 'bg-[#D5CCB8] text-[#8AA08F] cursor-not-allowed'
          }`}
          aria-disabled={!link}
          onClick={e => !link && e.preventDefault()}
        >
          {link ? 'Shop Now' : 'Not Available'}
        </a>
      </div>
    </div>
  );
};

const ShoppingList: React.FC<ShoppingListProps> = ({ isOpen, onClose }) => {
  const [country, setCountry] = useState<Country>('IN');
  const [activeCategory, setActiveCategory] = useState<Category>('supplement');

  if (!isOpen) return null;

  const filteredItems = useMemo(() => {
    return SHOPPING_LIST_DATA.filter(item => item.category === activeCategory);
  }, [activeCategory]);
  
  const categories: { id: Category, name: string }[] = [
      { id: 'supplement', name: 'Complementary Supplements' },
      { id: 'protein', name: 'Protein Powders' },
      { id: 'herbal', name: 'Herbal Products' }
  ];

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#F7F3EC] dark:bg-slate-900 w-full max-w-4xl h-[90vh] rounded-[20px] shadow-2xl flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <header className="p-4 border-b border-[#1A3D28] dark:border-slate-700 flex justify-between items-center bg-[#2D5A3D] dark:bg-slate-800 flex-shrink-0">
          <div>
            <h2 className="text-xl font-bold text-white dark:text-slate-100">Online Shopping List</h2>
            <p className="text-sm text-[#F0C96B] dark:text-slate-500">Recommendations with country-specific links.</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 dark:hover:bg-slate-700" aria-label="Close shopping list">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white dark:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="p-4 border-b border-[#EDE7D9] dark:border-slate-700 bg-[#F7F3EC] dark:bg-slate-800 flex-shrink-0 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="country-select" className="text-sm font-medium text-[#2D5A3D] dark:text-slate-300">Shopping In:</label>
            <select
              id="country-select"
              value={country}
              onChange={(e) => setCountry(e.target.value as Country)}
              className="ui-input"
            >
              <option value="IN">India</option>
              <option value="US">United States</option>
              <option value="UK">United Kingdom</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-2 bg-[#E8F2EB] dark:bg-slate-700 p-1 rounded-lg">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors ${
                  activeCategory === cat.id
                    ? 'bg-[#F7F3EC] dark:bg-slate-800 text-[#2D5A3D] dark:text-emerald-400 shadow-sm'
                    : 'text-[#2D5A3D] dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-600/50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map(item => (
              <ProductCard key={item.id} item={item} country={country} />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ShoppingList;