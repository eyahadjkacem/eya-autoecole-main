package com.autoecole.service.utilisateur;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Value("${app.mail.from}")
    private String fromEmail;

    /**
     * Envoie un email HTML basé sur un template Thymeleaf.
     */
    public boolean sendHtmlEmail(String to, String subject, String templateName, Map<String, Object> variables) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            Context context = new Context();
            context.setVariables(variables);
            String htmlContent = templateEngine.process(templateName, context);

            helper.setFrom(fromEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("📧 [EMAIL] Envoyé avec succès à : {} | Sujet : {}", to, subject);
            return true;
        } catch (MessagingException e) {
            log.error("❌ [EMAIL ERROR] Échec de l'envoi à : {} | Erreur : {}", to, e.getMessage());
            return false;
        } catch (Exception e) {
            log.error("❌ [EMAIL ERROR] Une erreur inattendue est survenue lors de l'envoi à : {}", to, e);
            return false;
        }
    }
}
