package com.autoecole.service.utilisateur;

import com.autoecole.entity.Document;
import com.autoecole.entity.enums.TypeRole;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.util.List;

public interface IDocumentService {
    Document uploadDocument(Long eleveId, MultipartFile file, String typeStr) throws IOException;
    void validerDocument(Long id);
    void refuserDocument(Long id, String motif);
    Resource getDocumentAsResource(Long id) throws MalformedURLException;
    List<Document> getDocumentsByEleve(Long eleveId);
    void deleteDocument(Long id) throws IOException;
    void verifierAccesDocument(Long documentId, Long currentUserId, TypeRole role);
}
