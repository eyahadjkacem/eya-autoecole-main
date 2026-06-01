import { useState, useEffect, useRef } from 'react';
// Import des hooks React :
// useState → gérer l’état
// useEffect → gérer les effets secondaires (API, listeners)
// useRef → référence vers un élément DOM

import { Bell, Check, Clock, Mail } from 'lucide-react';
// Import des icônes UI depuis lucide-react

import { notificationService, NotificationDTO } from '../../services/notificationService';
// Service API pour les notifications + type TypeScript (DTO)

export function NotificationBell() {
  // Composant React principal : cloche de notifications

  const [notifications, setNotifications] = useState<NotificationDTO[]>([]);
  // Liste des notifications récupérées depuis le backend

  const [unreadCount, setUnreadCount] = useState(0);
  // Nombre de notifications non lues

  const [isOpen, setIsOpen] = useState(false);
  // État du dropdown (ouvert / fermé)

  const dropdownRef = useRef<HTMLDivElement>(null);
  // Référence vers le container DOM pour détecter clic extérieur

  useEffect(() => {
    loadNotifications();
    // Chargement initial des notifications au montage du composant

    const interval = setInterval(loadNotifications, 30000);
    // Rechargement automatique toutes les 30 secondes

    return () => clearInterval(interval);
    // Nettoyage : arrêt de l’intervalle lors du démontage du composant
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      // Fonction pour détecter clic en dehors du dropdown

      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        // Si clic en dehors du menu
        setIsOpen(false);
        // Fermer le dropdown
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    // Ajout de l’événement global de clic

    return () => document.removeEventListener('mousedown', handleClickOutside);
    // Nettoyage de l’événement lors du démontage
  }, []);

  const loadNotifications = async () => {
    // Fonction asynchrone pour charger les notifications

    try {
      const data = await notificationService.getMyNotifications();
      // Appel API pour récupérer les notifications

      setNotifications(data);
      // Mise à jour du state notifications

      const unread = await notificationService.getUnreadCount();
      // Appel API pour récupérer le nombre de notifications non lues

      setUnreadCount(unread);
      // Mise à jour du compteur
    } catch (error) {
      console.error('Failed to load notifications', error);
      // Gestion des erreurs API
    }
  };

  const handleMarkAsRead = async (id: number) => {
    // Fonction pour marquer une notification comme lue

    try {
      await notificationService.markAsRead(id);
      // Appel API pour mettre à jour la notification

      loadNotifications();
      // Rechargement des données après modification
    } catch (error) {
      console.error('Failed to mark as read', error);
      // Gestion erreur
    }
  };

  const formatDate = (dateStr: string) => {
    // Fonction pour formater une date backend

    const date = new Date(dateStr);
    // Conversion string → Date JS

    return date.toLocaleString('fr-FR', {
      // Format français
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Conteneur principal avec référence DOM */}

      <button
        onClick={() => setIsOpen(!isOpen)}
        // Toggle ouverture/fermeture dropdown

        className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
      // Style bouton avec Tailwind CSS
      >
        <Bell className="w-6 h-6" />
        {/* Icône cloche */}

        {unreadCount > 0 && (
          // Affichage badge seulement si notifications non lues

          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full border-2 border-white">
            {/* Badge rouge compteur */}

            {unreadCount > 9 ? '9+' : unreadCount}
            {/* Si >9 afficher 9+ sinon valeur réelle */}
          </span>
        )}
      </button>

      {isOpen && (
        // Affichage dropdown seulement si isOpen = true

        <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in zoom-in duration-200">
          {/* Menu déroulant notifications */}

          <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            {/* Header dropdown */}

            <h3 className="font-bold text-gray-900">Notifications</h3>

            {unreadCount > 0 && (
              // Badge nombre de nouvelles notifications

              <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-bold uppercase tracking-wider">
                {unreadCount} Nouvelles
              </span>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {/* Conteneur scroll des notifications */}

            {notifications.length === 0 ? (
              // Cas : aucune notification

              <div className="p-8 text-center">
                <Bell className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                <p className="text-sm text-gray-400 italic">Aucune notification</p>
              </div>
            ) : (
              // Sinon afficher liste

              notifications.map((notif) => (
                // Parcours tableau notifications

                <div
                  key={notif.id}
                  // clé unique React

                  className={`p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors relative group ${!notif.lu ? 'bg-blue-50/30' : ''
                    }`}
                // Style dynamique selon état lu / non lu
                >
                  <div className="flex justify-between items-start mb-1">
                    <h4 className={`text-sm font-bold ${!notif.lu ? 'text-blue-900' : 'text-gray-900'}`}>
                      {/* Titre notification */}

                      {notif.titre}
                    </h4>

                    {!notif.lu && (
                      // Bouton marquer comme lu seulement si non lu

                      <button
                        onClick={() => handleMarkAsRead(notif.id)}
                        // appel API

                        className="text-blue-600 opacity-0 group-hover:opacity-100 p-1 hover:bg-blue-100 rounded transition-all"
                        title="Marquer comme lu"
                      >
                        <Check className="w-4 h-4" />
                        {/* icône check */}
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-gray-600 leading-relaxed mb-2">
                    {/* Message notification */}

                    {notif.message}
                  </p>

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-medium">
                      {/* Date création */}

                      <Clock className="w-3 h-3" />
                      {formatDate(notif.dateCreation)}
                    </div>

                    {notif.emailEnvoye && (
                      // badge email envoyé si true

                      <div className="flex items-center gap-1 text-[10px] text-green-600 font-bold bg-green-50 px-1.5 py-0.5 rounded border border-green-100" title="Email de notification envoyé">
                        <Mail className="w-2.5 h-2.5" />
                        <span>Email envoyé</span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}