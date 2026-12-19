/**
 * @file src/faq_drawer.tsx
 * @description Compact Collapsible Quick Legal Rights & FAQs Accordion/Drawer.
 *
 * Surfaces everyday workplace legal Q&As derived directly from the grounded
 * knowledge base (`src/knowledge/quick_legal_faqs.md`) plus an embedded compact
 * view of the location-matched **Free Legal Aid & Advocates Near You** card
 * (`src/legal_aid_directory.tsx`) so users can browse trustworthy rights
 * information and reach free lawyers in `EN`, `HI`, or `MR` even before
 * uploading evidence.
 *
 * Use Cases:
 * - Answering urgent questions on workplaces with <10 employees / no IC,
 *   final settlement deadlines, WhatsApp-only proof, HR retaliation,
 *   Section 12 free legal aid eligibility, and when to contact SHe-Box,
 *   Labour Commissioner, NCW (`14490`), NALSA (`15100`), Cyber Crime (`1930`),
 *   `181`, or `112`.
 * - Matches exact Stitch surface, border, typography, and verified-teal tokens.
 */

import { useState } from 'react';
import { CONFIG } from './config';
import { LegalAidDirectoryCard } from './legal_aid_directory';
import { logFunctionCall } from './logger';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  source: string;
}

interface FaqCopyBundle {
  heading: string;
  subheading: string;
  showDirectoryLabel: string;
  hideDirectoryLabel: string;
  items: FaqItem[];
}

const FAQ_CONTENT: Record<'en' | 'hi' | 'mr', FaqCopyBundle> = {
  en: {
    heading: 'Quick Legal Rights & FAQs',
    subheading: 'Grounded plain-language answers & free legal aid for formal & gig-sector women',
    showDirectoryLabel: 'View Free Legal Aid & Advocates Near You',
    hideDirectoryLabel: 'Hide Free Legal Aid Directory',
    items: [
      {
        id: 'faq-ic',
        question: 'What if my company has fewer than 10 employees or no IC?',
        answer:
          'You are still protected under the POSH Act, 2013. If your workplace has under 10 staff, no Internal Committee, is informal/gig work, or the complaint is against the owner directly, file with the Local Committee (District Officer) or via SHe-Box.',
        source: 'POSH Act, 2013',
      },
      {
        id: 'faq-fnf',
        question: 'What if my employer refuses to pay my final settlement after I resign?',
        answer:
          'Under the Code on Wages, 2019, earned wages must be paid within 2 working days of resignation, dismissal, or termination. Send a written demand requesting acknowledgment and, if unpaid, file a claim with the Labour Commissioner (3-year window).',
        source: 'Code on Wages, 2019',
      },
      {
        id: 'faq-whatsapp',
        question: 'What if I only have WhatsApp chats and no formal written contract?',
        answer:
          'Save clear screenshots showing phone numbers/names, dates, and timestamps before deleting anything or leaving groups. Pair them with UPI/bank payout proof, call logs, shift photos, app screens, and witness names.',
        source: 'Evidence Guide',
      },
      {
        id: 'faq-retaliation',
        question: 'What if HR ignores my complaint or retaliates against me?',
        answer:
          'You can request interim relief under the POSH Act (transfer, up to 3 months paid leave, or blocking appraisal interference). Log every ignored message or shift cut and escalate to the Local Committee, SHe-Box, Labour Commissioner, or NCW (14490).',
        source: 'POSH Act, 2013',
      },
      {
        id: 'faq-section12',
        question: 'How do I get a free lawyer under Section 12 of the Legal Services Authorities Act, 1987?',
        answer:
          'Every woman in India is eligible for free legal aid regardless of income. Call NALSA toll-free on 15100 to connect with Panel Lawyers, apply online at nalsa.gov.in, or walk into your nearest District Legal Services Authority (DLSA) / Taluk Legal Services Committee (TLSC) helpdesk.',
        source: 'Legal Services Authorities Act, 1987',
      },
      {
        id: 'faq-helplines',
        question: 'When should I use SHe-Box, Labour Commissioner, NCW, NALSA (15100), or 112 / 181?',
        answer: `Tap ${CONFIG.helplines[0].phone} for immediate danger; ${CONFIG.helplines[1].phone} for 24×7 women distress help; 15100 for free NALSA lawyers; 1930 for cyber crime/online harassment; SHe-Box for workplace harassment complaints; Labour Commissioner for wage/overtime (2×)/maternity claims; and NCW (${CONFIG.helplines[2].phone}) for severe inaction or retaliation.`,
        source: 'Escalation Matrix',
      },
    ],
  },
  hi: {
    heading: 'त्वरित कानूनी अधिकार और सामान्य प्रश्न (FAQs)',
    subheading: 'संगठित और गिग सेक्टर की महिलाओं के लिए सरल उत्तर व निःशुल्क कानूनी सहायता',
    showDirectoryLabel: 'अपने पास निःशुल्क कानूनी सहायता और वकील देखें',
    hideDirectoryLabel: 'निःशुल्क कानूनी सहायता सूची छिपाएँ',
    items: [
      {
        id: 'faq-ic',
        question: 'यदि मेरी कंपनी में 10 से कम कर्मचारी हैं या कोई IC नहीं है तो क्या करें?',
        answer:
          'POSH अधिनियम, 2013 के तहत आप फिर भी सुरक्षित हैं। 10 से कम कर्मचारियों, गिग/अनौपचारिक काम या मालिक के खिलाफ शिकायत होने पर जिला अधिकारी की लोकल कमेटी (LC) या SHe-Box पोर्टल पर शिकायत दर्ज करें।',
        source: 'POSH Act, 2013',
      },
      {
        id: 'faq-fnf',
        question: 'इस्तीफे के बाद नियोक्ता अंतिम भुगतान (Final Settlement) न दे तो?',
        answer:
          'वेतन संहिता, 2019 के अनुसार इस्तीफे या बर्खास्तगी के 2 कार्यदिवसों के भीतर बकाया वेतन देना अनिवार्य है। लिखित मांग भेजें और भुगतान न होने पर 3 वर्षों के भीतर लेबर कमिश्नर के पास दावा दायर करें।',
        source: 'Code on Wages, 2019',
      },
      {
        id: 'faq-whatsapp',
        question: 'यदि मेरे पास लिखित कॉन्ट्रैक्ट नहीं है, केवल व्हाट्सएप चैट है तो?',
        answer:
          'फोन नंबर, नाम, तारीख और समय दिखने वाले स्क्रीनशॉट तुरंत सुरक्षित रखें। साथ में UPI/बैंक भुगतान इतिहास, कॉल लॉग, शिफ्ट फोटो और सहकर्मियों के नाम सहेजें।',
        source: 'साक्ष्य गाइड',
      },
      {
        id: 'faq-retaliation',
        question: 'यदि HR मेरी शिकायत अनदेखी करे या बदला ले (जैसे शिफ्ट काटना)?',
        answer:
          'POSH अधिनियम के तहत आप अंतरिम राहत (ट्रांसफर, 3 महीने तक सवैतनिक अवकाश, या मूल्यांकन सुरक्षा) मांग सकती हैं। हर घटना लॉग करें और लोकल कमेटी, SHe-Box, लेबर कमिश्नर या NCW (14490) से संपर्क करें।',
        source: 'POSH Act, 2013',
      },
      {
        id: 'faq-section12',
        question: 'धारा 12 (Legal Services Authorities Act, 1987) के तहत निःशुल्क वकील कैसे मिलेगा?',
        answer:
          'भारत में प्रत्येक महिला, आय की परवाह किए बिना, निःशुल्क कानूनी सहायता की पात्र है। टोल-फ्री NALSA हेल्पलाइन 15100 पर कॉल करें, nalsa.gov.in पर ऑनलाइन आवेदन करें, या निकटतम DLSA / TLSC सहायता डेस्क पर जाएं।',
        source: 'Legal Services Authorities Act, 1987',
      },
      {
        id: 'faq-helplines',
        question: 'SHe-Box, लेबर कमिश्नर, NCW, NALSA (15100) या 112 / 181 कब उपयोग करें?',
        answer: `तत्काल शारीरिक खतरे में ${CONFIG.helplines[0].phone}, 24×7 सहायता के लिए ${CONFIG.helplines[1].phone}, निःशुल्क वकील के लिए 15100, साइबर अपराध के लिए 1930, उत्पीड़न शिकायत के लिए SHe-Box, वेतन/ओवरटाइम/मातृत्व के लिए लेबर कमिश्नर, और गंभीर अनदेखी पर NCW (${CONFIG.helplines[2].phone})।`,
        source: 'हेल्पलाइन गाइड',
      },
    ],
  },
  mr: {
    heading: 'त्वरित कायदेशीर हक्क आणि सामान्य प्रश्न (FAQs)',
    subheading: 'औपचारिक व गिग क्षेत्रातील महिलांसाठी सोपी माहिती व मोफत कायदेशीर मदत',
    showDirectoryLabel: 'तुमच्या जवळील मोफत कायदेशीर मदत व वकील पहा',
    hideDirectoryLabel: 'मोफत कायदेशीर मदत यादी लपवा',
    items: [
      {
        id: 'faq-ic',
        question: 'माझ्या कंपनीत १० पेक्षा कमी कर्मचारी असतील किंवा IC नसेल तर?',
        answer:
          'POSH कायदा, २०१३ अंतर्गत तुम्हाला पूर्ण संरक्षण आहे. १० पेक्षा कमी कर्मचारी, गिग/असंघटित काम किंवा थेट मालकाविरुद्ध तक्रार असल्यास जिल्हा अधिकाऱ्यांच्या लोकल कमिटीकडे (LC) किंवा SHe-Box वर तक्रार करा.',
        source: 'POSH Act, 2013',
      },
      {
        id: 'faq-fnf',
        question: 'राजीनाम्यानंतर कंपनी अंतिम वेतन देत नसेल तर?',
        answer:
          'वेतन संहिता, २०१९ नुसार राजीनामा किंवा कामावरून काढल्यापासून २ कामकाजाच्या दिवसांत थकीत वेतन देणे बंधनकारक आहे. लेखी मागणी करा व प्रतिसाद न मिळाल्यास ३ वर्षांच्या आत कामगार आयुक्तांकडे तक्रार दाखल करा.',
        source: 'Code on Wages, 2019',
      },
      {
        id: 'faq-whatsapp',
        question: 'लेखी करार नसून फक्त व्हॉट्सॲप चॅट असल्यास काय करावे?',
        answer:
          'नंबर/नाव, तारीख आणि वेळ स्पष्ट दिसणारे स्क्रीनशॉट लगेच जतन करा. सोबत UPI/बँक पेमेंट पुरावे, कॉल लॉग, शिफ्ट फोटो व सहकाऱ्यांची नावे सुरक्षित ठेवा.',
        source: 'पुरावे मार्गदर्शक',
      },
      {
        id: 'faq-retaliation',
        question: 'HR ने तक्रारीकडे दुर्लक्ष केले किंवा सूड घेतला तर?',
        answer:
          'POSH कायद्यानुसार अंतरिम दिलासा (बदली, ३ महिन्यांपर्यंत पगारी रजा, किंवा अप्रेझल संरक्षण) मागता येतो. प्रत्येक घटनेची नोंद ठेवा आणि लोकल कमिटी, SHe-Box, कामगार आयुक्त किंवा NCW (14490) कडे दाद मागा.',
        source: 'POSH Act, 2013',
      },
      {
        id: 'faq-section12',
        question: 'कलम १२ (Legal Services Authorities Act, 1987) अंतर्गत मोफत वकील कसा मिळवावा?',
        answer:
          'भारतातील प्रत्येक महिला उत्पन्नाची मर्यादा न पाहता मोफत कायदेशीर मदतीस पात्र आहे. NALSA टोल-फ्री १५१०० वर कॉल करा, nalsa.gov.in वर अर्ज करा, किंवा जवळच्या DLSA / TLSC मदत केंद्राला भेट द्या.',
        source: 'Legal Services Authorities Act, 1987',
      },
      {
        id: 'faq-helplines',
        question: 'SHe-Box, कामगार आयुक्त, NCW, NALSA (15100) किंवा 112 / 181 कधी वापरावे?',
        answer: `तात्काळ धोक्यात ${CONFIG.helplines[0].phone}, २४×७ मदतीसाठी ${CONFIG.helplines[1].phone}, मोफत वकिलांसाठी 15100, सायबर छळासाठी 1930, छळ तक्रारीसाठी SHe-Box, वेतन/ओव्हरटाईम/प्रसूती रजेसाठी कामगार आयुक्त, आणि गंभीर दुर्लक्षासाठी NCW (${CONFIG.helplines[2].phone})।`,
        source: 'हेल्पलाइन मार्गदर्शक',
      },
    ],
  },
};

interface FaqDrawerProps {
  langCode: string;
  stateName?: string | null;
  defaultOpen?: boolean;
}

/**
 * Collapsible Quick Legal Rights & FAQs accordion styled with Stitch tokens,
 * synchronized with the currently selected language toggle, and embedding
 * quick access to the location-matched free legal aid directory.
 *
 * @param props - Active language code, optional detected state, and initial state.
 * @returns Rendered collapsible FAQ drawer component.
 */
export function FaqDrawer({ langCode, stateName, defaultOpen = false }: FaqDrawerProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(defaultOpen);
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const [showLegalAid, setShowLegalAid] = useState(false);

  const bundleKey: 'en' | 'hi' | 'mr' =
    langCode === 'hi' ? 'hi' : langCode === 'mr' ? 'mr' : 'en';
  const bundle = FAQ_CONTENT[bundleKey];

  const handleToggleDrawer = () => {
    logFunctionCall('FaqDrawer.handleToggleDrawer', { nextOpen: !isDrawerOpen });
    setIsDrawerOpen((prev) => !prev);
  };

  const handleToggleItem = (id: string) => {
    logFunctionCall('FaqDrawer.handleToggleItem', { id, wasOpen: openItemId === id });
    setOpenItemId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      aria-label={bundle.heading}
      className="bg-surface-container-low border border-outline-variant rounded-md shadow-sm overflow-hidden"
    >
      <button
        type="button"
        aria-expanded={isDrawerOpen}
        onClick={handleToggleDrawer}
        className="w-full px-lg py-md flex items-center justify-between gap-md text-left hover:bg-surface-container/60 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-sm min-w-0">
          <span className="w-9 h-9 rounded-sm bg-verified-container text-verified flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              menu_book
            </span>
          </span>
          <div className="min-w-0">
            <h2
              className={`font-title text-title-md text-on-surface truncate ${
                bundleKey !== 'en' ? 'font-vernacular' : ''
              }`}
            >
              {bundle.heading}
            </h2>
            <p className="font-body text-label-md text-on-surface-variant truncate">
              {bundle.subheading}
            </p>
          </div>
        </div>
        <span
          className={`material-symbols-outlined text-[22px] text-on-surface-variant transition-transform duration-state-change shrink-0 ${
            isDrawerOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        >
          expand_more
        </span>
      </button>

      {isDrawerOpen && (
        <div className="border-t border-outline-variant divide-y divide-outline-variant/70">
          {bundle.items.map((item) => {
            const expanded = openItemId === item.id;
            return (
              <div key={item.id} className="bg-surface-container-low">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => handleToggleItem(item.id)}
                  className="w-full px-lg py-sm min-h-[48px] flex items-center justify-between gap-sm text-left hover:bg-surface transition-colors cursor-pointer"
                >
                  <span
                    className={`font-label text-label-lg text-on-surface ${
                      bundleKey !== 'en' ? 'font-vernacular' : ''
                    }`}
                  >
                    {item.question}
                  </span>
                  <span
                    className="material-symbols-outlined text-[18px] text-primary shrink-0"
                    aria-hidden="true"
                  >
                    {expanded ? 'remove' : 'add'}
                  </span>
                </button>
                {expanded && (
                  <div className="px-lg pb-md pt-xs flex flex-col gap-xs bg-surface/60">
                    <p
                      className={`font-body text-body-md text-on-surface-variant ${
                        bundleKey !== 'en' ? 'font-vernacular' : ''
                      }`}
                    >
                      {item.answer}
                    </p>
                    <span className="text-label-sm font-label text-verified">
                      Source: {item.source}
                    </span>
                  </div>
                )}
              </div>
            );
          })}

          {/* Embedded Toggle for Location-Matched Free Legal Aid Directory */}
          <div className="p-md bg-surface flex flex-col gap-md">
            <button
              type="button"
              onClick={() => {
                logFunctionCall('FaqDrawer.toggleLegalAid', { next: !showLegalAid });
                setShowLegalAid((prev) => !prev);
              }}
              className="self-start inline-flex items-center gap-xs min-h-[38px] px-md py-xs rounded-full bg-verified-container border border-verified/30 text-on-verified-container font-label text-label-md hover:opacity-90 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] text-verified" aria-hidden="true">
                balance
              </span>
              <span>
                {showLegalAid ? bundle.hideDirectoryLabel : bundle.showDirectoryLabel}
              </span>
            </button>
            {showLegalAid && (
              <LegalAidDirectoryCard stateName={stateName} compact />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
