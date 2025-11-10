
import React, { useState } from 'react';
import { Wine } from '../types';
import { getAIWineSuggestion } from '../services/geminiService';
import { SparklesIcon } from './icons';

interface AISearchViewProps {
  wines: Wine[];
}

const AISearchView: React.FC<AISearchViewProps> = ({ wines }) => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setError('');
    setResponse('');
    
    try {
      const suggestion = await getAIWineSuggestion(wines, query);
      // Basic markdown to HTML conversion for display
      const formattedSuggestion = suggestion
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/^- (.*$)/gm, '<li class="list-disc ml-6">$1</li>')
        .replace(/\n/g, '<br />');
        
      setResponse(formattedSuggestion);
    } catch (err) {
      setError('Hubo un problema al obtener la sugerencia. Por favor, inténtalo de nuevo.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };
  
  const exampleQueries = [
    "Recomiéndame un vino para acompañar con pasta carbonara.",
    "¿Cuál es el vino más caro que tengo?",
    "Busco un vino blanco refrescante para un día de calor.",
    "¿Qué Malbecs tengo en stock?",
  ];

  const handleExampleClick = (exampleQuery: string) => {
    setQuery(exampleQuery);
  };


  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white p-8 rounded-xl shadow-lg">
        <div className="text-center">
            <SparklesIcon className="mx-auto h-12 w-12 text-gold"/>
            <h2 className="mt-2 text-3xl font-serif font-bold text-wine-dark">Sommelier con IA</h2>
            <p className="mt-2 text-lg text-gray-600">
                Haz una pregunta sobre tu inventario y obtén una recomendación experta al instante.
            </p>
        </div>

        <form onSubmit={handleSearch} className="mt-8 space-y-4">
          <div>
            <textarea
              rows={3}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-gold transition-shadow duration-200"
              placeholder="Ej: '¿Qué vino va mejor con un filete a la parrilla?'"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="w-full flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-wine-red hover:bg-wine-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wine-light disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Consultando...
              </>
            ) : (
                'Obtener recomendación'
            )}
          </button>
        </form>
         <div className="mt-6">
            <p className="text-sm text-center text-gray-500">O prueba con un ejemplo:</p>
            <div className="flex flex-wrap justify-center gap-2 mt-2">
                {exampleQueries.map(q => (
                    <button key={q} onClick={() => handleExampleClick(q)} className="px-3 py-1 text-xs bg-cream text-wine-dark rounded-full hover:bg-gold hover:text-white transition-colors">
                        {q}
                    </button>
                ))}
            </div>
        </div>
      </div>

      {(response || error) && (
        <div className="mt-8 bg-white p-8 rounded-xl shadow-lg animate-fade-in">
          <h3 className="text-xl font-serif font-bold text-wine-dark">Respuesta del Sommelier:</h3>
          {error && <p className="text-red-600 mt-4">{error}</p>}
          {response && <div className="prose mt-4 max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: response }}></div>}
        </div>
      )}
    </div>
  );
};

export default AISearchView;
