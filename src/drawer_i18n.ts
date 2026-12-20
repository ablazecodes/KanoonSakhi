/**
 * @file src/drawer_i18n.ts
 * @description Localized Strings & Cached Translation Hook for SOS and Legal Aid Drawers.
 *
 * Provides instant, zero-latency static translations for English (`en`),
 * Hindi (`hi`), and Marathi (`mr`), plus a cached server-side translation
 * fallback (`POST /api/translate-drawer`) for any of the other 85 supported
 * languages selected from KanoonSakhi's 88-language dropdown.
 *
 * Use Cases:
 * - Instant UI switching for `LegalAidDirectoryCard`, `LegalAidModal`, and
 *   `SosHelpModal` (plus Header action buttons) when toggling `EN | हि | म`.
 * - Dynamic translation and in-memory caching for other Indian languages so
 *   reopening a drawer or switching tabs never triggers redundant API calls.
 * - Preserving proper nouns, helpline numbers (`15100`, `14490`, `181`, `112`,
 *   `1930`), emails, URLs, and advocate names unchanged.
 */

/**
 * Localized copy bundle shared by the Free Legal Aid directory and SOS modal.
 */
export interface DrawerTranslations {
  header: {
    legalAidFull: string;
    legalAidShort: string;
    sos: string;
  };
  legalAid: {
    modalEyebrow: string;
    closeAria: string;
    title: string;
    showingPrefix: string;
    showingSuffix: string;
    filterLabel: string;
    detectedTag: string;
    fallbackOption: string;
    section12Label: string;
    section12Note: string;
    nationalHeading: string;
    localHeadingSuffix: string;
    fallbackHeading: string;
    fallbackGuidance: string;
    callBtn: string;
    callPrefix: string;
    callNalsaBtn: string;
    copyBtn: string;
    copiedBtn: string;
    complaintCell: string;
    chairperson: string;
    tipPrefix: string;
    tipSuffix: string;
    sourceDisclaimer: string;
    feeTypes: {
      proBonoMinimal: string;
      minimal: string;
      proBono: string;
    };
    nationalContacts: Record<
      string,
      {
        name: string;
        details: string;
        shortTag: string;
      }
    >;
  };
  sos: {
    title: string;
    subtitle: string;
    closeAria: string;
    oneTapHeading: string;
    copySectionTitle: string;
    copySectionWithLocation: string;
    copySectionNoLocation: string;
    copyBtn: string;
    copiedBtn: string;
    optionsHeading: string;
    browseDirectoryLink: string;
    publicContactsFooter: string;
    cards: {
      osc: { title: string; description: string };
      'dlsa-tlsc': { title: string; description: string };
      'online-filing': { title: string; description: string };
    };
    messageTemplate: {
      urgentLine: string;
      regionPrefix: string;
      approxLocationPrefix: string;
      missingLocationLine: string;
      fallbackCallLine: string;
    };
  };
  translatingLabel: string;
}

/**
 * Static zero-latency translations for `en`, `hi`, and `mr`.
 */
export const STATIC_DRAWER_TRANSLATIONS: Record<'en' | 'hi' | 'mr', DrawerTranslations> = {
  en: {
    header: {
      legalAidFull: 'Lawyers / Free Legal Aid',
      legalAidShort: 'Free Legal Aid',
      sos: 'SOS / Instant Help',
    },
    legalAid: {
      modalEyebrow: 'Always-Available Free Legal Aid Directory',
      closeAria: 'Close legal aid directory',
      title: 'Free Legal Aid & Advocates Near You',
      showingPrefix: 'Showing National +',
      showingSuffix: 'contacts',
      filterLabel: 'Filter State / High Court:',
      detectedTag: 'Detected',
      fallbackOption: 'Other States / UTs — DLSA & TLSC Walk-In Fallback',
      section12Label: 'Section 12 Eligibility:',
      section12Note:
        'Under Section 12 of the Legal Services Authorities Act, 1987, every woman in India is eligible for free legal aid regardless of income.',
      nationalHeading: 'National Free Legal Aid & Helplines',
      localHeadingSuffix: 'Counsels',
      fallbackHeading: 'Local District Legal Services (DLSA / TLSC)',
      fallbackGuidance:
        'Visit your nearest District Legal Services Authority (DLSA) or Taluk Legal Services Committee (TLSC) court complex helpdesk for walk-in free panel lawyer assistance, or call NALSA toll-free on 15100.',
      callBtn: 'Call',
      callPrefix: 'Call',
      callNalsaBtn: 'Call NALSA 15100',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',
      complaintCell: 'Complaint Cell',
      chairperson: 'Chairperson',
      tipPrefix:
        'Tip: You can also request a free panel lawyer at your nearest DLSA / TLSC helpdesk or call NALSA on',
      tipSuffix: '',
      sourceDisclaimer:
        'Public directory contacts sourced from official Vikaspedia / NALSA directories. Please verify current availability when calling.',
      feeTypes: {
        proBonoMinimal: 'Pro bono / minimal fee',
        minimal: 'Minimal fee',
        proBono: 'Pro bono',
      },
      nationalContacts: {
        'nalsa-15100': {
          name: 'NALSA Free Legal Aid Helpline',
          details: 'Toll-free helpline connecting women to free Panel Lawyers across India.',
          shortTag: 'Toll-Free Legal Aid',
        },
        'ncw-24x7': {
          name: 'NCW 24×7 Women Helpline',
          details: 'National Commission for Women round-the-clock helpline & complaint cell.',
          shortTag: 'NCW 24×7 Support',
        },
        'women-helpline-181': {
          name: 'National Women Helpline',
          details: '24×7 toll-free crisis intervention and state support services.',
          shortTag: '24×7 Women Support',
        },
        'emergency-112': {
          name: 'Emergency Response (India)',
          details: 'Immediate police, medical, or physical safety emergency.',
          shortTag: 'Police / Medical / Safety',
        },
        'cyber-crime-1930': {
          name: 'Cyber Crime / Online Harassment',
          details: 'Report online harassment, cyberstalking, blackmail, or financial fraud.',
          shortTag: 'Online Harassment / Cyber',
        },
      },
    },
    sos: {
      title: 'SOS & Instant Help',
      subtitle:
        'Free, confidential emergency & legal helplines across India — no login or intake needed.',
      closeAria: 'Close SOS help drawer',
      oneTapHeading: 'One-Tap Call Helplines',
      copySectionTitle: 'Send an SOS Message to Family or a Trusted Contact',
      copySectionWithLocation:
        'Includes your detected region ({state}) and approximate map coordinates.',
      copySectionNoLocation:
        'Ready to paste into WhatsApp or SMS — add your current area before sending.',
      copyBtn: 'Copy Help / Location Message',
      copiedBtn: 'SOS Message Copied',
      optionsHeading: 'Instant Support & Filing Options',
      browseDirectoryLink: 'Browse Free Legal Aid & Lawyers Directory',
      publicContactsFooter: 'Public emergency & official directory contacts.',
      cards: {
        osc: {
          title: 'One-Stop Crisis Centres (OSC)',
          description:
            'Sakhi One-Stop Centres offer free emergency medical care, shelter, police assistance, counselling, and legal help under one roof. Call 181 to locate the nearest OSC.',
        },
        'dlsa-tlsc': {
          title: 'Nearest DLSA / TLSC Walk-In',
          description:
            'Visit your District Legal Services Authority (DLSA) or Taluk Legal Services Committee (TLSC) court helpdesk for a free panel lawyer under Section 12, or call 15100.',
        },
        'online-filing': {
          title: 'File Online (SHe-Box / NALSA)',
          description:
            'Submit workplace sexual harassment complaints confidentially at SHe-Box (shebox.wcd.gov.in) or request free legal representation at nalsa.gov.in.',
        },
      },
      messageTemplate: {
        urgentLine:
          'URGENT: I need immediate help. Please check on me or call me right away.',
        regionPrefix: 'Region / State:',
        approxLocationPrefix: 'Approx. Location:',
        missingLocationLine:
          'Location: [Please add your current area/address before sending]',
        fallbackCallLine:
          'If you cannot reach me, please contact Emergency 112 or Women Helpline 181.',
      },
    },
    translatingLabel: 'Translating...',
  },

  hi: {
    header: {
      legalAidFull: 'वकील / मुफ्त कानूनी सहायता',
      legalAidShort: 'कानूनी सहायता',
      sos: 'SOS / तुरंत मदद',
    },
    legalAid: {
      modalEyebrow: 'हमेशा उपलब्ध मुफ्त कानूनी सहायता निर्देशिका',
      closeAria: 'कानूनी सहायता निर्देशिका बंद करें',
      title: 'मुफ्त कानूनी सहायता और आपके पास के वकील',
      showingPrefix: 'दिखाया जा रहा है: राष्ट्रीय +',
      showingSuffix: 'संपर्क',
      filterLabel: 'राज्य / उच्च न्यायालय चुनें:',
      detectedTag: 'पहचाना गया',
      fallbackOption: 'अन्य राज्य / केंद्र शासित प्रदेश — DLSA और TLSC सहायता केंद्र',
      section12Label: 'धारा 12 पात्रता:',
      section12Note:
        'कानूनी सेवा प्राधिकरण अधिनियम, 1987 की धारा 12 के तहत, भारत में हर महिला आय की परवाह किए बिना मुफ्त कानूनी सहायता की पात्र है।',
      nationalHeading: 'राष्ट्रीय मुफ्त कानूनी सहायता और हेल्पलाइन',
      localHeadingSuffix: 'अधिवक्ता',
      fallbackHeading: 'स्थानीय जिला कानूनी सेवा प्राधिकरण (DLSA / TLSC)',
      fallbackGuidance:
        'मुफ्त पैनल वकील की सहायता के लिए अपने नजदीकी जिला कानूनी सेवा प्राधिकरण (DLSA) या तालुका कानूनी सेवा समिति (TLSC) न्यायालय हेल्पडेस्क पर जाएं, या टोल-फ्री नंबर 15100 पर NALSA को कॉल करें।',
      callBtn: 'कॉल करें',
      callPrefix: 'कॉल करें',
      callNalsaBtn: 'NALSA 15100 पर कॉल करें',
      copyBtn: 'कॉपी करें',
      copiedBtn: 'कॉपी हुआ',
      complaintCell: 'शिकायत प्रकोष्ठ',
      chairperson: 'अध्यक्ष',
      tipPrefix:
        'सुझाव: आप अपने नजदीकी DLSA / TLSC हेल्पडेस्क से भी मुफ्त पैनल वकील ले सकती हैं या NALSA को कॉल कर सकती हैं:',
      tipSuffix: '',
      sourceDisclaimer:
        'आधिकारिक Vikaspedia / NALSA निर्देशिकाओं से लिए गए सार्वजनिक संपर्क। कॉल करने से पहले वर्तमान उपलब्धता की पुष्टि कर लें।',
      feeTypes: {
        proBonoMinimal: 'निःशुल्क / न्यूनतम शुल्क',
        minimal: 'न्यूनतम शुल्क',
        proBono: 'निःशुल्क (प्रो बोनो)',
      },
      nationalContacts: {
        'nalsa-15100': {
          name: 'NALSA मुफ्त कानूनी सहायता हेल्पलाइन',
          details: 'पूरे भारत में महिलाओं को मुफ्त पैनल वकीलों से जोड़ने वाली टोल-फ्री हेल्पलाइन।',
          shortTag: 'टोल-फ्री कानूनी सहायता',
        },
        'ncw-24x7': {
          name: 'NCW 24×7 महिला हेल्पलाइन',
          details: 'राष्ट्रीय महिला आयोग की चौबीसों घंटे चलने वाली हेल्पलाइन और शिकायत प्रकोष्ठ।',
          shortTag: 'NCW 24×7 सहायता',
        },
        'women-helpline-181': {
          name: 'राष्ट्रीय महिला हेल्पलाइन',
          details: '24×7 टोल-फ्री संकट सहायता और राज्य सहयोग सेवाएं।',
          shortTag: '24×7 महिला सहायता',
        },
        'emergency-112': {
          name: 'आपातकालीन सेवा (भारत)',
          details: 'तत्काल पुलिस, चिकित्सा या शारीरिक सुरक्षा आपातस्थिति के लिए।',
          shortTag: 'पुलिस / चिकित्सा / सुरक्षा',
        },
        'cyber-crime-1930': {
          name: 'साइबर क्राइम / ऑनलाइन उत्पीड़न',
          details: 'ऑनलाइन उत्पीड़न, साइबर पीछा करने, ब्लैकमेल या धोखाधड़ी की रिपोर्ट करें।',
          shortTag: 'ऑनलाइन उत्पीड़न / साइबर',
        },
      },
    },
    sos: {
      title: 'SOS और तुरंत मदद',
      subtitle:
        'पूरे भारत में मुफ्त, गोपनीय आपातकालीन और कानूनी हेल्पलाइन — कोई लॉगिन या फॉर्म आवश्यक नहीं।',
      closeAria: 'SOS सहायता विंडो बंद करें',
      oneTapHeading: 'एक-टैप कॉल हेल्पलाइन',
      copySectionTitle: 'परिवार या भरोसेमंद व्यक्ति को SOS संदेश भेजें',
      copySectionWithLocation:
        'इसमें आपका पहचाना गया राज्य ({state}) और अनुमानित मैप लोकेशन शामिल है।',
      copySectionNoLocation:
        'WhatsApp या SMS में पेस्ट करने के लिए तैयार — भेजने से पहले अपना स्थान जोड़ लें।',
      copyBtn: 'मदद / लोकेशन संदेश कॉपी करें',
      copiedBtn: 'SOS संदेश कॉपी हुआ',
      optionsHeading: 'तुरंत सहायता और शिकायत दर्ज करने के विकल्प',
      browseDirectoryLink: 'मुफ्त कानूनी सहायता और वकील निर्देशिका देखें',
      publicContactsFooter: 'सार्वजनिक आपातकालीन और आधिकारिक निर्देशिका संपर्क।',
      cards: {
        osc: {
          title: 'वन-स्टॉप क्राइसिस सेंटर (OSC)',
          description:
            'सखी वन-स्टॉप सेंटर एक ही छत के नीचे मुफ्त आपात चिकित्सा, आश्रय, पुलिस सहायता, काउंसलिंग और कानूनी मदद देते हैं। नजदीकी OSC के लिए 181 पर कॉल करें।',
        },
        'dlsa-tlsc': {
          title: 'नजदीकी DLSA / TLSC में सीधे जाएं',
          description:
            'धारा 12 के तहत मुफ्त पैनल वकील के लिए अपने जिला कानूनी सेवा प्राधिकरण (DLSA) या तालुका कानूनी सेवा समिति (TLSC) हेल्पडेस्क पर जाएं, या 15100 पर कॉल करें।',
        },
        'online-filing': {
          title: 'ऑनलाइन शिकायत (SHe-Box / NALSA)',
          description:
            'कार्यस्थल पर यौन उत्पीड़न की गोपनीय शिकायत SHe-Box (shebox.wcd.gov.in) पर दर्ज करें या nalsa.gov.in पर मुफ्त कानूनी सहायता मांगें।',
        },
      },
      messageTemplate: {
        urgentLine:
          'जरूरी: मुझे तुरंत मदद चाहिए। कृपया अभी मुझसे संपर्क करें या कॉल करें।',
        regionPrefix: 'क्षेत्र / राज्य:',
        approxLocationPrefix: 'अनुमानित लोकेशन:',
        missingLocationLine:
          'लोकेशन: [कृपया भेजने से पहले अपना वर्तमान पता/इलाका लिखें]',
        fallbackCallLine:
          'यदि आप मुझसे संपर्क न कर सकें, तो कृपया आपातकालीन 112 या महिला हेल्पलाइन 181 पर कॉल करें।',
      },
    },
    translatingLabel: 'अनुवाद हो रहा है...',
  },

  mr: {
    header: {
      legalAidFull: 'वकील / मोफत कायदेशीर मदत',
      legalAidShort: 'कायदेशीर मदत',
      sos: 'SOS / तात्काळ मदत',
    },
    legalAid: {
      modalEyebrow: 'नेहमी उपलब्ध मोफत कायदेशीर मदत निर्देशिका',
      closeAria: 'कायदेशीर मदत निर्देशिका बंद करा',
      title: 'मोफत कायदेशीर मदत आणि तुमच्या जवळील वकील',
      showingPrefix: 'दाखवत आहे: राष्ट्रीय +',
      showingSuffix: 'संपर्क',
      filterLabel: 'राज्य / उच्च न्यायालय निवडा:',
      detectedTag: 'ओळखले गेले',
      fallbackOption: 'इतर राज्ये / केंद्रशासित प्रदेश — DLSA आणि TLSC मदत केंद्र',
      section12Label: 'कलम 12 पात्रता:',
      section12Note:
        'कायदेशीर सेवा प्राधिकरण कायदा, 1987 च्या कलम 12 अंतर्गत, भारतातील प्रत्येक महिला उत्पन्नाचा विचार न करता मोफत कायदेशीर मदतीस पात्र आहे.',
      nationalHeading: 'राष्ट्रीय मोफत कायदेशीर मदत आणि हेल्पलाइन',
      localHeadingSuffix: 'वकील',
      fallbackHeading: 'स्थानिक जिल्हा कायदेशीर सेवा प्राधिकरण (DLSA / TLSC)',
      fallbackGuidance:
        'मोफत पॅनेल वकिलाच्या मदतीसाठी तुमच्या जवळील जिल्हा कायदेशीर सेवा प्राधिकरण (DLSA) किंवा तालुका कायदेशीर सेवा समिती (TLSC) न्यायालय हेल्पडेस्कला भेट द्या, किंवा टोल-फ्री क्रमांक 15100 वर NALSA ला कॉल करा.',
      callBtn: 'कॉल करा',
      callPrefix: 'कॉल करा',
      callNalsaBtn: 'NALSA 15100 वर कॉल करा',
      copyBtn: 'कॉपी करा',
      copiedBtn: 'कॉपी झाले',
      complaintCell: 'तक्रार कक्ष',
      chairperson: 'अध्यक्ष',
      tipPrefix:
        'सूचना: तुम्ही तुमच्या जवळील DLSA / TLSC हेल्पडेस्कवरूनही मोफत पॅनेल वकील मिळवू शकता किंवा NALSA ला कॉल करू शकता:',
      tipSuffix: '',
      sourceDisclaimer:
        'अधिकृत Vikaspedia / NALSA निर्देशिकांमधून घेतलेले सार्वजनिक संपर्क. कॉल करण्यापूर्वी सध्याची उपलब्धता तपासून घ्या.',
      feeTypes: {
        proBonoMinimal: 'मोफत / अल्प शुल्क',
        minimal: 'अल्प शुल्क',
        proBono: 'मोफत (प्रो बोनो)',
      },
      nationalContacts: {
        'nalsa-15100': {
          name: 'NALSA मोफत कायदेशीर मदत हेल्पलाइन',
          details: 'संपूर्ण भारतात महिलांना मोफत पॅनेल वकिलांशी जोडणारी टोल-फ्री हेल्पलाइन.',
          shortTag: 'टोल-फ्री कायदेशीर मदत',
        },
        'ncw-24x7': {
          name: 'NCW 24×7 महिला हेल्पलाइन',
          details: 'राष्ट्रीय महिला आयोगाची चोवीस तास सुरू असणारी हेल्पलाइन व तक्रार कक्ष.',
          shortTag: 'NCW 24×7 मदत',
        },
        'women-helpline-181': {
          name: 'राष्ट्रीय महिला हेल्पलाइन',
          details: '24×7 टोल-फ्री संकटकालीन मदत आणि राज्य सहाय्य सेवा.',
          shortTag: '24×7 महिला मदत',
        },
        'emergency-112': {
          name: 'आपत्कालीन प्रतिसाद (भारत)',
          details: 'तातडीची पोलिस, वैद्यकीय किंवा शारीरिक सुरक्षिततेची आपत्कालीन स्थिती.',
          shortTag: 'पोलिस / वैद्यकीय / सुरक्षा',
        },
        'cyber-crime-1930': {
          name: 'सायबर गुन्हे / ऑनलाइन छळ',
          details: 'ऑनलाइन छळ, सायबर पाठलाग, ब्लॅकमेल किंवा फसवणुकीची तक्रार नोंदवा.',
          shortTag: 'ऑनलाइन छळ / सायबर',
        },
      },
    },
    sos: {
      title: 'SOS आणि तात्काळ मदत',
      subtitle:
        'संपूर्ण भारतात मोफत, गोपनीय आपत्कालीन आणि कायदेशीर हेल्पलाइन — लॉगिन किंवा फॉर्म आवश्यक नाही.',
      closeAria: 'SOS मदत विंडो बंद करा',
      oneTapHeading: 'एक-टॅप कॉल हेल्पलाइन',
      copySectionTitle: 'कुटुंब किंवा विश्वासू व्यक्तीला SOS संदेश पाठवा',
      copySectionWithLocation:
        'यात तुमचे ओळखले गेलेले राज्य ({state}) आणि अंदाजे मॅप लोकेशन समाविष्ट आहे.',
      copySectionNoLocation:
        'WhatsApp किंवा SMS मध्ये पेस्ट करण्यासाठी तयार — पाठवण्यापूर्वी तुमचे सध्याचे ठिकाण जोडा.',
      copyBtn: 'मदद / लोकेशन संदेश कॉपी करा',
      copiedBtn: 'SOS संदेश कॉपी झाला',
      optionsHeading: 'तात्काळ मदत आणि तक्रार नोंदणीचे पर्याय',
      browseDirectoryLink: 'मोफत कायदेशीर मदत आणि वकील निर्देशिका पहा',
      publicContactsFooter: 'सार्वजनिक आपत्कालीन आणि अधिकृत निर्देशिका संपर्क.',
      cards: {
        osc: {
          title: 'वन-स्टॉप क्रायसिस सेंटर (OSC)',
          description:
            'सखी वन-स्टॉप सेंटर एकाच छताखाली मोफत आपत्कालीन वैद्यकीय सेवा, निवारा, पोलिस मदत, समुपदेशन आणि कायदेशीर मदत देतात. जवळील OSC साठी 181 वर कॉल करा.',
        },
        'dlsa-tlsc': {
          title: 'जवळील DLSA / TLSC ला भेट द्या',
          description:
            'कलम 12 अंतर्गत मोफत पॅनेल वकिलासाठी तुमच्या जिल्हा कायदेशीर सेवा प्राधिकरण (DLSA) किंवा तालुका कायदेशीर सेवा समिती (TLSC) हेल्पडेस्कला भेट द्या, किंवा 15100 वर कॉल करा.',
        },
        'online-filing': {
          title: 'ऑनलाइन तक्रार (SHe-Box / NALSA)',
          description:
            'कामाच्या ठिकाणी लैंगिक छळाची गोपनीय तक्रार SHe-Box (shebox.wcd.gov.in) वर नोंदवा किंवा nalsa.gov.in वर मोफत कायदेशीर मदत मागा.',
        },
      },
      messageTemplate: {
        urgentLine:
          'तातडीचे: मला त्वरित मदतीची गरज आहे. कृपया आत्ताच माझ्याशी संपर्क साधा किंवा कॉल करा.',
        regionPrefix: 'प्रदेश / राज्य:',
        approxLocationPrefix: 'अंदाजे लोकेशन:',
        missingLocationLine:
          'लोकेशन: [कृपया पाठवण्यापूर्वी तुमचा सध्याचा पत्ता/परिसर लिहा]',
        fallbackCallLine:
          'तुमचा माझ्याशी संपर्क न झाल्यास कृपया आपत्कालीन 112 किंवा महिला हेल्पलाइन 181 वर कॉल करा.',
      },
    },
    translatingLabel: 'भाषांतर सुरू आहे...',
  },
};

/**
 * Resolves the synchronous static translation bundle for `en`, `hi`, or `mr`,
 * falling back to English when called outside React hooks.
 *
 * @param langCode - Active language code (e.g., `'en'`, `'hi'`, `'mr'`, `'ta'`).
 * @returns {@link DrawerTranslations} bundle ready for immediate rendering.
 */
export function getStaticDrawerTranslations(langCode?: string): DrawerTranslations {
  const code = (langCode || 'en').toLowerCase();
  if (code === 'hi') return STATIC_DRAWER_TRANSLATIONS.hi;
  if (code === 'mr') return STATIC_DRAWER_TRANSLATIONS.mr;
  return STATIC_DRAWER_TRANSLATIONS.en;
}

/**
 * Maps an advocate's canonical fee-type label from `CONFIG.legalAid` into the
 * active localized display string.
 *
 * @param rawFeeType - Canonical fee tier string (e.g., `'Pro bono / minimal fee'`).
 * @param t - Active {@link DrawerTranslations} bundle.
 * @returns Localized fee tier text.
 */
export function translateFeeType(rawFeeType: string, t: DrawerTranslations): string {
  const normalized = rawFeeType.trim().toLowerCase();
  if (normalized.includes('pro bono') && normalized.includes('minimal')) {
    return t.legalAid.feeTypes.proBonoMinimal;
  }
  if (normalized.includes('pro bono')) {
    return t.legalAid.feeTypes.proBono;
  }
  if (normalized.includes('minimal')) {
    return t.legalAid.feeTypes.minimal;
  }
  return rawFeeType;
}
