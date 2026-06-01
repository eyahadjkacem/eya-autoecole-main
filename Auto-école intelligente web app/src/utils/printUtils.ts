import { PaiementDTO } from '../services/paiementService';

export const printReceipt = (paiement: PaiementDTO) => {
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    const isAttente = paiement.statut === 'EN_ATTENTE';
    printWindow.document.write(`
      <html>
        <head>
          <title>Reçu N° ${paiement.numeroRecu}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; max-width: 800px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #333; padding-bottom: 20px; }
            .header h1 { margin: 0; font-size: 24px; color: #1f2937; }
            .header h2 { margin: 10px 0 0 0; font-size: 18px; color: #4b5563; }
            .receipt-info { display: flex; justify-content: space-between; margin-bottom: 30px; font-size: 14px; }
            .details { margin-bottom: 40px; line-height: 1.8; background: #f9fafb; padding: 20px; border-radius: 8px; }
            .amount { font-size: 24px; font-weight: bold; text-align: right; margin-top: 30px; border-top: 2px dashed #ccc; padding-top: 20px; color: #059669; }
            .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #6b7280; }
            .badge-valid { color: #059669; font-weight: bold; }
            .badge-attente { color: #d97706; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>AUTO-ÉCOLE INTELLIGENTE</h1>
            <h2>REÇU DE PAIEMENT</h2>
          </div>
          <div class="receipt-info">
            <div><strong>N° Reçu :</strong> ${paiement.numeroRecu}</div>
            <div><strong>Date :</strong> ${paiement.datePaiement}</div>
          </div>
          <div class="details">
            <p><strong>Élève :</strong> ${paiement.eleveNom || 'N/A'}</p>
            <p><strong>Contrat concerné :</strong> ${paiement.contratNumero || 'N/A'}</p>
            <p><strong>Mode de paiement :</strong> ${paiement.modePaiement}</p>
            <p><strong>Statut :</strong> <span class="${isAttente ? 'badge-attente' : 'badge-valid'}">${isAttente ? 'En Attente' : 'Validé'}</span></p>
          </div>
          <div class="amount">
            Montant payé : ${paiement.montant.toLocaleString()} TND
          </div>
          <div class="footer">
            <p>Merci de votre confiance.</p>
            <p>Document généré automatiquement le ${new Date().toLocaleDateString()}</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  }
};
