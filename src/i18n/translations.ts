export type Language = 'en' | 'te';

export interface TranslationSchema {
  meta: {
    title: string;
    description: string;
  };
  accessibility: {
    skipToContent: string;
    primaryNav: string;
    openMenu: string;
    closeMenu: string;
    quickActions: string;
    occasionsLabel: string;
    mapTitle: string;
    languageSelectorLabel: string;
  };
  brand: {
    cityLabel: string;
    teluguSubtitle: string;
    tagline: string;
    locationShort: string;
    addressLine1: string;
    addressLine2: string;
    hoursLabel: string;
    hoursTime: string;
    hoursFull: string;
  };
  welcome: {
    greeting: string;
    skip: string;
    namasteAlt: string;
  };
  thankYou: {
    exploreAgain: string;
    enquireNow: string;
    whatsappCta: string;
  };
  phase2: {
    cartLabel: string;
    myOrderNav: string;
    outOfStock: string;
    addToCart: string;
    added: string;
    customQty: string;
    apply: string;
    grams: string;
    kilograms: string;
    invalidQty: string;
    pricePending: string;
    testOrderBadge: string;
    cartTitle: string;
    cartEmptyTitle: string;
    cartEmptyBody: string;
    continueShopping: string;
    clearCart: string;
    remove: string;
    subtotal: string;
    discount: string;
    gst: string;
    finalTotal: string;
    proceedToCheckout: string;
    viewFullCart: string;
    pickupOnlyBannerTitle: string;
    pickupOnlyBannerBody: string;
    collectionLocationTitle: string;
    checkoutTitle: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    step5: string;
    fullName: string;
    townVillage: string;
    townVillageNote: string;
    primaryMobile: string;
    alternateMobile: string;
    pickupDate: string;
    pickupTime: string;
    pickupSubjectNote: string;
    noSlotsAvailable: string;
    orderNotes: string;
    pickupConfirmLabel: string;
    placeTestOrder: string;
    placeOrder: string;
    submittingOrder: string;
    orderConfirmedTitle: string;
    orderIdLabel: string;
    orderStatusLabel: string;
    paymentStatusLabel: string;
    whatsappBtn: string;
    whatsappSendNote: string;
    viewInvoice: string;
    printInvoice: string;
    backToStore: string;
    trackOrderTitle: string;
    trackOrderSubtitle: string;
    trackOrderBtn: string;
    upiSectionTitle: string;
    upiDisabledNotice: string;
    upiRefLabel: string;
    upiSubmitBtn: string;
    orderStatuses: Record<string, string>;
    paymentStatuses: Record<string, string>;
  };
  nav: {
    home: string;
    about: string;
    sweets: string;
    visit: string;
    contact: string;
    callNow: string;
    callShort: string;
    callWithNumber: string;
  };
  hero: {
    headlineStart: string;
    headlineAccent: string;
    supportingText: string;
    primaryCta: string;
    secondaryCta: string;
    openEveryDayLabel: string;
    directEnquiryLabel: string;
    sampleVisualBadge: string;
    visitCardEyebrow: string;
    imageAlt: string;
  };
  about: {
    eyebrowPrefix: string;
    heading: string;
    description: string;
    locationCardTitle: string;
    locationCardBody: string;
    enquiryCardTitle: string;
    enquiryCardBody: string;
    imageAlt: string;
  };
  sweets: {
    eyebrow: string;
    heading: string;
    subheading: string;
    provisionalNotice: string;
    sampleBadge: string;
    availabilityLabel: string;
    enquireLink: string;
    ctaButton: string;
    primaryLineLabel: string;
    allFilterLabel: string;
    itemCountSuffix: string;
    callForPrice: string;
    enquireNow: string;
    photoPendingTitle: string;
    photoPendingSubtitle: string;
    secondaryLinePrefix: string;
    jumpToLabel: string;
    menuCategories: {
      'traditional-sweets': string;
      'special-sweets': string;
      'mixtures-snacks': string;
      'andhra-specials': string;
      'biscuits-special-items': string;
    };
    itemNames: Record<string, string>;
    categories: {
      traditional: { title: string; description: string; imageAlt: string };
      'milk-based': { title: string; description: string; imageAlt: string };
      'dry-fruit': { title: string; description: string; imageAlt: string };
      gifting: { title: string; description: string; imageAlt: string };
    };
  };
  whyChoose: {
    eyebrow: string;
    heading: string;
    features: {
      convenience: { title: string; description: string };
      enquiries: { title: string; description: string };
      moments: { title: string; description: string };
      hours: { title: string; description: string };
    };
  };
  occasions: {
    eyebrow: string;
    heading: string;
    supportingText: string;
    tags: readonly string[];
    primaryCta: string;
    secondaryCta: string;
    samplePhotoBadge: string;
    imageAlt: string;
  };
  location: {
    eyebrow: string;
    heading: string;
    storeInfoEyebrow: string;
    addressLabel: string;
    hoursLabel: string;
    phonesLabel: string;
    directionsCta: string;
    callCta: string;
    mapPlaceholderBadge: string;
    mapPlaceholderNoteBefore: string;
    mapPlaceholderNoteAfter: string;
    searchMapsCta: string;
  };
  contact: {
    eyebrow: string;
    heading: string;
    supportingText: string;
    primaryPhoneLabel: string;
    secondaryPhoneLabel: string;
    tapToCall: string;
    callNowCta: string;
    contactShopCta: string;
    formTitle: string;
    formSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitCta: string;
    honestNote: string;
    readyTitle: string;
    copyText: string;
    copiedText: string;
    desktopHint: string;
    smsGreeting: string;
    smsNamePrefix: string;
    smsPhonePrefix: string;
    smsEnquiryPrefix: string;
  };
  footer: {
    description: string;
    navigateHeading: string;
    visitHeading: string;
    callHeading: string;
    directionsLink: string;
    copyright: string;
    previewNote: string;
  };
  mobileBar: {
    callNow: string;
    directions: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationSchema> = {
  en: {
    meta: {
      title: 'Mohan Rao Sweets | Sweet Shop in Repalle',
      description:
        'Discover Mohan Rao Sweets in Repalle, beside Akshaya Hotel. Contact our shop for sweet enquiries and visit us from 8:00 AM to 10:30 PM.',
    },
    accessibility: {
      skipToContent: 'Skip to main content',
      primaryNav: 'Primary navigation',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      quickActions: 'Quick shop actions',
      occasionsLabel: 'Occasions to enjoy sweets',
      mapTitle: 'Mohan Rao Sweets location map',
      languageSelectorLabel: 'Select language',
    },
    brand: {
      cityLabel: 'Repalle',
      teluguSubtitle: 'మిఠాయి కొట్టు',
      tagline: 'ప్రతి మిఠాయిలో ఆనందం',
      locationShort: 'Beside Akshaya Hotel, Repalle',
      addressLine1: 'Beside Akshaya Hotel',
      addressLine2: 'Repalle, Andhra Pradesh, India',
      hoursLabel: 'Every day',
      hoursTime: '8:00 AM – 10:30 PM',
      hoursFull: 'Every day: 8:00 AM – 10:30 PM',
    },
    welcome: {
      greeting: 'నమస్కారం! మోహన్ రావు స్వీట్స్‌కు స్వాగతం',
      skip: 'Skip',
      namasteAlt: 'Hands joined together in a warm Namaste greeting',
    },
    thankYou: {
      exploreAgain: 'Explore Sweets Again',
      enquireNow: 'Enquire / Order Now',
      whatsappCta: 'WhatsApp Enquiry',
    },
    phase2: {
      cartLabel: 'Cart',
      myOrderNav: 'Track Order',
      outOfStock: 'Out of Stock',
      addToCart: 'Add to Cart',
      added: 'Added',
      customQty: 'Custom',
      apply: 'Set',
      grams: 'g',
      kilograms: 'kg',
      invalidQty: 'Enter a valid weight (50 g – 50 kg)',
      pricePending: 'Price Pending',
      testOrderBadge: 'TEST ORDER – PRICE NOT CONFIGURED',
      cartTitle: 'Your Sweet Cart',
      cartEmptyTitle: 'Your cart is empty',
      cartEmptyBody: 'Browse our 49 traditional sweets and snacks to add items for shop pickup.',
      continueShopping: 'Continue Shopping',
      clearCart: 'Clear Cart',
      remove: 'Remove',
      subtotal: 'Subtotal',
      discount: 'Discount',
      gst: 'GST',
      finalTotal: 'Final Total',
      proceedToCheckout: 'Proceed to Checkout',
      viewFullCart: 'View Full Cart',
      pickupOnlyBannerTitle: 'Shop Pickup Only – No Home Delivery',
      pickupOnlyBannerBody:
        'Your order is for shop pickup only. Home delivery is not available. Please visit Mohan Rao Sweets, Repalle, to collect your order.',
      collectionLocationTitle: 'Order Collection Location',
      checkoutTitle: 'Shop Pickup Checkout',
      step1: '1. Review Cart',
      step2: '2. Customer Details',
      step3: '3. Pickup Date & Time',
      step4: '4. Pickup Confirmation',
      step5: '5. Submit Order',
      fullName: 'Full Name *',
      townVillage: 'Town / Village *',
      townVillageNote: 'For customer record only (no home delivery).',
      primaryMobile: 'Primary Mobile Number *',
      alternateMobile: 'Alternate Mobile Number (Optional)',
      pickupDate: 'Requested Pickup Date *',
      pickupTime: 'Requested Pickup Time *',
      pickupSubjectNote: 'Requested pickup time is subject to shop confirmation.',
      noSlotsAvailable: 'No pickup slots available for this date. Please select another date.',
      orderNotes: 'Additional Order Notes (Optional)',
      pickupConfirmLabel:
        'I understand this is a shop pickup order and I will collect my order from Mohan Rao Sweets.',
      placeTestOrder: 'Place Test Order',
      placeOrder: 'Place Pickup Order',
      submittingOrder: 'Saving Order...',
      orderConfirmedTitle: 'Order Saved – Awaiting Shop Confirmation',
      orderIdLabel: 'Order ID',
      orderStatusLabel: 'Order Status',
      paymentStatusLabel: 'Payment Status',
      whatsappBtn: 'Send Order on WhatsApp',
      whatsappSendNote: 'Please press Send in WhatsApp to contact the shop.',
      viewInvoice: 'View Invoice',
      printInvoice: 'Print / Save PDF',
      backToStore: 'Back to Shop',
      trackOrderTitle: 'Check Your Order Status & Invoice',
      trackOrderSubtitle:
        'Enter your Order ID (e.g. MRS-2026-0001) and the primary mobile number used when ordering.',
      trackOrderBtn: 'View Order',
      upiSectionTitle: 'UPI Payment',
      upiDisabledNotice:
        'Payment collection is disabled while product prices are placeholders (₹XXXX / kg).',
      upiRefLabel: 'UPI Transaction Reference / UTR',
      upiSubmitBtn: 'Submit Reference for Verification',
      orderStatuses: {
        new_order: 'New Order',
        awaiting_owner_confirmation: 'Awaiting Owner Confirmation',
        confirmed: 'Confirmed',
        awaiting_payment: 'Awaiting Payment',
        paid: 'Paid',
        preparing: 'Preparing',
        ready_for_pickup: 'Ready for Pickup',
        collected_completed: 'Collected / Completed',
        cancelled: 'Cancelled',
        refund_pending: 'Refund Pending',
        refunded: 'Refunded',
      },
      paymentStatuses: {
        not_payable_test_order: 'Not Payable (Test Order)',
        unpaid: 'Unpaid',
        verification_pending: 'Payment Verification Pending',
        paid: 'Paid',
        refund_pending: 'Refund Pending',
        refunded: 'Refunded',
      },
    },
    nav: {
      home: 'Home',
      about: 'About',
      sweets: 'Our Sweets',
      visit: 'Visit Us',
      contact: 'Contact',
      callNow: 'Call Now',
      callShort: 'Call',
      callWithNumber: 'Call +91 98661 46972',
    },
    hero: {
      headlineStart: 'Every Celebration Deserves a Little More ',
      headlineAccent: 'Sweetness.',
      supportingText:
        'Discover the sweetness of tradition at Mohan Rao Sweets, your neighbourhood sweet shop in Repalle.',
      primaryCta: 'Call to Enquire',
      secondaryCta: 'Find Our Shop',
      openEveryDayLabel: 'Open Every Day',
      directEnquiryLabel: 'Direct Enquiry',
      sampleVisualBadge: 'Sample visual · replaceable photo',
      visitCardEyebrow: 'Visit in Repalle',
      imageAlt:
        'Illustrative photograph of assorted traditional Indian sweets arranged on a brass platter with warm cream linen',
    },
    about: {
      eyebrowPrefix: 'Welcome to',
      heading: 'A Little Sweetness, A Lot of Happiness.',
      description:
        'Some moments become more special when shared with something sweet. Mohan Rao Sweets welcomes you to discover a local sweet shop in Repalle, where you can explore available sweets and make your everyday moments and celebrations a little sweeter.',
      locationCardTitle: 'In the Heart of Repalle',
      locationCardBody: 'Conveniently situated Beside Akshaya Hotel, Repalle.',
      enquiryCardTitle: 'Direct Shop Enquiries',
      enquiryCardBody: 'Call ahead any day from 8:00 AM – 10:30 PM to check availability.',
      imageAlt:
        'Illustrative still-life of Indian sweets presented in brass and ceramic bowls on a warm cream stone surface',
    },
    sweets: {
      eyebrow: 'Sweets & Hots Menu',
      heading: 'Our Sweets & Hot Specials',
      subheading: 'Traditional flavours, freshly prepared for every occasion.',
      provisionalNotice:
        'Prices, ingredients, and daily availability can be confirmed directly by phone. Items marked with a placeholder await owner-confirmed photographs.',
      sampleBadge: 'Photo pending',
      availabilityLabel: 'Call for Price',
      enquireLink: 'Enquire Now',
      ctaButton: 'Call to Check Availability',
      primaryLineLabel: 'Primary shop line:',
      allFilterLabel: 'All Items',
      itemCountSuffix: 'items',
      callForPrice: 'Call for Price',
      enquireNow: 'Enquire Now',
      photoPendingTitle: 'Photo Pending',
      photoPendingSubtitle: 'Enquire in store for details',
      secondaryLinePrefix: 'Alternate line:',
      jumpToLabel: 'Jump to category:',
      menuCategories: {
        'traditional-sweets': 'Traditional Sweets',
        'special-sweets': 'Special Sweets',
        'mixtures-snacks': 'Mixtures & Snacks',
        'andhra-specials': 'Traditional Andhra Specials',
        'biscuits-special-items': 'Biscuits & Special Items',
      },
      itemNames: {
        'sana-boondi-laddu': 'Sana Boondi Laddu',
        'lavu-boondi-laddu': 'Lavu Boondi Laddu',
        papidi: 'Papidi',
        'mysore-pak': 'Mysore Pak',
        'white-mysore-pak': 'White Mysore Pak',
        'halwa-pieces': 'Halwa Pieces',
        'dry-fruits-laddu': 'Dry Fruits Laddu',
        akber: 'Akber',
        kalakni: 'Kalakni',
        mixture: 'Mixture',
        'plain-mixture': 'Plain Mixture',
        'dal-mudi': 'Dal Mudi',
        'popu-chakodi': 'Popu Chakodi',
        'plain-orange-chakodi': 'Plain Orange Chakodi',
        'colour-batani': 'Colour Batani',
        'green-batani': 'Green Batani',
        chakalu: 'Chakalu',
        kaja: 'Kaja',
        sunnunda: 'Sunnunda',
        putharekulu: 'Putharekulu',
        'palli-undalu': 'Palli Undalu',
        'heart-symbol-biscuits': 'Heart Symbol Biscuits',
        'moon-symbol-biscuits': 'Moon Symbol Biscuits',
        chandamama: 'Chandamama',
        vampusa: 'Vampusa',
        'sana-pusa': 'Sana Pusa',
        vennundalu: 'Vennundalu',
        kapparundalu: 'Kapparundalu',
        nuvvulundalu: 'Nuvvulundalu',
        'panchadara-mithayi': 'Panchadara Mithayi',
        'bellam-mithayi': 'Bellam Mithayi',
        'maramarala-undalu': 'Maramarala Undalu',
        bobbatlu: 'Bobbatlu',
        'khajura-pandu': 'Khajura Pandu',
        jangri: 'Jangri',
        'potato-chips': 'Potato Chips',
        'corn-chips': 'Corn Chips',
        'aaku-pakodi': 'Aaku Pakodi',
        'chakka-pakodi': 'Chakka Pakodi',
        'minapindi-chakralu': 'Minapindi Chakralu',
        'chinna-chakralu': 'Chinna Chakralu',
        'chenakkaya-pakodi': 'Chenakkaya Pakodi',
        chilakalu: 'Chilakalu',
        'pedda-chilakalu': 'Pedda Chilakalu',
        'veyinchina-pachipappu': 'Veyinchina Pachipappu',
        'osmania-biscuits': 'Osmania Biscuits',
        'white-cake': 'White Cake',
        'plain-bread': 'Plain Bread',
        'yellow-cake-with-cherries': 'Yellow Cake with Cherries',
      },
      categories: {
        traditional: {
          title: 'Traditional Indian Sweets',
          description:
            'Classic neighbourhood favourites to enquire about when visiting or calling the shop. Final varieties can be updated here.',
          imageAlt:
            'Illustrative photograph of golden laddus and traditional Indian sweets on a cream ceramic plate',
        },
        'milk-based': {
          title: 'Milk-Based Sweets',
          description:
            'A provisional placeholder for milk-based sweets such as pedas, kalakand, or barfi. Call us to check what is in store.',
          imageAlt:
            'Illustrative photograph of cream-toned milk-based Indian sweets garnished with saffron on porcelain',
        },
        'dry-fruit': {
          title: 'Dry Fruit Sweets',
          description:
            'A provisional placeholder for nut and dry fruit sweets. Replace this entry with confirmed items and photos from the shop.',
          imageAlt:
            'Illustrative photograph of diamond-cut cashew sweets, pistachio rolls, and fig barfi on dark wood',
        },
        gifting: {
          title: 'Celebration & Gifting Options',
          description:
            'A provisional placeholder for sweet selections suited to family visits and celebrations. Enquire by phone for current options.',
          imageAlt:
            'Illustrative photograph of an open burgundy gift box containing assorted Indian sweets on cream linen',
        },
      },
    },
    whyChoose: {
      eyebrow: 'Why Visit Us',
      heading: 'Sweet Moments Start Here.',
      features: {
        convenience: {
          title: 'Local Convenience',
          description: 'Find us conveniently in Repalle, beside Akshaya Hotel.',
        },
        enquiries: {
          title: 'Easy Enquiries',
          description: 'Connect directly with our shop for product availability and enquiries.',
        },
        moments: {
          title: 'Everyday Sweet Moments',
          description: 'Explore sweets for everyday enjoyment and special occasions.',
        },
        hours: {
          title: 'Convenient Store Hours',
          description: 'Visit us between 8:00 AM and 10:30 PM.',
        },
      },
    },
    occasions: {
      eyebrow: 'Celebrations & Occasions',
      heading: 'Make Every Occasion Sweeter.',
      supportingText: "Celebrate life's little and big moments with something sweet.",
      tags: ['Family gatherings', 'Festivals', 'Birthdays', 'Weddings', 'Special occasions'],
      primaryCta: 'Call to Enquire',
      secondaryCta: 'Visit Our Shop',
      samplePhotoBadge: 'Illustrative lifestyle photo',
      imageAlt:
        'Illustrative festive spread of Indian sweets on brass trays with soft clay diyas and marigold petals',
    },
    location: {
      eyebrow: 'Visit Our Shop',
      heading: 'Come Visit Us in Repalle.',
      storeInfoEyebrow: 'Store Information',
      addressLabel: 'Address',
      hoursLabel: 'Working Hours',
      phonesLabel: 'Phone Numbers',
      directionsCta: 'Get Directions',
      callCta: 'Call Now',
      mapPlaceholderBadge: 'Editable Map Placeholder',
      mapPlaceholderNoteBefore:
        'An embedded map is intentionally withheld until the exact Google Maps pin for Mohan Rao Sweets is verified, ensuring visitors never see an inaccurate location. Owners can add the verified embed URL in',
      mapPlaceholderNoteAfter: '.',
      searchMapsCta: 'Search on Google Maps',
    },
    contact: {
      eyebrow: 'Contact Us',
      heading: "We'd Love to Hear From You.",
      supportingText: 'For product enquiries and information, get in touch with Mohan Rao Sweets.',
      primaryPhoneLabel: 'Primary Phone',
      secondaryPhoneLabel: 'Alternate Phone',
      tapToCall: 'Tap to call',
      callNowCta: 'Call Now',
      contactShopCta: 'Contact Our Shop',
      formTitle: 'Send a Quick Phone Enquiry',
      formSubtitle:
        "Draft your message below to open it directly in your phone's SMS app addressed to +91 98661 46972.",
      nameLabel: 'Name',
      namePlaceholder: 'Your name',
      phoneLabel: 'Phone Number',
      phonePlaceholder: '+91 9XXXXXXXXX',
      messageLabel: 'Message',
      messagePlaceholder: 'Write your enquiry about available sweets or visiting hours...',
      submitCta: 'Open in SMS App',
      honestNote: 'No online form storage — messages go straight from your phone.',
      readyTitle: 'Your enquiry is ready to send',
      copyText: 'Copy text',
      copiedText: 'Copied',
      desktopHint: 'On desktop? Copy your message or call us directly at',
      smsGreeting: 'Hello Mohan Rao Sweets,',
      smsNamePrefix: 'Name:',
      smsPhonePrefix: 'Phone:',
      smsEnquiryPrefix: 'Enquiry:',
    },
    footer: {
      description:
        'Your neighbourhood sweet shop in Repalle, welcoming families, students, and local residents every day.',
      navigateHeading: 'Navigate',
      visitHeading: 'Visit the Shop',
      callHeading: 'Call Us',
      directionsLink: 'Google Maps Directions',
      copyright: '© 2026 Mohan Rao Sweets. All Rights Reserved.',
      previewNote: 'Sample photos & category placeholders shown for preview.',
    },
    mobileBar: {
      callNow: 'Call Now',
      directions: 'Directions',
    },
  },

  te: {
    meta: {
      title: 'Mohan Rao Sweets | రేపల్లెలోని మిఠాయి షాప్',
      description:
        'రేపల్లెలో అక్షయ హోటల్ పక్కన ఉన్న Mohan Rao Sweets ను సందర్శించండి. మిఠాయిల వివరాలకు కాల్ చేయండి. ప్రతి రోజు ఉదయం 8:00 నుండి రాత్రి 10:30 వరకు తెరిచి ఉంటుంది.',
    },
    accessibility: {
      skipToContent: 'ప్రధాన విషయానికి వెళ్ళండి',
      primaryNav: 'ప్రధాన మెనూ',
      openMenu: 'మెనూ తెరవండి',
      closeMenu: 'మెనూ మూసివేయండి',
      quickActions: 'త్వరిత షాప్ చర్యలు',
      occasionsLabel: 'మిఠాయిలు ఆస్వాదించే సందర్భాలు',
      mapTitle: 'Mohan Rao Sweets లొకేషన్ మ్యాప్',
      languageSelectorLabel: 'భాషను ఎంచుకోండి',
    },
    brand: {
      cityLabel: 'రేపల్లె',
      teluguSubtitle: 'మిఠాయి కొట్టు',
      tagline: 'ప్రతి మిఠాయిలో ఆనందం',
      locationShort: 'అక్షయ హోటల్ పక్కన, రేపల్లె',
      addressLine1: 'అక్షయ హోటల్ పక్కన',
      addressLine2: 'రేపల్లె, ఆంధ్రప్రదేశ్, భారతదేశం',
      hoursLabel: 'ప్రతి రోజు',
      hoursTime: 'ఉదయం 8:00 – రాత్రి 10:30',
      hoursFull: 'ప్రతి రోజు: ఉదయం 8:00 – రాత్రి 10:30',
    },
    welcome: {
      greeting: 'నమస్కారం! మోహన్ రావు స్వీట్స్‌కు స్వాగతం',
      skip: 'దాటవేయి',
      namasteAlt: 'నమస్కారం చేస్తున్న చేతుల చిత్రం',
    },
    thankYou: {
      exploreAgain: 'మళ్ళీ మిఠాయిలు చూడండి',
      enquireNow: 'కాల్ / ఆర్డర్ విచారణ',
      whatsappCta: 'వాట్సాప్ విచారణ',
    },
    phase2: {
      cartLabel: 'కార్ట్',
      myOrderNav: 'ఆర్డర్ స్థితి',
      outOfStock: 'ప్రస్తుతం అందుబాటులో లేదు',
      addToCart: 'కార్ట్‌లో చేర్చండి',
      added: 'చేర్చబడింది',
      customQty: 'ఇతర పరిమాణం',
      apply: 'సెట్ చేయండి',
      grams: 'గ్రా.',
      kilograms: 'కిలో',
      invalidQty: 'సరైన పరిమాణం నమోదు చేయండి (50 గ్రా. – 50 కిలోలు)',
      pricePending: 'ధర ఇంకా నిర్ణయించబడలేదు',
      testOrderBadge: 'టెస్ట్ ఆర్డర్ – ధర ఇంకా నమోదు చేయబడలేదు',
      cartTitle: 'మీ మిఠాయి కార్ట్',
      cartEmptyTitle: 'మీ కార్ట్ ఖాళీగా ఉంది',
      cartEmptyBody: 'షాప్ నుండి తీసుకెళ్ళడానికి మా 49 రకాల మిఠాయిలు & స్నాక్స్ నుండి ఎంచుకోండి.',
      continueShopping: 'షాపింగ్ కొనసాగించండి',
      clearCart: 'కార్ట్ ఖాళీ చేయండి',
      remove: 'తొలగించండి',
      subtotal: 'ఉప మొత్తం',
      discount: 'తగ్గింపు',
      gst: 'జీఎస్‌టీ',
      finalTotal: 'తుది మొత్తం',
      proceedToCheckout: 'చెక్అవుట్‌కు వెళ్ళండి',
      viewFullCart: 'పూర్తి కార్ట్ చూడండి',
      pickupOnlyBannerTitle: 'షాప్ పికప్ మాత్రమే – హోమ్ డెలివరీ లేదు',
      pickupOnlyBannerBody:
        'మీ ఆర్డర్ షాప్ నుండి నేరుగా తీసుకెళ్ళడానికి మాత్రమే. హోమ్ డెలివరీ సౌకర్యం లేదు. దయచేసి రేపల్లెలోని Mohan Rao Sweets వద్ద మీ ఆర్డర్‌ను తీసుకోండి.',
      collectionLocationTitle: 'ఆర్డర్ తీసుకోవలసిన ప్రదేశం',
      checkoutTitle: 'షాప్ పికప్ చెక్అవుట్',
      step1: '1. కార్ట్ పరిశీలన',
      step2: '2. కస్టమర్ వివరాలు',
      step3: '3. పికప్ తేదీ & సమయం',
      step4: '4. పికప్ నిబంధన నిర్ధారణ',
      step5: '5. ఆర్డర్ నమోదు',
      fullName: 'పూర్తి పేరు *',
      townVillage: 'ఊరు / గ్రామం *',
      townVillageNote: 'కస్టమర్ వివరాల కోసం మాత్రమే (హోమ్ డెలివరీ లేదు).',
      primaryMobile: 'ప్రధాన మొబైల్ నంబర్ *',
      alternateMobile: 'ప్రత్యామ్నాయ మొబైల్ నంబర్ (ఐచ్ఛికం)',
      pickupDate: 'పికప్ తేదీ *',
      pickupTime: 'పికప్ సమయం *',
      pickupSubjectNote: 'మీరు ఎంచుకున్న పికప్ సమయం షాప్ నిర్ధారణకు లోబడి ఉంటుంది.',
      noSlotsAvailable: 'ఈ తేదీకి సమయాలు అందుబాటులో లేవు. దయచేసి మరొక తేదీని ఎంచుకోండి.',
      orderNotes: 'అదనపు సూచనలు (ఐచ్ఛికం)',
      pickupConfirmLabel:
        'ఇది షాప్ పికప్ ఆర్డర్ అని నేను అర్థం చేసుకున్నాను మరియు Mohan Rao Sweets నుండి నా ఆర్డర్‌ను నేరుగా తీసుకుంటాను.',
      placeTestOrder: 'టెస్ట్ ఆర్డర్ నమోదు చేయండి',
      placeOrder: 'పికప్ ఆర్డర్ నమోదు చేయండి',
      submittingOrder: 'ఆర్డర్ సేవ్ అవుతోంది...',
      orderConfirmedTitle: 'ఆర్డర్ నమోదైంది – షాప్ నిర్ధారణ కోసం వేచి ఉంది',
      orderIdLabel: 'ఆర్డర్ ఐడీ',
      orderStatusLabel: 'ఆర్డర్ స్థితి',
      paymentStatusLabel: 'చెల్లింపు స్థితి',
      whatsappBtn: 'వాట్సాప్‌లో ఆర్డర్ పంపండి',
      whatsappSendNote: 'షాప్‌ను సంప్రదించడానికి దయచేసి వాట్సాప్‌లో Send నొక్కండి.',
      viewInvoice: 'ఇన్‌వాయిస్ చూడండి',
      printInvoice: 'ప్రింట్ / PDF సేవ్ చేయండి',
      backToStore: 'షాప్‌కు తిరిగి వెళ్ళండి',
      trackOrderTitle: 'మీ ఆర్డర్ స్థితి & ఇన్‌వాయిస్ చూడండి',
      trackOrderSubtitle:
        'మీ ఆర్డర్ ఐడీ (ఉదా. MRS-2026-0001) మరియు ప్రధాన మొబైల్ నంబర్‌ను నమోదు చేయండి.',
      trackOrderBtn: 'ఆర్డర్ చూడండి',
      upiSectionTitle: 'UPI చెల్లింపు',
      upiDisabledNotice:
        'ధరలు ఇంకా తాత్కాలికంగా (₹XXXX / kg) ఉన్నందున ఆన్‌లైన్ చెల్లింపులు నిలిపివేయబడ్డాయి.',
      upiRefLabel: 'UPI ట్రాన్సాక్షన్ రిఫరెన్స్ / UTR',
      upiSubmitBtn: 'ధృవీకరణ కోసం పంపండి',
      orderStatuses: {
        new_order: 'కొత్త ఆర్డర్',
        awaiting_owner_confirmation: 'షాప్ యజమాని నిర్ధారణ కోసం వేచి ఉంది',
        confirmed: 'నిర్ధారించబడింది',
        awaiting_payment: 'చెల్లింపు కోసం వేచి ఉంది',
        paid: 'చెల్లించబడింది',
        preparing: 'తయారవుతోంది',
        ready_for_pickup: 'తీసుకెళ్ళడానికి సిద్ధం',
        collected_completed: 'తీసుకెళ్ళబడింది / పూర్తయింది',
        cancelled: 'రద్దు చేయబడింది',
        refund_pending: 'రీఫండ్ పెండింగ్‌లో ఉంది',
        refunded: 'రీఫండ్ చేయబడింది',
      },
      paymentStatuses: {
        not_payable_test_order: 'చెల్లింపు అవసరం లేదు (టెస్ట్ ఆర్డర్)',
        unpaid: 'చెల్లించబడలేదు',
        verification_pending: 'చెల్లింపు పరిశీలనలో ఉంది',
        paid: 'చెల్లించబడింది',
        refund_pending: 'రీఫండ్ పెండింగ్‌లో ఉంది',
        refunded: 'రీఫండ్ చేయబడింది',
      },
    },
    nav: {
      home: 'హోమ్',
      about: 'మా గురించి',
      sweets: 'మా మిఠాయిలు',
      visit: 'షాప్ వివరాలు',
      contact: 'సంప్రదించండి',
      callNow: 'కాల్ చేయండి',
      callShort: 'కాల్',
      callWithNumber: 'కాల్ చేయండి: +91 98661 46972',
    },
    hero: {
      headlineStart: 'ప్రతి వేడుకకూ ఇంకాస్త ',
      headlineAccent: 'తీయదనం.',
      supportingText:
        'రేపల్లెలోని మీ పరిచయమైన మిఠాయి షాప్ Mohan Rao Sweets లో సంప్రదాయ తీయదనాన్ని ఆస్వాదించండి.',
      primaryCta: 'వివరాలకు కాల్ చేయండి',
      secondaryCta: 'మా షాప్‌కు రండి',
      openEveryDayLabel: 'ప్రతి రోజు తెరిచి ఉంటుంది',
      directEnquiryLabel: 'నేరుగా సంప్రదించండి',
      sampleVisualBadge: 'నమూనా చిత్రం · మార్చుకోవచ్చు',
      visitCardEyebrow: 'రేపల్లెలో సందర్శించండి',
      imageAlt: 'ఇత్తడి పళ్ళెంలో అందంగా అమర్చిన సంప్రదాయ భారతీయ మిఠాయిల నమూనా చిత్రం',
    },
    about: {
      eyebrowPrefix: 'స్వాగతం —',
      heading: 'చిన్న తీయదనం, ఎంతో సంతోషం.',
      description:
        'కొన్ని క్షణాలు తీపితో పంచుకున్నప్పుడు మరింత ప్రత్యేకంగా మారుతాయి. రేపల్లెలోని మీ స్థానిక మిఠాయి షాప్ Mohan Rao Sweets మిమ్మల్ని ఆత్మీయంగా ఆహ్వానిస్తోంది. ఇక్కడ అందుబాటులో ఉన్న మిఠాయిలను తెలుసుకొని, మీ రోజువారీ క్షణాలను మరియు వేడుకలను మరింత తీపిగా మార్చుకోండి.',
      locationCardTitle: 'రేపల్లె నడిబొడ్డున',
      locationCardBody: 'అక్షయ హోటల్ పక్కన, రేపల్లెలో సులభంగా చేరుకోగల ప్రదేశం.',
      enquiryCardTitle: 'నేరుగా విచారించండి',
      enquiryCardBody:
        'లభ్యత తెలుసుకోవడానికి ప్రతి రోజు ఉదయం 8:00 నుండి రాత్రి 10:30 వరకు కాల్ చేయండి.',
      imageAlt: 'ఇత్తడి మరియు పింగాణీ గిన్నెలలో ఉంచిన భారతీయ మిఠాయిల నమూనా చిత్రం',
    },
    sweets: {
      eyebrow: 'మిఠాయిలు & హాట్స్ మెనూ',
      heading: 'మా మిఠాయిలు & హాట్ స్పెషల్స్',
      subheading: 'ప్రతి వేడుకకూ సంప్రదాయ రుచులతో తాజాగా సిద్ధం చేయబడినవి.',
      provisionalNotice:
        'ధరలు, పదార్థాలు మరియు రోజువారీ లభ్యతను ఫోన్ ద్వారా నేరుగా తెలుసుకోవచ్చు. ప్లేస్‌హోల్డర్ ఉన్న వస్తువులకు నిర్ధారిత చిత్రాలు త్వరలో జోడించబడతాయి.',
      sampleBadge: 'చిత్రం త్వరలో',
      availabilityLabel: 'ధర కోసం కాల్ చేయండి',
      enquireLink: 'విచారించండి',
      ctaButton: 'లభ్యత కోసం కాల్ చేయండి',
      primaryLineLabel: 'ప్రధాన ఫోన్ నంబర్:',
      allFilterLabel: 'అన్ని వస్తువులు',
      itemCountSuffix: 'రకాలు',
      callForPrice: 'ధర కోసం కాల్ చేయండి',
      enquireNow: 'విచారించండి',
      photoPendingTitle: 'చిత్రం త్వరలో',
      photoPendingSubtitle: 'వివరాల కోసం షాప్‌కు కాల్ చేయండి',
      secondaryLinePrefix: 'ప్రత్యామ్నాయ నంబర్:',
      jumpToLabel: 'వర్గాన్ని ఎంచుకోండి:',
      menuCategories: {
        'traditional-sweets': 'సంప్రదాయ మిఠాయిలు',
        'special-sweets': 'ప్రత్యేక మిఠాయిలు',
        'mixtures-snacks': 'మిక్చర్లు & స్నాక్స్',
        'andhra-specials': 'సంప్రదాయ ఆంధ్ర స్పెషల్స్',
        'biscuits-special-items': 'బిస్కెట్లు & ప్రత్యేక వస్తువులు',
      },
      itemNames: {
        'sana-boondi-laddu': 'సన్న బూందీ లడ్డు',
        'lavu-boondi-laddu': 'లావు బూందీ లడ్డు',
        papidi: 'పాపిడి',
        'mysore-pak': 'మైసూర్ పాక్',
        'white-mysore-pak': 'తెల్ల మైసూర్ పాక్',
        'halwa-pieces': 'హల్వా పీసులు',
        'dry-fruits-laddu': 'డ్రై ఫ్రూట్స్ లడ్డు',
        akber: 'అక్బర్',
        kalakni: 'కలాక్నీ',
        mixture: 'మిక్చర్',
        'plain-mixture': 'ప్లెయిన్ మిక్చర్',
        'dal-mudi': 'దాల్ ముది',
        'popu-chakodi': 'పోపు చకోడి',
        'plain-orange-chakodi': 'ప్లెయిన్ ఆరెంజ్ చకోడి',
        'colour-batani': 'కలర్ బఠాణీ',
        'green-batani': 'పచ్చి బఠాణీ',
        chakalu: 'చెక్కలు',
        kaja: 'కాజా',
        sunnunda: 'సున్నుండ',
        putharekulu: 'పూతరేకులు',
        'palli-undalu': 'పల్లి ఉండలు',
        'heart-symbol-biscuits': 'హార్ట్ సింబల్ బిస్కెట్లు',
        'moon-symbol-biscuits': 'మూన్ సింబల్ బిస్కెట్లు',
        chandamama: 'చందమామ',
        vampusa: 'వాంపూస',
        'sana-pusa': 'సన్న పూస',
        vennundalu: 'వెన్నుండలు',
        kapparundalu: 'కప్పారుండలు',
        nuvvulundalu: 'నువ్వులుండలు',
        'panchadara-mithayi': 'పంచదార మిఠాయి',
        'bellam-mithayi': 'బెల్లం మిఠాయి',
        'maramarala-undalu': 'మరమరాల ఉండలు',
        bobbatlu: 'బొబ్బట్లు',
        'khajura-pandu': 'ఖర్జూర పండు',
        jangri: 'జాంగ్రీ',
        'potato-chips': 'పొటాటో చిప్స్',
        'corn-chips': 'కార్న్ చిప్స్',
        'aaku-pakodi': 'ఆకు పకోడీ',
        'chakka-pakodi': 'చెక్క పకోడీ',
        'minapindi-chakralu': 'మినపిండి చక్రాలు',
        'chinna-chakralu': 'చిన్న చక్రాలు',
        'chenakkaya-pakodi': 'చెనక్కాయ పకోడీ',
        chilakalu: 'చిలకలు',
        'pedda-chilakalu': 'పెద్ద చిలకలు',
        'veyinchina-pachipappu': 'వేయించిన పచ్చిపప్పు',
        'osmania-biscuits': 'ఉస్మానియా బిస్కెట్లు',
        'white-cake': 'వైట్ కేక్',
        'plain-bread': 'ప్లెయిన్ బ్రెడ్',
        'yellow-cake-with-cherries': 'ఎల్లో కేక్ విత్ చెర్రీస్',
      },
      categories: {
        traditional: {
          title: 'సంప్రదాయ భారతీయ మిఠాయిలు',
          description:
            'షాప్‌ను సందర్శించినప్పుడు లేదా కాల్ చేసినప్పుడు విచారించగల సంప్రదాయ మిఠాయిల నమూనా వర్గం. తుది రకాలను ఇక్కడ నవీకరించవచ్చు.',
          imageAlt: 'పింగాణీ పళ్ళెంలో లడ్డూలు మరియు సంప్రదాయ మిఠాయిల నమూనా చిత్రం',
        },
        'milk-based': {
          title: 'పాల మిఠాయిలు',
          description:
            'పేడా, కలకంద్, బర్ఫీ వంటి పాల ఆధారిత మిఠాయిల కోసం తాత్కాలిక వర్గం. షాప్‌లో అందుబాటులో ఉన్నవాటి కోసం కాల్ చేయండి.',
          imageAlt: 'కుంకుమపువ్వుతో అలంకరించిన పాల మిఠాయిల నమూనా చిత్రం',
        },
        'dry-fruit': {
          title: 'డ్రై ఫ్రూట్ మిఠాయిలు',
          description:
            'జీడిపప్పు, పిస్తా, అంజీర్ వంటి డ్రై ఫ్రూట్ మిఠాయిల కోసం తాత్కాలిక వర్గం. నిర్ధారిత వివరాలు మరియు చిత్రాలతో మార్చుకోవచ్చు.',
          imageAlt: 'చెక్క బోర్డుపై జీడిపప్పు బర్ఫీ, పిస్తా రోల్స్ మరియు అంజీర్ మిఠాయిల నమూనా చిత్రం',
        },
        gifting: {
          title: 'వేడుకలు & బహుమతి ఎంపికలు',
          description:
            'కుటుంబ కలయికలు మరియు వేడుకలకు తగిన మిఠాయిల కోసం తాత్కాలిక వర్గం. ప్రస్తుత ఎంపికల కోసం ఫోన్ ద్వారా సంప్రదించండి.',
          imageAlt: 'తెరిచి ఉన్న మెరూన్ గిఫ్ట్ బాక్స్‌లో వివిధ రకాల మిఠాయిల నమూనా చిత్రం',
        },
      },
    },
    whyChoose: {
      eyebrow: 'ఎందుకు సందర్శించాలి',
      heading: 'తీయని క్షణాలు ఇక్కడే మొదలవుతాయి.',
      features: {
        convenience: {
          title: 'స్థానిక సౌకర్యం',
          description: 'రేపల్లెలో అక్షయ హోటల్ పక్కన సులభంగా చేరుకోగల ప్రదేశంలో ఉంది.',
        },
        enquiries: {
          title: 'సులభమైన విచారణ',
          description: 'మిఠాయిల లభ్యత మరియు వివరాల కోసం మా షాప్‌తో నేరుగా మాట్లాడండి.',
        },
        moments: {
          title: 'ప్రతి రోజు తీయని క్షణాలు',
          description: 'రోజువారీ ఆనందం కోసం మరియు ప్రత్యేక వేడుకల కోసం మిఠాయిలను చూడండి.',
        },
        hours: {
          title: 'అనుకూలమైన షాప్ వేళలు',
          description: 'ప్రతి రోజు ఉదయం 8:00 నుండి రాత్రి 10:30 వరకు సందర్శించండి.',
        },
      },
    },
    occasions: {
      eyebrow: 'వేడుకలు & సందర్భాలు',
      heading: 'ప్రతి సందర్భాన్ని మరింత తీపిగా చేయండి.',
      supportingText: 'జీవితంలోని చిన్న మరియు పెద్ద ఆనందాలను తీయదనంతో జరుపుకోండి.',
      tags: ['కుటుంబ కలయికలు', 'పండుగలు', 'పుట్టినరోజులు', 'వివాహాలు', 'ప్రత్యేక సందర్భాలు'],
      primaryCta: 'వివరాలకు కాల్ చేయండి',
      secondaryCta: 'మా షాప్‌ను సందర్శించండి',
      samplePhotoBadge: 'నమూనా వేడుక చిత్రం',
      imageAlt: 'దీపాలు మరియు బంతిపూల రెక్కల మధ్య ఇత్తడి పళ్ళెంలో అమర్చిన మిఠాయిల నమూనా చిత్రం',
    },
    location: {
      eyebrow: 'మా షాప్‌ను సందర్శించండి',
      heading: 'రేపల్లెలో మా షాప్‌కు రండి.',
      storeInfoEyebrow: 'షాప్ వివరాలు',
      addressLabel: 'చిరునామా',
      hoursLabel: 'పని వేళలు',
      phonesLabel: 'ఫోన్ నంబర్లు',
      directionsCta: 'దారి చూపించు',
      callCta: 'కాల్ చేయండి',
      mapPlaceholderBadge: 'మార్చుకోగల మ్యాప్ స్థలం',
      mapPlaceholderNoteBefore:
        'Mohan Rao Sweets యొక్క ఖచ్చితమైన గూగుల్ మ్యాప్స్ లొకేషన్ నిర్ధారించబడే వరకు తప్పుడు చిరునామా కనిపించకుండా ఎంబెడెడ్ మ్యాప్‌ను ఉంచడం లేదు. ధృవీకరించిన మ్యాప్ ఎంబెడ్ లింక్‌ను',
      mapPlaceholderNoteAfter: ' లో జోడించవచ్చు.',
      searchMapsCta: 'గూగుల్ మ్యాప్స్‌లో వెతకండి',
    },
    contact: {
      eyebrow: 'సంప్రదించండి',
      heading: 'మీతో మాట్లాడాలని మేము ఎదురుచూస్తున్నాము.',
      supportingText:
        'మిఠాయిల వివరాలు మరియు ఇతర సమాచారం కోసం Mohan Rao Sweets ను సంప్రదించండి.',
      primaryPhoneLabel: 'ప్రధాన ఫోన్',
      secondaryPhoneLabel: 'ప్రత్యామ్నాయ ఫోన్',
      tapToCall: 'కాల్ చేయండి',
      callNowCta: 'కాల్ చేయండి',
      contactShopCta: 'షాప్‌ను సంప్రదించండి',
      formTitle: 'త్వరిత ఫోన్ సందేశం పంపండి',
      formSubtitle:
        'మీ సందేశాన్ని క్రింద రాయండి — అది మీ ఫోన్ SMS యాప్‌లో నేరుగా +91 98661 46972 నంబర్‌కు సిద్ధంగా తెరుచుకుంటుంది.',
      nameLabel: 'పేరు',
      namePlaceholder: 'మీ పేరు',
      phoneLabel: 'ఫోన్ నంబర్',
      phonePlaceholder: '+91 9XXXXXXXXX',
      messageLabel: 'సందేశం',
      messagePlaceholder: 'అందుబాటులో ఉన్న మిఠాయిలు లేదా షాప్ వేళల గురించి మీ ప్రశ్న రాయండి...',
      submitCta: 'SMS యాప్‌లో తెరవండి',
      honestNote: 'ఆన్‌లైన్‌లో వివరాలు నిల్వ చేయబడవు — సందేశం నేరుగా మీ ఫోన్ నుండే వెళుతుంది.',
      readyTitle: 'మీ సందేశం పంపడానికి సిద్ధంగా ఉంది',
      copyText: 'కాపీ చేయండి',
      copiedText: 'కాపీ అయింది',
      desktopHint: 'డెస్క్‌టాప్‌లో ఉన్నారా? సందేశాన్ని కాపీ చేసుకోండి లేదా నేరుగా కాల్ చేయండి:',
      smsGreeting: 'నమస్కారం Mohan Rao Sweets,',
      smsNamePrefix: 'పేరు:',
      smsPhonePrefix: 'ఫోన్:',
      smsEnquiryPrefix: 'వివరాలు:',
    },
    footer: {
      description:
        'రేపల్లెలోని మీ పరిచయమైన మిఠాయి షాప్ — కుటుంబాలు, విద్యార్థులు మరియు స్థానిక ప్రజలను ప్రతి రోజు ఆత్మీయంగా ఆహ్వానిస్తోంది.',
      navigateHeading: 'విభాగాలు',
      visitHeading: 'షాప్ వివరాలు',
      callHeading: 'కాల్ చేయండి',
      directionsLink: 'గూగుల్ మ్యాప్స్ దారి',
      copyright: '© 2026 Mohan Rao Sweets. సర్వ హక్కులు ప్రత్యేకించబడినవి.',
      previewNote: 'ప్రివ్యూ కోసం నమూనా చిత్రాలు మరియు తాత్కాలిక వర్గాలు చూపబడ్డాయి.',
    },
    mobileBar: {
      callNow: 'కాల్ చేయండి',
      directions: 'దారి',
    },
  },
};
