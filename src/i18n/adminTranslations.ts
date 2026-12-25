import type { OrderStatus, PaymentStatus } from '../types/phase2';

export type AdminLang = 'en' | 'te';

export interface AdminTranslations {
  welcomeTitle: string;
  welcomeSub: string;
  ownerConsole: string;
  loginTitle: string;
  loginSubtitle: string;
  passwordLabel: string;
  signIn: string;
  notConfiguredTitle: string;
  notConfiguredHelp: string;
  checkingSession: string;
  nav: {
    home: string;
    products: string;
    addProduct: string;
    orders: string;
    prices: string;
    schedule: string;
    settings: string;
    logout: string;
  };
  stats: {
    totalOrders: string;
    awaitingConfirmation: string;
    preparing: string;
    readyForPickup: string;
    completed: string;
    totalProducts: string;
    productsWithoutPrices: string;
  };
  product: {
    addNewBtn: string;
    editTitle: string;
    addTitle: string;
    searchPlaceholder: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    step5: string;
    step6: string;
    step7: string;
    step8: string;
    nameLabel: string;
    namePlaceholder: string;
    descLabel: string;
    descPlaceholder: string;
    uploadBtn: string;
    replaceImage: string;
    removeImage: string;
    uploading: string;
    imageHint: string;
    availabilityLabel: string;
    available: string;
    outOfStock: string;
    price250gLabel: string;
    price500gLabel: string;
    price1kgLabel: string;
    originalPriceLabel: string;
    offerPriceLabel: string;
    discountActive: string;
    removeDiscount: string;
    previewTitle: string;
    saveProduct: string;
    saveAndAddAnother: string;
    updateProduct: string;
    currentPrice: string;
    editPrice: string;
    saveChanges: string;
    lastUpdated: string;
    pricesUpdatedSuccess: string;
    noPriceSet: string;
    cancel: string;
    edit: string;
    delete: string;
    markOutOfStock: string;
    markAvailable: string;
    deleteConfirm: string;
    yesDelete: string;
    addedSuccess: string;
    updatedSuccess: string;
    deletedSuccess: string;
    archivedSuccess: string;
    errNameRequired: string;
    errImageRequired: string;
    errDiscountInvalid: string;
    pricePending: string;
  };
  orders: {
    title: string;
    searchPlaceholder: string;
    allStatuses: string;
    noOrders: string;
    retentionNoticeTitle: string;
    retentionNoticeBody: string;
    pickupLabel: string;
    completedLabel: string;
    scheduledDeletionLabel: string;
    remainingSuffix: string;
    dueCleanup: string;
    invoiceBtn: string;
    confirmBtn: string;
    preparingBtn: string;
    readyBtn: string;
    collectedBtn: string;
    cancelBtn: string;
    pickupOnlyNote: string;
  };
  schedule: {
    title: string;
    openTime: string;
    closeTime: string;
    prepTime: string;
    slotInterval: string;
    maxOrdersPerSlot: string;
    blockedDate: string;
    addDate: string;
    save: string;
    saved: string;
  };
  settings: {
    title: string;
    upiId: string;
    upiQrUrl: string;
    instructions: string;
    discountPercent: string;
    gstPercent: string;
    save: string;
    saved: string;
    changePasswordTitle: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
    minLengthHint: string;
    showPasswords: string;
    hidePasswords: string;
    changePasswordBtn: string;
    passwordChangedSuccess: string;
  };
  orderStatuses: Record<OrderStatus, string>;
  paymentStatuses: Record<PaymentStatus, string>;
}

export const ADMIN_TRANSLATIONS: Record<AdminLang, AdminTranslations> = {
  en: {
    welcomeTitle: 'Welcome to Mohan Rao Sweets',
    welcomeSub: 'Simple shop management for products, prices, discounts, and pickup orders.',
    ownerConsole: 'Mohan Rao Sweets · Owner Panel',
    loginTitle: 'Owner Admin Login',
    loginSubtitle: 'Restricted to authorized Mohan Rao Sweets owners.',
    passwordLabel: 'Owner Password',
    signIn: 'Sign In',
    notConfiguredTitle: 'ADMIN_PASSWORD environment variable is not configured on the server yet.',
    notConfiguredHelp:
      'Open Vercel Project Settings → Environment Variables, add ADMIN_PASSWORD with your chosen strong password for Production, and redeploy.',
    checkingSession: 'Checking owner session...',
    nav: {
      home: 'Home',
      products: 'Products',
      addProduct: 'Add New Product',
      orders: 'Orders',
      prices: 'Prices & Discounts',
      schedule: 'Pickup Schedule',
      settings: 'Settings',
      logout: 'Logout',
    },
    stats: {
      totalOrders: 'Total Orders',
      awaitingConfirmation: 'Awaiting Confirmation',
      preparing: 'Preparing',
      readyForPickup: 'Ready for Pickup',
      completed: 'Completed',
      totalProducts: 'Active Products',
      productsWithoutPrices: 'Products Without Prices',
    },
    product: {
      addNewBtn: '+ Add New Product',
      editTitle: 'Edit Product',
      addTitle: 'Add New Product',
      searchPlaceholder: 'Search sweets or snacks...',
      step1: 'STEP 1 – Product Name & Details',
      step2: 'STEP 2 – Upload Product Photo',
      step3: 'STEP 3 – 250 Grams Price',
      step4: 'STEP 4 – 500 Grams Price',
      step5: 'STEP 5 – 1 Kilogram Price',
      step6: 'STEP 6 – Optional Discount (Offer Price)',
      step7: 'STEP 7 – Customer Card Preview',
      step8: 'STEP 8 – Save & Publish',
      nameLabel: 'Product Name *',
      namePlaceholder: 'e.g. Kaju Katli',
      descLabel: 'Short Description (Optional)',
      descPlaceholder: 'Optional short note for customers...',
      uploadBtn: 'Choose Photo from Phone / Computer',
      replaceImage: 'Change Photo',
      removeImage: 'Remove Photo',
      uploading: 'Uploading photo...',
      imageHint: 'Supports JPG, PNG, or WebP up to 4 MB.',
      availabilityLabel: 'Availability',
      available: 'Available',
      outOfStock: 'Out of Stock',
      price250gLabel: '250 Grams Price (₹)',
      price500gLabel: '500 Grams Price (₹)',
      price1kgLabel: '1 Kilogram Price (₹)',
      originalPriceLabel: 'Original Price (₹)',
      offerPriceLabel: 'Offer / Selling Price (₹)',
      discountActive: '% OFF',
      removeDiscount: 'Remove Discount',
      previewTitle: 'How customers will see this product:',
      saveProduct: 'Save Product',
      saveAndAddAnother: 'Save & Add Another',
      updateProduct: 'Save Changes',
      currentPrice: 'Current Price',
      editPrice: 'Edit Price',
      saveChanges: 'Save Changes',
      lastUpdated: 'Last Updated',
      pricesUpdatedSuccess: 'Prices updated successfully!',
      noPriceSet: 'Not set yet (₹XXXX / kg)',
      cancel: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      markOutOfStock: 'Mark Out of Stock',
      markAvailable: 'Mark Available',
      deleteConfirm: 'Are you sure you want to delete this product?',
      yesDelete: 'Yes, Delete',
      addedSuccess: 'Product added successfully!',
      updatedSuccess: 'Product updated successfully!',
      deletedSuccess: 'Product deleted.',
      archivedSuccess: 'Product archived (kept safely in past order records).',
      errNameRequired: 'Please enter the product name (at least 2 characters).',
      errImageRequired: 'Please upload a product photo before saving.',
      errDiscountInvalid: 'Offer price cannot be higher than the original price.',
      pricePending: '₹XXXX / kg (Price Pending)',
    },
    orders: {
      title: 'Customer Pickup Orders',
      searchPlaceholder: 'Search Order ID, Name, Phone...',
      allStatuses: 'All Statuses',
      noOrders: 'No matching orders yet.',
      retentionNoticeTitle: 'Completed orders are automatically removed after 48 hours.',
      retentionNoticeBody:
        'When you mark an order as Collected / Completed, its 48-hour countdown starts. After 48 hours, it is permanently deleted unless a refund is pending or completed. Active orders are never deleted.',
      pickupLabel: 'Pickup',
      completedLabel: 'Completed',
      scheduledDeletionLabel: 'Scheduled Deletion',
      remainingSuffix: 'remaining',
      dueCleanup: 'Scheduled for next cleanup',
      invoiceBtn: 'Invoice',
      confirmBtn: 'Confirm Order',
      preparingBtn: 'Start Preparing',
      readyBtn: 'Ready for Pickup',
      collectedBtn: 'Collected',
      cancelBtn: 'Cancel Order',
      pickupOnlyNote: 'In-store pickup only (Beside Akshaya Hotel, Repalle)',
    },
    schedule: {
      title: 'Pickup Hours & Holidays',
      openTime: 'Open Time',
      closeTime: 'Close Time',
      prepTime: 'Preparation Time (minutes)',
      slotInterval: 'Slot Interval (minutes)',
      maxOrdersPerSlot: 'Max Orders Per Slot',
      blockedDate: 'Block Holiday / Closed Date',
      addDate: 'Block Date',
      save: 'Save Pickup Schedule',
      saved: 'Pickup schedule saved.',
    },
    settings: {
      title: 'Payment & Tax Settings',
      upiId: 'Shop UPI ID',
      upiQrUrl: 'UPI QR Image URL',
      instructions: 'Customer Payment Instructions',
      discountPercent: 'Extra Cart Discount (%)',
      gstPercent: 'GST (%)',
      save: 'Save Settings',
      saved: 'Settings saved.',
      changePasswordTitle: 'Change Admin Password',
      currentPassword: 'Current Password',
      newPassword: 'New Password',
      confirmPassword: 'Confirm New Password',
      minLengthHint: 'Minimum 12 characters required.',
      showPasswords: 'Show Passwords',
      hidePasswords: 'Hide Passwords',
      changePasswordBtn: 'Change Password',
      passwordChangedSuccess: 'Password changed successfully. Please sign in with your new password.',
    },
    orderStatuses: {
      awaiting_whatsapp_submission: 'Awaiting WhatsApp Submission',
      new_order: 'New Order',
      awaiting_owner_confirmation: 'Awaiting Confirmation',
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
      not_payable_test_order: 'Test Order (Price Pending)',
      unpaid: 'Unpaid',
      verification_pending: 'Verification Pending',
      paid: 'Paid',
      refund_pending: 'Refund Pending',
      refunded: 'Refunded',
    },
  },
  te: {
    welcomeTitle: 'మోహన్ రావు స్వీట్స్ అడ్మిన్ ప్యానెల్‌కు స్వాగతం',
    welcomeSub: 'వస్తువులు, ధరలు, డిస్కౌంట్లు మరియు షాప్ పికప్ ఆర్డర్లను సులభంగా నిర్వహించండి.',
    ownerConsole: 'మోహన్ రావు స్వీట్స్ · యజమాని ప్యానెల్',
    loginTitle: 'యజమాని అడ్మిన్ లాగిన్',
    loginSubtitle: 'మోహన్ రావు స్వీట్స్ యజమానులకు మాత్రమే ప్రవేశం.',
    passwordLabel: 'యజమాని పాస్‌వర్డ్',
    signIn: 'లాగిన్ చేయండి',
    notConfiguredTitle: 'సర్వర్‌లో ADMIN_PASSWORD ఇంకా సెట్ చేయబడలేదు.',
    notConfiguredHelp:
      'Vercel Project Settings → Environment Variables లో ADMIN_PASSWORD ని జోడించి మళ్లీ Deploy చేయండి.',
    checkingSession: 'లాగిన్ వివరాలు తనిఖీ చేస్తున్నాము...',
    nav: {
      home: 'హోమ్',
      products: 'వస్తువులు',
      addProduct: 'కొత్త వస్తువు',
      orders: 'ఆర్డర్లు',
      prices: 'ధరలు & డిస్కౌంట్లు',
      schedule: 'పికప్ సమయాలు',
      settings: 'సెట్టింగ్స్',
      logout: 'లాగ్ అవుట్',
    },
    stats: {
      totalOrders: 'మొత్తం ఆర్డర్లు',
      awaitingConfirmation: 'నిర్ధారణ కోసం వేచి ఉన్నవి',
      preparing: 'తయారవుతున్నవి',
      readyForPickup: 'పికప్‌కు సిద్ధం',
      completed: 'పూర్తయినవి',
      totalProducts: 'అందుబాటులో ఉన్న వస్తువులు',
      productsWithoutPrices: 'ధరలు పెట్టని వస్తువులు',
    },
    product: {
      addNewBtn: '+ కొత్త వస్తువును జోడించండి',
      editTitle: 'వస్తువును మార్చండి',
      addTitle: 'కొత్త వస్తువును జోడించండి',
      searchPlaceholder: 'స్వీట్లు లేదా హాట్ ఐటమ్స్ వెతకండి...',
      step1: 'దశ 1 – వస్తువు పేరు & వివరాలు',
      step2: 'దశ 2 – వస్తువు ఫోటో అప్‌లోడ్ చేయండి',
      step3: 'దశ 3 – 250 గ్రాముల ధర',
      step4: 'దశ 4 – 500 గ్రాముల ధర',
      step5: 'దశ 5 – 1 కిలో ధర',
      step6: 'దశ 6 – డిస్కౌంట్ / ఆఫర్ ధర (ఐచ్ఛికం)',
      step7: 'దశ 7 – కస్టమర్లకు కనిపించే ప్రివ్యూ',
      step8: 'దశ 8 – సేవ్ & పబ్లిష్ చేయండి',
      nameLabel: 'వస్తువు పేరు *',
      namePlaceholder: 'ఉదా: కాజు కట్లీ',
      descLabel: 'చిన్న వివరణ (ఐచ్ఛికం)',
      descPlaceholder: 'కస్టమర్లకు కనిపించే చిన్న వివరణ...',
      uploadBtn: 'ఫోన్ / కంప్యూటర్ నుండి ఫోటో ఎంచుకోండి',
      replaceImage: 'ఫోటో మార్చండి',
      removeImage: 'ఫోటో తొలగించండి',
      uploading: 'ఫోటో అప్‌లోడ్ అవుతోంది...',
      imageHint: 'JPG, PNG లేదా WebP (4 MB లోపు) ఫోటోలు వాడండి.',
      availabilityLabel: 'లభ్యత (Availability)',
      available: 'అందుబాటులో ఉంది',
      outOfStock: 'స్టాక్ లేదు',
      price250gLabel: '250 గ్రాముల ధర (₹)',
      price500gLabel: '500 గ్రాముల ధర (₹)',
      price1kgLabel: '1 కిలో ధర (₹)',
      originalPriceLabel: 'అసలు ధర (₹)',
      offerPriceLabel: 'ఆఫర్ / అమ్మకపు ధర (₹)',
      discountActive: '% తగ్గింపు',
      removeDiscount: 'డిస్కౌంట్ తొలగించండి',
      previewTitle: 'కస్టమర్ వెబ్‌సైట్‌లో వస్తువు ఇలా కనిపిస్తుంది:',
      saveProduct: 'వస్తువును సేవ్ చేయండి',
      saveAndAddAnother: 'సేవ్ చేసి మరొకటి జోడించండి',
      updateProduct: 'మార్పులు సేవ్ చేయండి',
      currentPrice: 'ప్రస్తుత ధర',
      editPrice: 'ధర మార్చండి',
      saveChanges: 'మార్పులు సేవ్ చేయండి',
      lastUpdated: 'చివరిగా అప్‌డేట్ చేసిన తేదీ',
      pricesUpdatedSuccess: 'ధరలు విజయవంతంగా నవీకరించబడ్డాయి!',
      noPriceSet: 'ధర ఇంకా పెట్టలేదు (₹XXXX / కిలో)',
      cancel: 'రద్దు చేయండి',
      edit: 'మార్చండి',
      delete: 'తొలగించండి',
      markOutOfStock: 'స్టాక్ లేదు అని పెట్టండి',
      markAvailable: 'అందుబాటులో పెట్టండి',
      deleteConfirm: 'ఈ వస్తువును తొలగించాలనుకుంటున్నారా?',
      yesDelete: 'అవును, తొలగించు',
      addedSuccess: 'వస్తువు విజయవంతంగా జోడించబడింది!',
      updatedSuccess: 'వస్తువు వివరాలు అప్‌డేట్ చేయబడ్డాయి!',
      deletedSuccess: 'వస్తువు తొలగించబడింది.',
      archivedSuccess: 'వస్తువు ఆర్కైవ్ చేయబడింది (పాత ఆర్డర్లలో సురక్షితంగా ఉంటుంది).',
      errNameRequired: 'దయచేసి వస్తువు పేరు నమోదు చేయండి.',
      errImageRequired: 'దయచేసి వస్తువు ఫోటో అప్‌లోడ్ చేయండి.',
      errDiscountInvalid: 'ఆఫర్ ధర అసలు ధర కంటే ఎక్కువగా ఉండకూడదు.',
      pricePending: '₹XXXX / కిలో (ధర ఇంకా పెట్టలేదు)',
    },
    orders: {
      title: 'షాప్ పికప్ ఆర్డర్లు',
      searchPlaceholder: 'ఆర్డర్ ID, పేరు, ఫోన్ నంబర్ వెతకండి...',
      allStatuses: 'అన్ని స్టేటస్‌లు',
      noOrders: 'ప్రస్తుతం ఆర్డర్లు లేవు.',
      retentionNoticeTitle: 'పూర్తయిన ఆర్డర్లు 48 గంటల తర్వాత ఆటోమేటిక్‌గా తొలగించబడతాయి.',
      retentionNoticeBody:
        'ఆర్డర్‌ను "తీసుకున్నారు / పూర్తయింది" అని మార్చినప్పటి నుండి 48 గంటలు లెక్కించబడతాయి. యాక్టివ్ ఆర్డర్లు ఎప్పుడూ తొలగించబడవు.',
      pickupLabel: 'పికప్ సమయం',
      completedLabel: 'పూర్తయిన సమయం',
      scheduledDeletionLabel: 'తొలగించబడే సమయం',
      remainingSuffix: 'మిగిలి ఉంది',
      dueCleanup: 'తదుపరి క్లీనప్‌లో తొలగించబడుతుంది',
      invoiceBtn: 'బిల్లు చూడండి',
      confirmBtn: 'ఆర్డర్ నిర్ధారించండి',
      preparingBtn: 'తయారీ ప్రారంభించండి',
      readyBtn: 'పికప్‌కు సిద్ధం',
      collectedBtn: 'తీసుకున్నారు',
      cancelBtn: 'ఆర్డర్ రద్దు చేయండి',
      pickupOnlyNote: 'షాప్ వద్ద మాత్రమే పికప్ (అక్షయ హోటల్ పక్కన, రేపల్లె)',
    },
    schedule: {
      title: 'పికప్ సమయాలు & సెలవులు',
      openTime: 'షాప్ తెరిచే సమయం',
      closeTime: 'షాప్ మూసే సమయం',
      prepTime: 'తయారీ సమయం (నిమిషాల్లో)',
      slotInterval: 'స్లాట్ వ్యవధి (నిమిషాల్లో)',
      maxOrdersPerSlot: 'ఒక స్లాట్‌కు గరిష్ట ఆర్డర్లు',
      blockedDate: 'సెలవు రోజు / షాప్ బంద్ తేదీ',
      addDate: 'తేదీని జోడించండి',
      save: 'సమయాలు సేవ్ చేయండి',
      saved: 'పికప్ సమయాలు సేవ్ చేయబడ్డాయి.',
    },
    settings: {
      title: 'పేమెంట్ & పన్ను సెట్టింగ్స్',
      upiId: 'షాప్ UPI ID',
      upiQrUrl: 'UPI QR ఫోటో లింక్',
      instructions: 'కస్టమర్లకు పేమెంట్ సూచనలు',
      discountPercent: 'అదనపు కార్ట్ డిస్కౌంట్ (%)',
      gstPercent: 'GST (%)',
      save: 'సెట్టింగ్స్ సేవ్ చేయండి',
      saved: 'సెట్టింగ్స్ సేవ్ చేయబడ్డాయి.',
      changePasswordTitle: 'అడ్మిన్ పాస్‌వర్డ్ మార్చండి',
      currentPassword: 'ప్రస్తుత పాస్‌వర్డ్',
      newPassword: 'కొత్త పాస్‌వర్డ్',
      confirmPassword: 'కొత్త పాస్‌వర్డ్ నిర్ధారించండి',
      minLengthHint: 'కనీసం 12 అక్షరాలు ఉండాలి.',
      showPasswords: 'పాస్‌వర్డ్ చూపించు',
      hidePasswords: 'పాస్‌వర్డ్ దాచు',
      changePasswordBtn: 'పాస్‌వర్డ్ మార్చండి',
      passwordChangedSuccess: 'పాస్‌వర్డ్ విజయవంతంగా మార్చబడింది. దయచేసి కొత్త పాస్‌వర్డ్‌తో మళ్లీ లాగిన్ అవ్వండి.',
    },
    orderStatuses: {
      awaiting_whatsapp_submission: 'WhatsApp పంపడానికి సిద్ధం',
      new_order: 'కొత్త ఆర్డర్',
      awaiting_owner_confirmation: 'నిర్ధారణ కోసం వేచి ఉంది',
      confirmed: 'నిర్ధారించబడింది',
      awaiting_payment: 'పేమెంట్ కోసం వేచి ఉంది',
      paid: 'చెల్లించబడింది',
      preparing: 'తయారవుతోంది',
      ready_for_pickup: 'పికప్‌కు సిద్ధం',
      collected_completed: 'తీసుకున్నారు / పూర్తయింది',
      cancelled: 'రద్దు చేయబడింది',
      refund_pending: 'రీఫండ్ పెండింగ్',
      refunded: 'రీఫండ్ అయింది',
    },
    paymentStatuses: {
      not_payable_test_order: 'టెస్ట్ ఆర్డర్ (ధర ఇంకా పెట్టలేదు)',
      unpaid: 'చెల్లించలేదు',
      verification_pending: 'తనిఖీ పెండింగ్',
      paid: 'చెల్లించబడింది',
      refund_pending: 'రీఫండ్ పెండింగ్',
      refunded: 'రీఫండ్ అయింది',
    },
  },
};
