import React, { useState, useEffect } from 'react';
import { Settings, Save, Clock, Car, BookOpen, DollarSign, AlertCircle, X } from 'lucide-react';
import { useNavigate } from 'react-router';

interface Configuration {
  id?: number;
  dureeSeanceConduite: number;
  dureeSeanceCode: number;

  tarifExamenCode: number;
  tarifExamenCirculation: number;
  tarifExamenPark: number;
  delaiAnnulationHeures: number;
}

const ConfigurationPlanning: React.FC = () => {
  const navigate = useNavigate();
  const [config, setConfig] = useState<Configuration>({
    dureeSeanceConduite: 60,
    dureeSeanceCode: 120,

    tarifExamenCode: 75,
    tarifExamenCirculation: 100,
    tarifExamenPark: 100,
    delaiAnnulationHeures: 24
  });
  
  const [originalConfig, setOriginalConfig] = useState<Configuration | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchDone, setFetchDone] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchConfiguration();
  }, []);

  const fetchConfiguration = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8080/api/configuration', {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        const data = await response.json();
        if (data) {
          setConfig(data);
          setOriginalConfig(JSON.parse(JSON.stringify(data)));
        }
      }
    } catch (err) {
      console.error('Erreur chargement config:', err);
    } finally {
      setFetchDone(true);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8080/api/configuration', {
        method: 'PUT',
        headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json' 
        },
        body: JSON.stringify(config)
      });
      if (response.ok) {
        const data = await response.json();
        setConfig(data);
        setOriginalConfig(data);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        throw new Error('Erreur lors de la sauvegarde');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof Configuration, value: number) => {
    setConfig(prev => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const hasChanges = () => {
    // Si le fetch n'est pas encore terminé, on ne peut pas sauvegarder
    if (!fetchDone) return false;
    // Si le fetch a échoué (pas de config en base), on peut quand même sauvegarder les valeurs par défaut
    if (!originalConfig) return true;
    // Comparer les valeurs numériques sans l'ID
    const { id: _id1, ...curr } = config as any;
    const { id: _id2, ...orig } = originalConfig as any;
    return JSON.stringify(curr) !== JSON.stringify(orig);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* En-tête */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Settings className="w-7 h-7 text-blue-600" />
            Paramétrage du Planning
          </h1>
          <p className="text-gray-500 mt-1">
            Configurez les durées et tarifs des séances et examens
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={loading || !hasChanges()}
            className={`flex items-center gap-2 px-5 py-2.5 text-white rounded-lg transition ${
                loading || !hasChanges() ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            Sauvegarder
          </button>

          <button
            onClick={() => navigate('/admin')}
            className="p-2.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition border border-gray-200"
            title="Fermer et retourner au dashboard"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {hasChanges() && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Des modifications non sauvegardées
          </p>
        </div>
      )}

      {/* Message de confirmation */}
      {saved && (
        <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          Configuration sauvegardée avec succès !
        </div>
      )}
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* SECTION DURÉES DES SÉANCES */}
        <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-3">
            <h2 className="text-white font-semibold flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Durées des séances
            </h2>
          </div>
          <div className="p-5 space-y-4">
            <div>
              <label className="flex items-center gap-2 text-gray-700 font-medium mb-2">
                <Car className="w-4 h-4 text-blue-500" />
                Séance de Conduite
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  value={config.dureeSeanceConduite}
                  onChange={(e) => handleChange('dureeSeanceConduite', parseInt(e.target.value) || 0)}
                  className="w-28 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  min={15}
                  step={15}
                />
                <span className="text-gray-600">minutes</span>
                <span className="text-sm text-gray-400 ml-auto">
                  {Math.floor(config.dureeSeanceConduite / 60)}h {config.dureeSeanceConduite % 60}min
                </span>
              </div>
            </div>
            
            <div>
              <label className="flex items-center gap-2 text-gray-700 font-medium mb-2">
                <BookOpen className="w-4 h-4 text-green-500" />
                Séance de Code
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  value={config.dureeSeanceCode}
                  onChange={(e) => handleChange('dureeSeanceCode', parseInt(e.target.value) || 0)}
                  className="w-28 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  min={30}
                  step={30}
                />
                <span className="text-gray-600">minutes</span>
                <span className="text-sm text-gray-400 ml-auto">
                  {Math.floor(config.dureeSeanceCode / 60)}h {config.dureeSeanceCode % 60}min
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION TARIFS */}
        <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-green-600 px-5 py-3">
            <h2 className="text-white font-semibold flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Tarifs (TND)
            </h2>
          </div>
          <div className="p-5 space-y-3">

            
            <div className="flex justify-between items-center py-2 border-b">
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 text-red-500 text-center font-bold">✓</span>
                Examen Code
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={config.tarifExamenCode}
                  onChange={(e) => handleChange('tarifExamenCode', parseFloat(e.target.value) || 0)}
                  className="w-24 px-3 py-1 border border-gray-300 rounded-lg text-right"
                  step={10}
                  min={0}
                />
                <span className="text-gray-600 w-8">DT</span>
              </div>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b">
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 text-orange-500 text-center font-bold">🔄</span>
                Examen Conduite (Circulation)
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={config.tarifExamenCirculation}
                  onChange={(e) => handleChange('tarifExamenCirculation', parseFloat(e.target.value) || 0)}
                  className="w-24 px-3 py-1 border border-gray-300 rounded-lg text-right"
                  step={10}
                  min={0}
                />
                <span className="text-gray-600 w-8">DT</span>
              </div>
            </div>
            
            <div className="flex justify-between items-center py-2">
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 text-orange-500 text-center font-bold">🅿️</span>
                Examen Conduite (Parc)
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={config.tarifExamenPark}
                  onChange={(e) => handleChange('tarifExamenPark', parseFloat(e.target.value) || 0)}
                  className="w-24 px-3 py-1 border border-gray-300 rounded-lg text-right"
                  step={10}
                  min={0}
                />
                <span className="text-gray-600 w-8">DT</span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION RÈGLES D'ANNULATION */}
        <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden lg:col-span-2">
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-3">
            <h2 className="text-white font-semibold flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Règles d'annulation
            </h2>
          </div>
          <div className="p-5">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <p className="text-gray-700 font-medium">Délai minimum pour annuler une séance</p>
                <p className="text-sm text-gray-500">Au-delà, la séance est facturée</p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  value={config.delaiAnnulationHeures}
                  onChange={(e) => handleChange('delaiAnnulationHeures', parseInt(e.target.value) || 0)}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-center"
                  min={1}
                  max={72}
                />
                <span className="text-gray-600">heures avant la séance</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Aperçu des impacts */}
      <div className="mt-6 bg-blue-50 rounded-xl p-4 border border-blue-200">
        <h3 className="font-semibold text-blue-800 mb-2">📐 Aperçu des calculs</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div className="bg-white rounded-lg p-2 text-center">
            <span className="text-gray-500">Conduite</span>
            <div className="font-bold text-blue-600">{config.dureeSeanceConduite} min</div>
          </div>
          <div className="bg-white rounded-lg p-2 text-center">
            <span className="text-gray-500">Code</span>
            <div className="font-bold text-green-600">{config.dureeSeanceCode} min</div>
          </div>

        </div>
        <p className="text-xs text-blue-600 mt-3 text-center">
          ⚡ Les horaires de fin des séances seront automatiquement calculés selon ces durées
        </p>
      </div>
    </div>
  );
};

export default ConfigurationPlanning;
