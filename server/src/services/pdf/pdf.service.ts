import PDFDocument from 'pdfkit';
import type { Response } from 'express';
import type { ITrip } from '../../models/index.js';
import { calculateTripBudget } from '../trips/index.js';
import { computeTripDays } from '../../controllers/trips.controller.js';

const COLORS = {
  forest: '#183B36',
  gold: '#D5B88A',
  ivory: '#F7F5EF',
  charcoal: '#26312F',
  muted: '#858B87',
  border: '#E2DDD2',
  white: '#FFFFFF',
};

function fmtMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency.toUpperCase()} ${amount.toLocaleString('en-US')}`;
  }
}

function formatCategory(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function streamTripPdf(trip: ITrip, res: Response): void {
  const safeFilename = trip.title
    .replace(/[^a-zA-Z0-9-_ ]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60) || 'wayyoudream-itinerary';

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}.pdf"`);

  const doc = new PDFDocument({
    size: 'A4',
    margin: 48,
    info: {
      Title: trip.title,
      Author: 'WayYouDream AI',
      Subject: `${trip.destination} Travel Itinerary`,
    },
  });

  doc.pipe(res);

  const pageWidth = doc.page.width;
  const contentWidth = pageWidth - 96;
  const daysCount = computeTripDays(trip.travelDates.startDate, trip.travelDates.endDate);
  const totalTravellers = trip.travellers.adults + trip.travellers.children;
  const breakdown =
    trip.budgetBreakdown ??
    calculateTripBudget({
      currency: trip.currency,
      totalBudget: trip.budget,
      durationDays: daysCount,
      adults: trip.travellers.adults,
      children: trip.travellers.children,
      itinerary: trip.itinerary ?? [],
    });

  // --- Brand Cover Header ---
  doc.rect(0, 0, pageWidth, 162).fill(COLORS.forest);
  doc.rect(0, 158, pageWidth, 4).fill(COLORS.gold);

  doc
    .fillColor(COLORS.gold)
    .font('Helvetica-Bold')
    .fontSize(9)
    .text('WAYYOUDREAM AI  ·  DREAM IT. PLAN IT. LIVE IT.', 48, 36, {
      characterSpacing: 1.4,
    });

  doc
    .fillColor(COLORS.white)
    .font('Times-Bold')
    .fontSize(26)
    .text(trip.title, 48, 60, { width: contentWidth });

  doc
    .fillColor(COLORS.ivory)
    .font('Helvetica')
    .fontSize(11)
    .text(
      `${trip.destination}   ·   ${trip.travelDates.startDate} to ${trip.travelDates.endDate} (${daysCount} days)`,
      48,
      108,
      { width: contentWidth },
    );

  doc
    .fillColor(COLORS.gold)
    .font('Helvetica')
    .fontSize(10)
    .text(
      `${totalTravellers} traveller(s)   ·   Target Budget: ${fmtMoney(trip.budget, trip.currency)}`,
      48,
      128,
      { width: contentWidth },
    );

  doc.y = 186;

  // --- Overview ---
  if (trip.overview) {
    doc.fillColor(COLORS.forest).font('Times-Bold').fontSize(15).text('Trip Overview', 48, doc.y);
    doc.moveDown(0.35);
    doc
      .fillColor(COLORS.charcoal)
      .font('Helvetica')
      .fontSize(10)
      .lineGap(3)
      .text(trip.overview, 48, doc.y, { width: contentWidth });
    doc.moveDown(1);
  }

  // --- Budget Breakdown Summary ---
  if (doc.y > 650) doc.addPage();
  doc.fillColor(COLORS.forest).font('Times-Bold').fontSize(15).text('Estimated Budget Breakdown', 48, doc.y);
  doc
    .fillColor(COLORS.muted)
    .font('Helvetica')
    .fontSize(8)
    .text('Calculated by application code · Estimates only (not live booking rates)', 48, doc.y + 2);
  doc.moveDown(0.5);

  const boxY = doc.y;
  doc.roundedRect(48, boxY, contentWidth, 46, 6).fillAndStroke(COLORS.ivory, COLORS.border);
  const colW = contentWidth / 4;
  const kpis = [
    ['Target Budget', fmtMoney(breakdown.totalBudget, breakdown.currency)],
    ['Estimated Total', fmtMoney(breakdown.estimatedTotal, breakdown.currency)],
    ['Per Traveller', fmtMoney(breakdown.perPerson, breakdown.currency)],
    ['Daily Average', fmtMoney(breakdown.dailyAverage, breakdown.currency)],
  ];
  kpis.forEach(([label, val], idx) => {
    const x = 48 + idx * colW + 10;
    doc.fillColor(COLORS.muted).font('Helvetica').fontSize(7.5).text(label!, x, boxY + 10, { width: colW - 14 });
    doc.fillColor(COLORS.charcoal).font('Helvetica-Bold').fontSize(10.5).text(val!, x, boxY + 23, { width: colW - 14 });
  });

  doc.y = boxY + 56;
  breakdown.categories.forEach((cat) => {
    if (cat.amount <= 0) return;
    doc
      .fillColor(COLORS.charcoal)
      .font('Helvetica')
      .fontSize(9.5)
      .text(`${formatCategory(cat.category)}`, 56, doc.y, { continued: true, width: contentWidth - 16 });
    doc.text(fmtMoney(cat.amount, breakdown.currency), { align: 'right' });
  });
  doc.moveDown(1);

  // --- Daily Itinerary ---
  (trip.itinerary ?? []).forEach((day) => {
    if (doc.y > 680) doc.addPage();

    doc
      .rect(48, doc.y, contentWidth, 28)
      .fill(COLORS.forest);
    const headerY = doc.y;
    doc
      .fillColor(COLORS.gold)
      .font('Helvetica-Bold')
      .fontSize(9)
      .text(`DAY ${day.dayNumber}${day.date ? `  ·  ${day.date}` : ''}`, 58, headerY + 9, {
        continued: true,
      });
    doc
      .fillColor(COLORS.white)
      .font('Times-Bold')
      .fontSize(12)
      .text(`   ${day.title}`, { width: contentWidth - 30 });
    doc.y = headerY + 36;

    if (day.summary) {
      doc
        .fillColor(COLORS.muted)
        .font('Helvetica-Oblique')
        .fontSize(9)
        .text(day.summary, 48, doc.y, { width: contentWidth });
      doc.moveDown(0.5);
    }

    day.activities.forEach((act) => {
      if (doc.y > 710) doc.addPage();
      const label = `${act.slot.toUpperCase()}${act.suggestedStartTime ? ` · ${act.suggestedStartTime}` : ''}`;
      const badgeText = act.source === 'provider_verified' ? 'Verified' : act.source === 'user_added' ? 'Custom' : 'AI Suggestion';
      const costText = act.estimatedCost
        ? act.estimatedCost.amount === 0
          ? 'Free (Est.)'
          : `Est. ${fmtMoney(act.estimatedCost.amount, act.estimatedCost.currency)}`
        : '';

      doc
        .fillColor(COLORS.forest)
        .font('Helvetica-Bold')
        .fontSize(8)
        .text(`${label}   [${badgeText}]${costText ? `   ·   ${costText}` : ''}`, 54, doc.y, {
          width: contentWidth - 12,
        });
      doc
        .fillColor(COLORS.charcoal)
        .font('Times-Bold')
        .fontSize(11.5)
        .text(act.title, 54, doc.y + 1, { width: contentWidth - 12 });
      doc
        .fillColor(COLORS.charcoal)
        .font('Helvetica')
        .fontSize(9)
        .lineGap(2)
        .text(act.description, 54, doc.y + 1, { width: contentWidth - 12 });
      if (act.place?.name) {
        doc
          .fillColor(COLORS.muted)
          .font('Helvetica')
          .fontSize(8)
          .text(`Place: ${act.place.name}${act.place.formattedAddress ? ` — ${act.place.formattedAddress}` : ''}`, 54, doc.y + 2, {
            width: contentWidth - 12,
          });
      }
      if (act.notes) {
        doc
          .fillColor(COLORS.muted)
          .font('Helvetica-Oblique')
          .fontSize(8)
          .text(`Note: ${act.notes}`, 54, doc.y + 1, { width: contentWidth - 12 });
      }
      doc.moveDown(0.6);
    });

    if (day.tips.length > 0) {
      if (doc.y > 720) doc.addPage();
      doc.fillColor(COLORS.forest).font('Helvetica-Bold').fontSize(8.5).text(`Day ${day.dayNumber} Tips:`, 54, doc.y);
      day.tips.forEach((tip) => {
        doc.fillColor(COLORS.muted).font('Helvetica').fontSize(8.5).text(`• ${tip}`, 60, doc.y, { width: contentWidth - 20 });
      });
    }
    doc.moveDown(0.9);
  });

  // --- Verified Stays & Dining (if attached) ---
  const appendPlaceSection = (heading: string, places: ITrip['hotels']) => {
    if (!places || places.length === 0) return;
    if (doc.y > 680) doc.addPage();
    doc.fillColor(COLORS.forest).font('Times-Bold').fontSize(14).text(heading, 48, doc.y);
    doc.moveDown(0.35);
    places.slice(0, 6).forEach((p) => {
      if (doc.y > 725) doc.addPage();
      const ratingText = typeof p.rating === 'number' ? ` · ★ ${p.rating.toFixed(1)}` : '';
      doc.fillColor(COLORS.charcoal).font('Helvetica-Bold').fontSize(9.5).text(`${p.name}${ratingText}`, 54, doc.y);
      if (p.formattedAddress) {
        doc.fillColor(COLORS.muted).font('Helvetica').fontSize(8.5).text(p.formattedAddress, 54, doc.y);
      }
      doc.moveDown(0.3);
    });
    doc.moveDown(0.6);
  };

  appendPlaceSection('Verified Accommodation Options', trip.hotels);
  appendPlaceSection('Verified Dining Recommendations', trip.restaurants);

  // --- General Tips ---
  if (trip.generalTips?.length) {
    if (doc.y > 690) doc.addPage();
    doc.fillColor(COLORS.forest).font('Times-Bold').fontSize(14).text('Important Travel Tips', 48, doc.y);
    doc.moveDown(0.3);
    trip.generalTips.forEach((tip) => {
      if (doc.y > 735) doc.addPage();
      doc.fillColor(COLORS.charcoal).font('Helvetica').fontSize(9).text(`• ${tip}`, 54, doc.y, { width: contentWidth - 12 });
    });
  }

  // --- Footer disclaimer ---
  doc.moveDown(1.2);
  doc
    .fillColor(COLORS.muted)
    .font('Helvetica')
    .fontSize(7.5)
    .text(
      'WayYouDream AI — Verify opening hours, entry fees, and booking availability directly with providers before travel.',
      48,
      doc.y,
      { align: 'center', width: contentWidth },
    );

  doc.end();
}
