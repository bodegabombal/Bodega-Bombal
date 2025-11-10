import React, { useState, useEffect } from 'react';
import { Wine } from '../types';
import { CameraIcon } from './icons';

interface WineFormProps {
  onSubmit: (wine: Omit<Wine, 'id'>) => void;
  initialData?: Wine | null;
}

const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
});


const WineForm: React.FC<WineFormProps> = ({ onSubmit, initialData }) => {
  const getInitialState = () => ({
    name: '',
    winery: '',
    varietal: '',
    year: new Date().getFullYear(),
    stockBottles: 1,
    price: 0,
    notes: '',
    bottleVolumeML: 750,
    bottlesPerCase: 6,
    imageUrl: '',
    movementHistory: [],
  });

  const [formData, setFormData] = useState(getInitialState());

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        winery: initialData.winery,
        varietal: initialData.varietal,
        year: initialData.year,
        stockBottles: initialData.stockBottles,
        price: initialData.price,
        notes: initialData.notes,
        bottleVolumeML: initialData.bottleVolumeML,
        bottlesPerCase: initialData.bottlesPerCase,
        imageUrl: initialData.imageUrl || '',
        movementHistory: initialData.movementHistory || [],
      });
    } else {
        setFormData(getInitialState());
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value,
    }));
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        try {
            const base64 = await toBase64(file);
            setFormData(prev => ({...prev, imageUrl: base64}));
        } catch (error) {
            console.error("Error converting file to Base64", error);
        }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    if (!initialData) {
      setFormData(getInitialState());
    }
  };

  const formTitle = initialData ? 'Editar Vino' : 'Añadir Nuevo Vino';
  const buttonLabel = initialData ? 'Guardar Cambios' : 'Añadir Vino';

  return (
    <div className="bg-white p-8 rounded-xl shadow-lg">
      <h2 className="text-2xl font-serif font-bold text-wine-dark mb-6">{formTitle}</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        
        <fieldset>
            <legend className="text-lg font-medium text-wine-dark">Imagen del Producto</legend>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="md:col-span-2">
                    <label htmlFor="image-upload" className="block text-sm font-medium text-gray-700">Subir imagen</label>
                    <input 
                        id="image-upload" 
                        name="image-upload" 
                        type="file" 
                        accept="image/*"
                        onChange={handleImageChange}
                        className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cream file:text-wine-dark hover:file:bg-gold hover:file:text-white"
                    />
                     <p className="mt-1 text-xs text-gray-500">Se recomienda una imagen rectangular.</p>
                </div>
                 <div className="h-32 w-32 bg-gray-100 rounded-md flex items-center justify-center overflow-hidden">
                    {formData.imageUrl ? (
                        <img src={formData.imageUrl} alt="Vista previa" className="h-full w-full object-cover"/>
                    ) : (
                        <div className="text-center text-gray-500">
                            <CameraIcon className="mx-auto h-8 w-8" />
                            <span className="mt-1 text-xs">Vista previa</span>
                        </div>
                    )}
                </div>
            </div>
        </fieldset>
        
        <fieldset>
            <legend className="text-lg font-medium text-wine-dark">Información Principal</legend>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">Nombre del Vino</label>
                    <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gold focus:border-gold" />
                </div>
                <div>
                    <label htmlFor="winery" className="block text-sm font-medium text-gray-700">Bodega</label>
                    <input type="text" name="winery" id="winery" value={formData.winery} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gold focus:border-gold" />
                </div>
                <div>
                    <label htmlFor="varietal" className="block text-sm font-medium text-gray-700">Variedad</label>
                    <input type="text" name="varietal" id="varietal" value={formData.varietal} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gold focus:border-gold" />
                </div>
                <div>
                    <label htmlFor="year" className="block text-sm font-medium text-gray-700">Año (0 para N.V.)</label>
                    <input type="number" name="year" id="year" value={formData.year} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gold focus:border-gold" />
                </div>
            </div>
        </fieldset>

        <fieldset>
            <legend className="text-lg font-medium text-wine-dark">Inventario y Precio</legend>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <div>
                    <label htmlFor="stockBottles" className="block text-sm font-medium text-gray-700">Cantidad (Botellas)</label>
                    <input type="number" name="stockBottles" id="stockBottles" value={formData.stockBottles} onChange={handleChange} min="0" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gold focus:border-gold" />
                </div>
                <div>
                    <label htmlFor="price" className="block text-sm font-medium text-gray-700">Precio</label>
                    <input type="number" name="price" id="price" value={formData.price} onChange={handleChange} min="0" step="0.01" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gold focus:border-gold" />
                </div>
                <div>
                    <label htmlFor="bottleVolumeML" className="block text-sm font-medium text-gray-700">Volumen por Botella (ml)</label>
                    <input type="number" name="bottleVolumeML" id="bottleVolumeML" value={formData.bottleVolumeML} onChange={handleChange} min="0" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gold focus:border-gold" />
                </div>
                <div>
                    <label htmlFor="bottlesPerCase" className="block text-sm font-medium text-gray-700">Botellas por Caja</label>
                    <input type="number" name="bottlesPerCase" id="bottlesPerCase" value={formData.bottlesPerCase} onChange={handleChange} min="0" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gold focus:border-gold" />
                </div>
            </div>
        </fieldset>

        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700">Notas de Cata</label>
          <textarea name="notes" id="notes" value={formData.notes} onChange={handleChange} rows={4} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gold focus:border-gold"></textarea>
        </div>
        <div className="flex justify-end">
          <button type="submit" className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-wine-red hover:bg-wine-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wine-light transition-colors">
            {buttonLabel}
          </button>
        </div>
      </form>
    </div>
  );
};

export default WineForm;