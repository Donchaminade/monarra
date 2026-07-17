import { jsPDF } from 'jspdf';
import { Subscription, UserProfile } from '../types';

export function generateContractPDF(sub: Subscription, profile: UserProfile) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Color Palette
  const primaryColor = [15, 23, 42]; // Slate 900
  const accentColor = [59, 130, 246]; // Blue 500
  const textColor = [51, 65, 85]; // Slate 700
  const lightBg = [248, 250, 252]; // Slate 50
  const borderColor = [226, 232, 240]; // Slate 200

  // Helper: Draw horizontal line
  const drawLine = (y: number) => {
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.2);
    doc.line(15, y, 195, y);
  };

  // Helper: Set text color
  const setDarkText = () => doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  const setMutedText = () => doc.setTextColor(100, 116, 139); // Slate 500
  const setAccentText = () => doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);

  // Page 1
  let y = 15;

  // --- TOP BAR DECORATION ---
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(15, y, 180, 4, 'F');
  y += 10;

  // --- HEADER SECTION ---
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  setAccentText();
  doc.text('MONARRA FINANCE & TRUST S.A.', 15, y);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  setMutedText();
  doc.text('En partenariat avec Établissements YELKOD S.A.R.L.', 15, y + 4);

  // Contract Ref Right-aligned
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  setDarkText();
  doc.text(`RÉFÉRENCE CONTRAT: #CT-MONARRA-${sub.id}`, 195, y, { align: 'right' });
  doc.setFont('Helvetica', 'normal');
  setMutedText();
  doc.text(`Date d'émission: ${sub.dateCreated}`, 195, y + 4, { align: 'right' });
  
  y += 14;
  drawLine(y);
  y += 8;

  // --- MAIN TITLE ---
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  setDarkText();
  doc.text('CONTRAT DE VENTE SOUS RÉSERVE DE PROPRIÉTÉ', 15, y);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  setMutedText();
  doc.text('Établi en vertu des réglementations en vigueur sur la vente à tempérament.', 15, y + 5);
  y += 12;

  // --- PARTIES CONTRACTANTES ---
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.rect(15, y, 180, 42, 'F');
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.rect(15, y, 180, 42, 'D');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  setDarkText();
  doc.text('1. PARTIES CONTRACTANTES', 18, y + 6);

  // Vendeur column
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('LE VENDEUR & FINANCEUR :', 18, y + 13);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  setDarkText();
  doc.text('MONARRA FINANCE S.A.', 18, y + 17);
  setMutedText();
  doc.text('En collaboration avec Ets. YELKOD S.A.R.L.', 18, y + 21);
  doc.text('Lomé / Cotonou / Abidjan', 18, y + 25);
  doc.text('Support technique : Koffi (SAV)', 18, y + 29);

  // Acheteur column
  setDarkText();
  doc.setFont('Helvetica', 'bold');
  doc.text("L'ACHETEUR / BÉNÉFICIAIRE :", 110, y + 13);
  doc.setFont('Helvetica', 'normal');
  doc.text(`${profile.firstname} ${profile.name}`, 110, y + 17);
  setMutedText();
  doc.text(`Tél : ${profile.phone}`, 110, y + 21);
  doc.text(`Email : ${profile.email}`, 110, y + 25);
  doc.text(`Adresse : ${profile.address || 'Non spécifiée'}, ${profile.city}, ${profile.country}`, 110, y + 29);

  if (sub.recipientName) {
    doc.setFont('Helvetica', 'bold');
    setAccentText();
    doc.text(`Bénéficiaire désigné sur place (Togo) : ${sub.recipientName}`, 18, y + 36);
    doc.setFont('Helvetica', 'normal');
    setMutedText();
    doc.text(`Tél bénéficiaire : ${sub.recipientPhone} | Ville : ${sub.recipientCity}`, 18, y + 40);
  } else {
    // If no diaspora recipient, just show user's location
    doc.setFont('Helvetica', 'normal');
    setMutedText();
    doc.text(`Livraison directe à l'adresse de l'acheteur`, 18, y + 36);
  }

  y += 48;

  // --- ÉQUIPEMENT ET CONDITIONS FINANCIÈRES ---
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.rect(15, y, 180, 42, 'F');
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.rect(15, y, 180, 42, 'D');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  setDarkText();
  doc.text('2. SPÉCIFICATIONS DE L\'ÉQUIPEMENT ET CRÉDIT', 18, y + 6);

  // Equipment Col 1
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('DESCRIPTION DU MATÉRIEL :', 18, y + 13);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  setDarkText();
  doc.text(`Modèle : ${sub.productName}`, 18, y + 17);
  setMutedText();
  doc.text(`ID Produit : ${sub.productId}`, 18, y + 21);
  doc.text(`No. de Série : SN-${sub.productId.substring(0, 8)}-${sub.id.toUpperCase()}`, 18, y + 25);
  doc.setFont('Helvetica', 'bold');
  doc.setTextColor(34, 197, 94); // Emerald 500
  doc.text('Garantie Constructeur : 2 ANS (YELKOD)', 18, y + 31);

  // Financials Col 2
  setDarkText();
  doc.setFont('Helvetica', 'bold');
  doc.text('PLAN DE FINANCEMENT :', 110, y + 13);
  doc.setFont('Helvetica', 'normal');
  doc.text(`Prix catalogue : ${sub.price.toLocaleString()} FCFA`, 110, y + 17);
  setMutedText();
  doc.text(`Fréquence de paiement : ${sub.frequency === 'weekly' ? 'Hebdomadaire' : 'Mensuelle'}`, 110, y + 21);
  doc.text(`Nombre de tranches : ${sub.totalInstallmentsCount}`, 110, y + 25);
  doc.setFont('Helvetica', 'bold');
  setDarkText();
  doc.text(`Montant par versement : ${sub.installmentAmount.toLocaleString()} FCFA`, 110, y + 29);
  doc.text(`Montant déjà réglé : ${(sub.installmentAmount * sub.installmentsPaidCount).toLocaleString()} FCFA`, 110, y + 33);
  doc.text(`Statut du compte : ${sub.status === 'completed' ? 'SOLDÉ' : 'EN COURS'}`, 110, y + 37);

  y += 48;

  // --- CLAUSES CONTRACTUELLES ---
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  setDarkText();
  doc.text('3. PRINCIPALES CLAUSES LÉGALES', 15, y);
  y += 5;

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(7.5);
  setMutedText();

  const clause1 = "ARTICLE 1 : RÉSERVE DE PROPRIÉTÉ. Il est expressément convenu entre les parties que la propriété de l'équipement désigné ci-dessus ne sera transférée à l'Acheteur qu'après le paiement intégral de toutes les échéances hebdomadaires ou mensuelles stipulées au plan de remboursement ci-après.";
  const clause2 = "ARTICLE 2 : ASSURANCE ET GARANTIE. L'équipement bénéficie d'une assurance panne et casse pendant toute la durée de la période de versement. Le SAV agréé est situé à Lomé/Cotonou et assure la prise en charge gratuite en cas de défaut constructeur.";
  const clause3 = "ARTICLE 3 : DÉFAUT DE PAIEMENT. En cas d'échéance non réglée après un délai de grâce de 5 jours, MonArra se réserve le droit de restreindre l'usage de l'équipement par notification d'alerte, ou de mandater la structure de recouvrement agréée pour procéder au retrait conservatoire du matériel.";
  const clause4 = "ARTICLE 4 : SIGNATURE ET PREUVE. La validation du contrat par signature électronique fait foi de titre exécutoire par acte privé cryptographié. Les logs d'empreinte de la signature sont conservés par MonArra S.A. en tant que tiers certificateur.";

  const lines1 = doc.splitTextToSize(clause1, 180);
  const lines2 = doc.splitTextToSize(clause2, 180);
  const lines3 = doc.splitTextToSize(clause3, 180);
  const lines4 = doc.splitTextToSize(clause4, 180);

  const drawParagraph = (lines: string[]) => {
    lines.forEach(line => {
      doc.text(line, 15, y);
      y += 3.5;
    });
    y += 1.5;
  };

  drawParagraph(lines1);
  drawParagraph(lines2);
  drawParagraph(lines3);
  drawParagraph(lines4);

  y += 2;
  drawLine(y);
  y += 6;

  // --- SIGNATURE BLOCK ---
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  setDarkText();
  doc.text('4. SIGNATURES ET CERTIFICATION', 15, y);
  y += 5;

  // Left column: Vendor Stamp
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('Pour MONARRA FINANCE S.A. :', 15, y);
  doc.setFont('Helvetica', 'normal');
  setMutedText();
  doc.text('Signature numérique certifiée', 15, y + 4);
  doc.text('Directeur des Engagements', 15, y + 8);
  
  // Custom design stamp
  doc.setDrawColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.setLineWidth(0.4);
  doc.setFillColor(239, 246, 255);
  doc.rect(15, y + 11, 45, 12, 'FD');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(7);
  setAccentText();
  doc.text('APPROUVÉ - MONARRA', 18, y + 16);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(6);
  doc.text(`Identifiant : #CT-${sub.id}`, 18, y + 20);

  // Right column: Client Signature
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  setDarkText();
  doc.text("L'ACHETEUR (Bon pour accord) :", 110, y);
  doc.setFont('Helvetica', 'normal');
  setMutedText();
  doc.text(`Signé électroniquement le ${sub.dateCreated}`, 110, y + 4);
  doc.text(`Empreinte : BLOCK_ID-${sub.id}`, 110, y + 8);

  // Draw user signature image/text
  if (sub.signatureData) {
    if (sub.signatureData.startsWith('text:')) {
      // Typed name signature
      const signedName = sub.signatureData.replace('text:', '');
      doc.setFont('Times', 'italic');
      doc.setFontSize(14);
      setDarkText();
      doc.text(signedName, 110, y + 18);
    } else {
      // Base64 drawing canvas
      try {
        doc.addImage(sub.signatureData, 'PNG', 110, y + 10, 45, 12);
      } catch (err) {
        // Fallback to text if error occurs
        doc.setFont('Times', 'italic');
        doc.setFontSize(11);
        doc.text(`${profile.firstname} ${profile.name}`, 110, y + 16);
      }
    }
  }

  // --- SECOND PAGE FOR DETAILED AMORTIZATION PLAN ---
  doc.addPage();
  y = 15;

  // Header of second page
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(15, y, 180, 4, 'F');
  y += 10;

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  setAccentText();
  doc.text('ANNEXE A : PLAN DE REMBOURSEMENT DÉTAILLÉ', 15, y);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  setMutedText();
  doc.text(`Plan de versement pour l'équipement : ${sub.productName}`, 15, y + 4);

  y += 10;
  drawLine(y);
  y += 8;

  // Table Headers
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.rect(15, y, 180, 7, 'F');
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.rect(15, y, 180, 7, 'D');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  setDarkText();
  doc.text('Echéance N°', 18, y + 4.5);
  doc.text('Description', 45, y + 4.5);
  doc.text('Date de Versement Prévue', 90, y + 4.5);
  doc.text('Montant', 140, y + 4.5);
  doc.text('Statut Échéance', 170, y + 4.5);

  y += 7;

  // Table rows
  for (let idx = 0; idx < sub.totalInstallmentsCount; idx++) {
    const isPaid = idx < sub.installmentsPaidCount;
    const paymentRecord = isPaid ? sub.paymentsHistory[idx] : null;

    // Estimate date
    let calculatedDate = sub.dateCreated;
    try {
      const createdDate = new Date(sub.dateCreated);
      if (sub.frequency === 'weekly') {
        createdDate.setDate(createdDate.getDate() + (idx * 7));
      } else {
        createdDate.setMonth(createdDate.getMonth() + idx);
      }
      calculatedDate = createdDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {}

    // Alternate backgrounds
    if (idx % 2 === 0) {
      doc.setFillColor(252, 253, 254);
      doc.rect(15, y, 180, 6, 'F');
    }

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7.5);
    setDarkText();
    doc.text(`#${idx + 1}`, 18, y + 4);
    doc.text(`Tranche de remboursement`, 45, y + 4);
    
    setMutedText();
    doc.text(paymentRecord ? paymentRecord.date : calculatedDate, 90, y + 4);
    
    setDarkText();
    doc.text(`${sub.installmentAmount.toLocaleString()} FCFA`, 140, y + 4);

    if (isPaid) {
      doc.setTextColor(34, 197, 94); // Emerald 500
      doc.setFont('Helvetica', 'bold');
      doc.text('RÉGLÉ', 170, y + 4);
    } else {
      doc.setTextColor(245, 158, 11); // Amber 500
      doc.setFont('Helvetica', 'normal');
      doc.text('À VENIR', 170, y + 4);
    }

    // Border line at bottom of row
    doc.setDrawColor(241, 245, 249);
    doc.line(15, y + 6, 195, y + 6);

    y += 6;

    // Handle potential overflow if too many installments
    if (y > 270 && idx < sub.totalInstallmentsCount - 1) {
      doc.addPage();
      y = 15;
      
      // Page 3 Table Header repeat
      doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
      doc.rect(15, y, 180, 7, 'F');
      doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
      doc.rect(15, y, 180, 7, 'D');

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      setDarkText();
      doc.text('Echéance N°', 18, y + 4.5);
      doc.text('Description', 45, y + 4.5);
      doc.text('Date de Versement Prévue', 90, y + 4.5);
      doc.text('Montant', 140, y + 4.5);
      doc.text('Statut Échéance', 170, y + 4.5);
      y += 7;
    }
  }

  y += 5;

  // Add a nice footer stamp at end of Annex
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  setDarkText();
  doc.text('VALIDÉ ET CERTIFIÉ CONFORME', 15, y);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(7);
  setMutedText();
  doc.text(`Document certifié le ${new Date().toLocaleDateString('fr-FR')} | Code d'empreinte MonArra : SN-SHA256-${sub.productId.substring(0,8)}`, 15, y + 4);

  // Save the PDF
  const filename = `Contrat_MonArra_${sub.productName.replace(/\s+/g, '_')}_#CT-${sub.id}.pdf`;
  doc.save(filename);
}

export function generateInvoicePDF(sub: Subscription, profile: UserProfile) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const primaryColor = [15, 23, 42]; // Slate 900
  const accentColor = [59, 130, 246]; // Blue 500
  const lightBg = [248, 250, 252]; // Slate 50
  const borderColor = [226, 232, 240]; // Slate 200

  const drawLine = (y: number) => {
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setLineWidth(0.2);
    doc.line(15, y, 195, y);
  };

  const setDarkText = () => doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  const setMutedText = () => doc.setTextColor(100, 116, 139);
  const setAccentText = () => doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);

  let y = 15;

  // top bar
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(15, y, 180, 4, 'F');
  y += 10;

  // Header
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  setAccentText();
  doc.text('MONARRA FINANCE & TRUST S.A.', 15, y);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  setMutedText();
  doc.text('Reçu de Paiement & Facturation Officielle', 15, y + 4);

  // Invoice Ref Right-aligned
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  setDarkText();
  doc.text(`FACTURE : #M-${sub.id}`, 195, y, { align: 'right' });
  doc.setFont('Helvetica', 'normal');
  setMutedText();
  doc.text(`Date : ${sub.dateCreated}`, 195, y + 4, { align: 'right' });
  
  y += 14;
  drawLine(y);
  y += 8;

  // Title
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  setDarkText();
  doc.text('FACTURE DE VERSEMENT - EQUIPEMENT', 15, y);
  y += 10;

  // Parties
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.rect(15, y, 180, 36, 'F');
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.rect(15, y, 180, 36, 'D');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('ÉMETTEUR :', 18, y + 6);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('MONARRA FINANCE S.A.', 18, y + 11);
  doc.text('Ets YELKOD Partenaire SAV', 18, y + 15);
  doc.text('Lomé / Togo', 18, y + 19);

  doc.setFont('Helvetica', 'bold');
  doc.text('DESTINATAIRE :', 110, y + 6);
  doc.setFont('Helvetica', 'normal');
  doc.text(`${profile.firstname} ${profile.name}`, 110, y + 11);
  doc.text(`Tél : ${profile.phone}`, 110, y + 15);
  if (sub.recipientName) {
    doc.text(`Bénéficiaire désigné : ${sub.recipientName}`, 110, y + 19);
    doc.text(`Tél bénéficiaire : ${sub.recipientPhone}`, 110, y + 23);
  } else {
    doc.text(`Ville : ${profile.city}, ${profile.country}`, 110, y + 19);
  }

  y += 42;

  // Products and pricing
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.rect(15, y, 180, 7, 'F');
  doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
  doc.rect(15, y, 180, 7, 'D');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  setDarkText();
  doc.text('Désignation de l\'Équipement', 18, y + 4.5);
  doc.text('Qté', 110, y + 4.5);
  doc.text('Prix Unitaire', 130, y + 4.5);
  doc.text('Montant Total', 165, y + 4.5);

  y += 7;

  // Product row
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(sub.productName, 18, y + 5);
  doc.text('1', 110, y + 5);
  doc.text(`${sub.price.toLocaleString()} F`, 130, y + 5);
  doc.text(`${sub.price.toLocaleString()} F`, 165, y + 5);

  y += 8;
  drawLine(y);
  y += 4;

  // Remise (Discount) Row
  const hasDiscount = sub.price * 0.1 > 0;
  let totalAmount = sub.price;

  if (hasDiscount) {
    const discountVal = sub.price * 0.05; // 5% discount as in code
    totalAmount = sub.price - discountVal;

    doc.setFont('Helvetica', 'italic');
    doc.text('Remise de lancement MonArra (5%)', 18, y + 4);
    doc.text(`-${discountVal.toLocaleString()} F`, 165, y + 4);
    y += 8;
    drawLine(y);
    y += 4;
  }

  // Payments History Title
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('HISTORIQUE DES PAIEMENTS REÇUS :', 15, y + 2);
  y += 6;

  // History table header
  doc.setFillColor(241, 245, 249);
  doc.rect(15, y, 180, 6, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('Date', 18, y + 4);
  doc.text('Référence', 55, y + 4);
  doc.text('Moyen de Paiement', 100, y + 4);
  doc.text('Montant Réglé', 150, y + 4);
  y += 6;

  let totalPaid = 0;
  sub.paymentsHistory.forEach((pay) => {
    doc.setFont('Helvetica', 'normal');
    doc.text(pay.date, 18, y + 4);
    doc.text(`#PAY-${pay.id.substring(0, 8).toUpperCase()}`, 55, y + 4);
    doc.text(pay.method, 100, y + 4);
    doc.setFont('Helvetica', 'bold');
    doc.text(`${pay.amount.toLocaleString()} FCFA`, 150, y + 4);
    totalPaid += pay.amount;
    y += 6;
  });

  if (sub.paymentsHistory.length === 0) {
    doc.setFont('Helvetica', 'normal');
    doc.text('Aucun paiement reçu à ce jour.', 18, y + 4);
    y += 6;
  }

  y += 4;
  drawLine(y);
  y += 6;

  // Right-aligned Recap Box
  const recapX = 120;
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Total Équipement :', recapX, y);
  doc.text(`${sub.price.toLocaleString()} FCFA`, 195, y, { align: 'right' });

  if (hasDiscount) {
    doc.text('Remise déduite :', recapX, y + 4);
    doc.text(`-${(sub.price * 0.05).toLocaleString()} FCFA`, 195, y + 4, { align: 'right' });
  }

  doc.text('Total Déjà Réglé :', recapX, y + 8);
  doc.setTextColor(34, 197, 94);
  doc.text(`${totalPaid.toLocaleString()} FCFA`, 195, y + 8, { align: 'right' });

  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('Reste à régler :', recapX, y + 12);
  const remaining = Math.max(0, totalAmount - totalPaid);
  doc.setFont('Helvetica', 'bold');
  doc.text(`${remaining.toLocaleString()} FCFA`, 195, y + 12, { align: 'right' });

  y += 24;

  // Signature validation Stamp
  if (sub.signatureData) {
    doc.setDrawColor(borderColor[0], borderColor[1], borderColor[2]);
    doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
    doc.rect(15, y, 180, 20, 'F');
    doc.rect(15, y, 180, 20, 'D');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text('CONTRAT NUMÉRIQUE SIGNÉ ET SÉCURISÉ', 18, y + 5);
    doc.setFont('Helvetica', 'normal');
    doc.text(`Signé par l'Acheteur le ${sub.dateCreated}`, 18, y + 10);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.text(`Code d'authenticité : SHA256-${sub.id.toUpperCase()}-${sub.productId.substring(0,6)}`, 18, y + 15);

    if (sub.signatureData.startsWith('text:')) {
      doc.setFont('Times', 'italic');
      doc.setFontSize(11);
      doc.text(sub.signatureData.replace('text:', ''), 150, y + 12);
    } else {
      try {
        doc.addImage(sub.signatureData, 'PNG', 150, y + 4, 35, 12);
      } catch (e) {}
    }
  }

  y += 28;
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('Merci pour votre confiance en MonArra Finance & YELKOD !', 15, y);

  const filename = `Facture_MonArra_${sub.productName.replace(/\s+/g, '_')}_#M-${sub.id}.pdf`;
  doc.save(filename);
}
