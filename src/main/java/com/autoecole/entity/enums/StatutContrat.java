package com.autoecole.entity.enums;

public enum StatutContrat {
    INSCRIT,
    EN_FORMATION,
    CODE_REUSSI,
    CIRCULATION_REUSSIE,
    PARK_REUSSI,
    PERMIS_OBTENU,
    ANNULE,
    ARCHIVE;

    /**
     * Vérifie si le contrat est terminé (plus actif).
     * Un contrat CIRCULATION_REUSSIE n'est terminé que pour le permis B.
     * Utiliser isTermineForPermis(permis) pour le cas permis-dépendant.
     */
    public boolean isTermine() {
        return this == PERMIS_OBTENU
                || this == ANNULE
                || this == ARCHIVE
                || this == PARK_REUSSI;
    }

    /**
     * Vérifie si le contrat est en cours de validité.
     */
    public boolean isActif() {
        return !isTermine() && this != CIRCULATION_REUSSIE;
    }

    /**
     * Vérifie si le contrat bloque la création d'un nouveau contrat
     * pour le même permis.
     */
    public boolean bloqueNouveauContrat() {
        return this == PERMIS_OBTENU || this == ARCHIVE;
    }
}
