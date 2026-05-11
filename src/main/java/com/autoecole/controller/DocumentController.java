package com.autoecole.controller;

import com.autoecole.dto.response.DocumentResponse;
import com.autoecole.entity.Document;
import com.autoecole.service.utilisateur.IDocumentService;
import com.autoecole.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final IDocumentService documentService;

    @PostMapping("/upload")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE') or (hasRole('ELEVE') and #eleveId == principal.userId)")
    public ResponseEntity<DocumentResponse> uploadDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam("eleveId") Long eleveId,
            @RequestParam("type") String type) throws IOException {
        
        Document document = documentService.uploadDocument(eleveId, file, type);
        return ResponseEntity.ok(mapToResponse(document));
    }

    @GetMapping("/eleve/{eleveId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE', 'MONITEUR', 'ELEVE')")
    public ResponseEntity<List<DocumentResponse>> getDocumentsByEleve(
            @PathVariable Long eleveId,
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        
        // Sécurité : Un élève ne peut voir que ses propres documents
        if (currentUser.getRole() == com.autoecole.entity.enums.TypeRole.ELEVE && !currentUser.getUserId().equals(eleveId)) {
            throw new org.springframework.security.access.AccessDeniedException("Accès non autorisé");
        }

        List<DocumentResponse> documents = documentService.getDocumentsByEleve(eleveId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(documents);
    }

    @GetMapping("/{id}/download")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE', 'MONITEUR', 'ELEVE')")
    public ResponseEntity<Resource> downloadDocument(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails currentUser) throws IOException {
        
        documentService.verifierAccesDocument(id, currentUser.getUserId(), currentUser.getRole());
        Resource resource = documentService.getDocumentAsResource(id);
        
        String contentType = java.nio.file.Files.probeContentType(java.nio.file.Paths.get(resource.getURI()));
        if (contentType == null) {
            contentType = MediaTypeFactory.getMediaType(resource.getFilename())
                    .map(MediaType::toString)
                    .orElse("application/octet-stream");
        }

        System.out.println("📄 [DOCUMENT] Visualisation de l'ID: " + id + " | Type détecté: " + contentType);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }

    @PutMapping("/{id}/valider")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<Void> validerDocument(@PathVariable Long id) {
        documentService.validerDocument(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/refuser")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<Void> refuserDocument(@PathVariable Long id, @RequestParam String motif) {
        documentService.refuserDocument(id, motif);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SECRETAIRE')")
    public ResponseEntity<Void> deleteDocument(@PathVariable Long id) throws IOException {
        documentService.deleteDocument(id);
        return ResponseEntity.noContent().build();
    }

    private DocumentResponse mapToResponse(Document doc) {
        return DocumentResponse.builder()
                .id(doc.getId())
                .type(doc.getType().name())
                .statut(doc.getStatut().name())
                .commentaireRefus(doc.getCommentaireRefus())
                .nomDoc(doc.getNomDoc())
                .taille(doc.getTaille())
                .dateUpload(doc.getDateUpload())
                .eleveId(doc.getEleve().getId())
                .build();
    }
}
