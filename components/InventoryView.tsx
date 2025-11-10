import React, { useState } from 'react';
import { Wine, StockMovement } from '../types';
import WineForm from './WineForm';
import Modal from './Modal';
import { PencilIcon, TrashIcon, WineGlassIcon, PlusMinusIcon, ClipboardListIcon } from './icons';

interface InventoryViewProps {
  wines: Wine[];
  onUpdateWine: (wine: Wine) => void;
  onDeleteWine: (id: string) => void;
}

const StockAdjuster: React.FC<{ wine: Wine; onAdjust: (updatedWine: Wine) => void; onClose: () => void; }> = ({ wine, onAdjust, onClose }) => {
    const [type, setType] = useState<'entrada' | 'salida'>('salida');
    const [unit, setUnit] = useState<'botellas' | 'cajas'>('botellas');
    const [amount, setAmount] = useState(1);
    const [reason, setReason] = useState('Venta');
    const [internalDocument, setInternalDocument] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const amountInBottles = unit === 'cajas' ? amount * (wine.bottlesPerCase || 1) : amount;
        const change = type === 'entrada' ? amountInBottles : -amountInBottles;
        const newStock = Math.max(0, wine.stockBottles + change);
        
        const newMovement: StockMovement = {
            id: crypto.randomUUID(),
            date: new Date(date).toISOString(),
            type,
            quantityBottles: change,
            reason,
            internalDocument,
        };

        const updatedWine: Wine = {
            ...wine,
            stockBottles: newStock,
            movementHistory: [...(wine.movementHistory || []), newMovement],
        };

        onAdjust(updatedWine);
    };
    
    const reasonOptions = ['Venta', 'Compra', 'Ajuste de Inventario', 'Rotura', 'Consumo Propio'];

    return (
        <form onSubmit={handleSubmit} className="space-y-6 p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="date" className="block text-sm font-medium text-gray-700">Fecha de Salida</label>
                    <input type="date" id="date" value={date} onChange={(e) => setDate(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gold focus:border-gold"/>
                </div>
                <div>
                     <label htmlFor="reason" className="block text-sm font-medium text-gray-700">Motivo</label>
                    <select id="reason" value={reason} onChange={(e) => setReason(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gold focus:border-gold">
                       {reasonOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>
            </div>
            <div>
                 <label htmlFor="internalDocument" className="block text-sm font-medium text-gray-700">Remito Interno (Opcional)</label>
                <input type="text" id="internalDocument" value={internalDocument} onChange={(e) => setInternalDocument(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gold focus:border-gold"/>
            </div>
             <div>
                <span className="text-sm font-medium text-gray-700">Tipo de Movimiento</span>
                <div className="mt-2 flex gap-4">
                    <label className="flex items-center">
                        <input type="radio" name="type" value="salida" checked={type === 'salida'} onChange={() => setType('salida')} className="form-radio text-wine-red focus:ring-gold"/>
                        <span className="ml-2">Salida</span>
                    </label>
                    <label className="flex items-center">
                        <input type="radio" name="type" value="entrada" checked={type === 'entrada'} onChange={() => setType('entrada')} className="form-radio text-wine-red focus:ring-gold"/>
                        <span className="ml-2">Entrada</span>
                    </label>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4 items-end">
                <div>
                    <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Cantidad</label>
                    <input type="number" id="amount" value={amount} onChange={(e) => setAmount(Math.max(1, parseInt(e.target.value, 10) || 1))} min="1" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gold focus:border-gold"/>
                </div>
                <div className="flex gap-2">
                    <label className="flex-1 text-center">
                        <input type="radio" name="unit" value="botellas" checked={unit === 'botellas'} onChange={() => setUnit('botellas')} className="sr-only" />
                        <span className={`cursor-pointer block border rounded-md p-2 text-sm ${unit === 'botellas' ? 'bg-wine-dark text-white border-wine-dark' : 'bg-white'}`}>Botellas</span>
                    </label>
                    <label className="flex-1 text-center">
                        <input type="radio" name="unit" value="cajas" checked={unit === 'cajas'} onChange={() => setUnit('cajas')} className="sr-only" />
                        <span className={`cursor-pointer block border rounded-md p-2 text-sm ${unit === 'cajas' ? 'bg-wine-dark text-white border-wine-dark' : 'bg-white'}`}>Cajas</span>
                    </label>
                </div>
            </div>
            <div className="flex justify-end space-x-3 pt-4 border-t">
                <button type="button" onClick={onClose} className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">Cancelar</button>
                <button type="submit" className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-wine-red hover:bg-wine-dark">Confirmar Movimiento</button>
            </div>
        </form>
    );
};

const MovementHistory: React.FC<{ wine: Wine }> = ({ wine }) => {
    const history = [...(wine.movementHistory || [])].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (!history || history.length === 0) {
        return <p className="p-6 text-center text-gray-500">No hay movimientos registrados para este vino.</p>;
    }

    return (
        <div className="p-2">
            <ul className="divide-y divide-gray-200">
                {history.map(move => (
                    <li key={move.id} className="py-4 px-2 hover:bg-cream/50">
                        <div className="grid grid-cols-3 gap-4 items-center">
                            <div>
                                <p className="text-sm font-medium text-wine-dark">{new Date(move.date).toLocaleDateString()}</p>
                                <p className="text-xs text-gray-500">{move.reason}</p>
                            </div>
                            <div className="text-center">
                                 <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                     move.type === 'entrada' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                 }`}>
                                    {move.quantityBottles > 0 ? `+${move.quantityBottles}`: move.quantityBottles} bot.
                                </span>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-gray-500">{move.internalDocument || 'N/A'}</p>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};


const WineCard: React.FC<{ wine: Wine; onEdit: () => void; onDelete: () => void; onAdjustStock: () => void; onViewHistory: () => void; }> = ({ wine, onEdit, onDelete, onAdjustStock, onViewHistory }) => {
  const stockCases = wine.bottlesPerCase > 0 ? (wine.stockBottles / wine.bottlesPerCase).toFixed(1) : 'N/A';
  const stockLiters = wine.bottleVolumeML > 0 ? ((wine.stockBottles * wine.bottleVolumeML) / 1000).toFixed(2) : 'N/A';

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 flex flex-col">
       <div className="h-48 bg-cream flex items-center justify-center overflow-hidden">
        {wine.imageUrl ? (
          <img src={wine.imageUrl} alt={`Botella de ${wine.name}`} className="w-full h-full object-cover" />
        ) : (
          <WineGlassIcon className="h-16 w-16 text-gray-400" />
        )}
      </div>
      <div className="p-6 flex-grow">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <p className="text-xs font-semibold text-gold uppercase tracking-wider">{wine.varietal}</p>
            <h3 className="text-xl font-serif font-bold text-wine-dark mt-1">{wine.name}</h3>
            <p className="text-sm text-gray-500">{wine.winery} - {wine.year > 0 ? wine.year : 'N.V.'}</p>
          </div>
          <div className="ml-4 text-2xl font-bold text-wine-red">
            ${wine.price.toFixed(2)}
          </div>
        </div>
        <p className="text-gray-600 mt-4 text-sm italic">"{wine.notes}"</p>
      </div>
       <div className="bg-gray-50 px-6 pt-4 pb-2">
            <h4 className="text-sm font-medium text-gray-500 mb-2">Inventario Actual</h4>
            <div className="grid grid-cols-3 text-center divide-x divide-gray-200">
                <div>
                    <div className="text-2xl font-bold text-wine-dark">{wine.stockBottles}</div>
                    <div className="text-xs text-gray-500 uppercase">Botellas</div>
                </div>
                <div>
                    <div className="text-2xl font-bold text-wine-dark">{stockCases}</div>
                    <div className="text-xs text-gray-500 uppercase">Cajas</div>
                </div>
                <div>
                    <div className="text-2xl font-bold text-wine-dark">{stockLiters}</div>
                    <div className="text-xs text-gray-500 uppercase">Litros</div>
                </div>
            </div>
        </div>
      <div className="bg-gray-50 p-4 flex justify-end items-center space-x-2">
          <button onClick={onViewHistory} className="p-2 rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-800 transition-colors duration-200" title="Historial de Movimientos">
            <ClipboardListIcon className="h-5 w-5" />
          </button>
          <button onClick={onAdjustStock} className="p-2 rounded-full text-gray-500 hover:bg-blue-100 hover:text-blue-600 transition-colors duration-200" title="Ajustar Stock">
            <PlusMinusIcon className="h-5 w-5" />
          </button>
          <button onClick={onEdit} className="p-2 rounded-full text-gray-500 hover:bg-gold hover:text-white transition-colors duration-200" title="Editar Vino">
            <PencilIcon className="h-5 w-5" />
          </button>
          <button onClick={onDelete} className="p-2 rounded-full text-gray-500 hover:bg-wine-red hover:text-white transition-colors duration-200" title="Eliminar Vino">
            <TrashIcon className="h-5 w-5" />
          </button>
      </div>
    </div>
  );
};

const InventoryView: React.FC<InventoryViewProps> = ({ wines, onUpdateWine, onDeleteWine }) => {
  const [editingWine, setEditingWine] = useState<Wine | null>(null);
  const [adjustingStock, setAdjustingStock] = useState<Wine | null>(null);
  const [deletingWine, setDeletingWine] = useState<Wine | null>(null);
  const [viewingHistory, setViewingHistory] = useState<Wine | null>(null);


  const handleUpdate = (updatedWineData: Omit<Wine, 'id'>) => {
    if (editingWine) {
      onUpdateWine({ ...updatedWineData, id: editingWine.id });
      setEditingWine(null);
    }
  };

  const handleStockAdjust = (updatedWine: Wine) => {
    onUpdateWine(updatedWine);
    setAdjustingStock(null);
  };

  const confirmDelete = () => {
    if (deletingWine) {
        onDeleteWine(deletingWine.id);
        setDeletingWine(null);
    }
  };

  return (
    <div>
       {wines.length === 0 ? (
        <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md">
            <WineGlassIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-wine-dark">Inventario Vacío</h3>
            <p className="mt-1 text-sm text-gray-500">
                Aún no has añadido ningún vino. ¡Empieza por añadir tu primera botella!
            </p>
            <p className="mt-4 text-sm text-gray-500">
                Usa la pestaña de 'Añadir Vino' para comenzar.
            </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {wines.map(wine => (
            <WineCard 
                key={wine.id} 
                wine={wine}
                onEdit={() => setEditingWine(wine)}
                onDelete={() => setDeletingWine(wine)}
                onAdjustStock={() => setAdjustingStock(wine)}
                onViewHistory={() => setViewingHistory(wine)}
            />
            ))}
        </div>
      )}

      {editingWine && (
        <Modal isOpen={!!editingWine} onClose={() => setEditingWine(null)} title="Editar Vino">
          <WineForm onSubmit={handleUpdate} initialData={editingWine} />
        </Modal>
      )}

      {adjustingStock && (
        <Modal isOpen={!!adjustingStock} onClose={() => setAdjustingStock(null)} title={`Ajustar Stock: ${adjustingStock.name}`}>
            <StockAdjuster wine={adjustingStock} onAdjust={handleStockAdjust} onClose={() => setAdjustingStock(null)} />
        </Modal>
      )}

      {viewingHistory && (
        <Modal isOpen={!!viewingHistory} onClose={() => setViewingHistory(null)} title={`Historial de: ${viewingHistory.name}`}>
            <MovementHistory wine={viewingHistory} />
        </Modal>
      )}

      {deletingWine && (
          <Modal isOpen={!!deletingWine} onClose={() => setDeletingWine(null)} title="Confirmar Eliminación">
              <div className="p-6">
                <h3 className="text-lg font-medium text-wine-dark">¿Estás seguro?</h3>
                <p className="mt-2 text-sm text-gray-600">
                    Estás a punto de eliminar permanentemente "{deletingWine.name}" de tu inventario. Esta acción no se puede deshacer.
                </p>
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={() => setDeletingWine(null)} className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">
                        Cancelar
                    </button>
                    <button onClick={confirmDelete} className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-wine-red hover:bg-wine-dark">
                        Eliminar
                    </button>
                </div>
              </div>
          </Modal>
      )}
    </div>
  );
};

export default InventoryView;