package com.autoecole.service.utilisateur;

import com.autoecole.entity.Document;
import com.autoecole.entity.Eleve;
import com.autoecole.entity.enums.StatutDocument;
import com.autoecole.entity.enums.TypeDocument;
import com.autoecole.repository.DocumentRepository;
import com.autoecole.repository.EleveRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.access.AccessDeniedException;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.Arrays;

@Service
@RequiredArgsConstructor
public class DocumentService implements IDocumentService {

    private final DocumentRepository documentRepository;
    private final EleveRepository eleveRepository;
    private final INotificationService notificationService;

    @Value("${app.upload.dir}")
    private String uploadDir;

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    private static final List<String> ALLOWED_EXTENSIONS = Arrays.asList(".pdf", ".jpg", ".jpeg", ".png");
    private static final List<String> BLACKLISTED_EXTENSIONS = Arrays.asList(".exe", ".sh", ".bat", ".js", ".jsp", ".php");

    @Transactional
    public Document uploadDocument(Long eleveId, MultipartFile file, String typeStr) throws IOException {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Le fichier est vide");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("Le fichier dépasse la taille maximale autorisée (5MB)");
        }

        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf(".")).toLowerCase();
        }

        if (BLACKLISTED_EXTENSIONS.contains(extension)) {
            throw new SecurityException("Type de fichier non autorisé");
        }

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException("Extension non autorisée. Utilisez PDF, JPG, JPEG ou PNG.");
        }

        Eleve eleve = eleveRepository.findById(eleveId)
                .orElseThrow(() -> new RuntimeException("Élève non trouvé"));

        TypeDocument type = TypeDocument.valueOf(typeStr.toUpperCase());

        // Créer le dossier s'il n'existe pas
        Path elevePath = Paths.get(uploadDir, "eleves", eleveId.toString());
        if (!Files.exists(elevePath)) {
            Files.createDirectories(elevePath);
        }

        // Nom unique pour éviter les collisions et les injections de nom de fichier
        String uniqueName = UUID.randomUUID().toString() + extension;
        Path filePath = elevePath.resolve(uniqueName);

        // Sauvegarde sur disque
        Files.copy(file.getInputStream(), filePath);

        // Vérifier si un document de ce type existe déjà pour cet élève
        Document doc = documentRepository.findByEleveId(eleveId).stream()
                .filter(d -> d.getType() == type)
                .findFirst()
                .orElse(null);

        if (doc != null) {
            // Supprimer l'ancien fichier s'il existe
            try {
                Files.deleteIfExists(Paths.get(doc.getChemin()));
            } catch (Exception e) {
                // Log and ignore
            }
            doc.setNomDoc(originalFilename);
            doc.setChemin(filePath.toString());
            doc.setTaille(file.getSize());
            doc.setDateUpload(LocalDate.now());
            doc.setStatut(StatutDocument.PENDING);
            doc.setCommentaireRefus(null);
            doc.setDateValidation(null);
        } else {
            doc = Document.builder()
                    .type(type)
                    .statut(StatutDocument.PENDING)
                    .nomDoc(originalFilename)
                    .chemin(filePath.toString())
                    .taille(file.getSize())
                    .eleve(eleve)
                    .dateUpload(LocalDate.now())
                    .build();
        }

        Document savedDoc = documentRepository.save(doc);

        // Notifier les secrétaires
        notificationService.notifierSecretariatNouveauDocument(eleve, type);

        return savedDoc;
    }

    @Transactional
    public void validerDocument(Long id) {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document non trouvé"));
        
        doc.setStatut(StatutDocument.VALIDATED);
        doc.setDateValidation(LocalDate.now());
        doc.setCommentaireRefus(null);
        
        documentRepository.save(doc);
        
        notificationService.saveAndNotify(
                doc.getEleve().getCompte(), 
                "Document Validé ✅", 
                "Votre document (" + getLabel(doc.getType()) + ") a été validé par le secrétariat."
        );
    }

    @Transactional
    public void refuserDocument(Long id, String motif) {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document non trouvé"));
        
        doc.setStatut(StatutDocument.REJECTED);
        doc.setCommentaireRefus(motif);
        
        documentRepository.save(doc);
        
        notificationService.saveAndNotify(
                doc.getEleve().getCompte(), 
                "Document Refusé ❌", 
                "Votre document (" + getLabel(doc.getType()) + ") a été refusé. Motif : " + motif
        );
    }

    private String getLabel(TypeDocument type) {
        return switch (type) {
            case CIN -> "Carte d'identité";
            case PHOTO -> "Photo d'identité";
            case CERTIFICAT_MEDICAL -> "Certificat Médical";
            case PERMIS_B -> "Permis B";
        };
    }

    public Resource getDocumentAsResource(Long id) throws MalformedURLException {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document non trouvé"));

        Path path = Paths.get(doc.getChemin());
        Resource resource = new UrlResource(path.toUri());

        if (resource.exists() || resource.isReadable()) {
            return resource;
        } else {
            throw new RuntimeException("Impossible de lire le fichier");
        }
    }

    public List<Document> getDocumentsByEleve(Long eleveId) {
        return documentRepository.findByEleveId(eleveId);
    }

    @Transactional
    public void deleteDocument(Long id) throws IOException {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document non trouvé"));

        // Supprimer du disque
        Files.deleteIfExists(Paths.get(doc.getChemin()));

        // Supprimer de la base
        documentRepository.delete(doc);
    }

    public void verifierAccesDocument(Long documentId, Long currentUserId, com.autoecole.entity.enums.TypeRole role) {
        Document doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document non trouvé"));

        // ADMIN et SECRETAIRE ont accès total
        if (role == com.autoecole.entity.enums.TypeRole.ADMIN || role == com.autoecole.entity.enums.TypeRole.SECRETAIRE) {
            return;
        }

        // ELEVE : seulement ses propres documents
        if (role == com.autoecole.entity.enums.TypeRole.ELEVE) {
            if (doc.getEleve().getId().equals(currentUserId)) {
                return;
            }
        }

        throw new AccessDeniedException("Accès non autorisé à ce document");
    }
}
