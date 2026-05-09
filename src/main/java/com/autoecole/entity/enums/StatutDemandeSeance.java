package com.autoecole.entity.enums;

public enum StatutDemandeSeance {
    EN_ATTENTE,           // Élève a demandé, en attente réponse moniteur
    APPROUVEE,            // Moniteur a validé → séance créée
    MODIFIEE,             // Moniteur propose nouvelle date → attente réponse élève
    ACCEPTEE_PAR_ELEVE,   // Élève accepte proposition → séance créée
    REFUSEE,              // Refus (par moniteur ou élève)
    ANNULEE_PAR_ELEVE,    // Élève annule sa demande
    VALIDEE               // Legacy: kept for compatibility
}
