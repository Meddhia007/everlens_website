import { Language } from '@/lib/translations';

export interface AppSectionTranslations {
  guest: {
    guestAccess: string;
    weddingGallery: string;
    photographs: string;
    cinematicFilm: string;
    cinematicFilms: string;
    downloadAlbumZip: string;
    archiveTitle: string;
    archiveNotice: string;
    allCelebrations: string;
    photosAndVideos: string;
    photos: string;
    videos: string;
    all: string;
    format: string;
    pinSubtitle: string;
    guestPin: string;
    enterGallery: string;
    unlocking: string;
    locked: string;
    rateLimitNote: string;
    footerTagline: string;
    pinRequiredError: string;
  };
  portal: {
    navHome: string;
    navPhotos: string;
    navVideos: string;
    navAlbum: string;
    navContract: string;
    navContractMobile: string;
    navDownloads: string;
    changePassword: string;
    passwordShort: string;
    returnToWebsite: string;
    websiteShort: string;
    signOut: string;
    // Login
    privateSanctuary: string;
    clientGallery: string;
    loginSubtitle: string;
    clientEmail: string;
    emailPlaceholder: string;
    galleryPassword: string;
    passwordPlaceholder: string;
    signIn: string;
    signingIn: string;
    backToWebsite: string;
    // Grid & Lightbox
    noVideosYet: string;
    noPhotosYet: string;
    guestVideosReady: string;
    guestPhotosReady: string;
    clientMemoriesReady: string;
    downloadPhoto: string;
    downloadVideo: string;
    download: string;
    downloading: string;
    downloaded: string;
    flagIssue: string;
    weddingVideo: string;
    photograph: string;
    video: string;
    of: string;
    selectedCount: string;
    selectForAlbum: string;
    selectedBadge: string;
    noteLabel: string;
    notePlaceholder: string;
    // Change Password Modal
    portalSecurity: string;
    changeYourPassword: string;
    passwordUpdated: string;
    passwordUpdatedDesc: string;
    done: string;
    currentPassword: string;
    currentPasswordPlaceholder: string;
    newPassword: string;
    newPasswordPlaceholder: string;
    confirmNewPassword: string;
    confirmNewPasswordPlaceholder: string;
    cancel: string;
    updatePassword: string;
    updating: string;
  };
  admin: {
    studioAdmin: string;
    studioPortal: string;
    sectionMain: string;
    sectionContent: string;
    sectionResources: string;
    sectionSettings: string;
    dashboard: string;
    clients: string;
    inquiries: string;
    printOrders: string;
    clientFeedback: string;
    portfolioPosts: string;
    weddingPacks: string;
    equipment: string;
    categories: string;
    adminAccounts: string;
    newClient: string;
    returnToWebsite: string;
    languageLabel: string;
    // Login
    loginSubtitle: string;
    studioEmail: string;
    emailPlaceholder: string;
    password: string;
    passwordPlaceholder: string;
    signIn: string;
    signingIn: string;
    backToWebsite: string;
  };
}

export const appTranslations: Record<Language, AppSectionTranslations> = {
  fr: {
    guest: {
      guestAccess: 'Accès Invité',
      weddingGallery: 'Galerie de Mariage',
      photographs: 'Photos',
      cinematicFilm: 'Film Cinématique',
      cinematicFilms: 'Films Cinématiques',
      downloadAlbumZip: "Télécharger l'Album (ZIP)",
      archiveTitle: 'Préparation de votre archive',
      archiveNotice:
        "L'archive complète est en cours de préparation. Vous pouvez visionner et télécharger chaque photo en qualité originale directement depuis la galerie.",
      allCelebrations: 'Toutes les Célébrations',
      photosAndVideos: 'Photos & Vidéos',
      photos: 'Photos',
      videos: 'Vidéos',
      all: 'Tout',
      format: 'Format :',
      pinSubtitle: 'Entrez le code PIN invité pour accéder à la galerie du mariage.',
      guestPin: 'Code PIN Invité',
      enterGallery: 'Accéder à la Galerie',
      unlocking: 'Ouverture en cours...',
      locked: 'Bloqué',
      rateLimitNote: 'Limite : 5 tentatives toutes les 15 minutes.',
      footerTagline: 'DNA Weddings — Service de Galerie Privée',
      pinRequiredError: 'Veuillez saisir le code PIN fourni par les mariés.',
    },
    portal: {
      navHome: 'Accueil',
      navPhotos: 'Photos',
      navVideos: 'Vidéos',
      navAlbum: 'Album',
      navContract: 'Pack & Contrat',
      navContractMobile: 'Contrat',
      navDownloads: 'Téléchargements',
      changePassword: 'Changer le mot de passe',
      passwordShort: 'Mot de passe',
      returnToWebsite: 'Retour au site',
      websiteShort: 'Site',
      signOut: 'Déconnexion',
      privateSanctuary: 'Espace Privé',
      clientGallery: 'Espace Client',
      loginSubtitle:
        'Connectez-vous avec votre email et le mot de passe fournis dans votre invitation.',
      clientEmail: 'Email Client',
      emailPlaceholder: 'Entrez votre email',
      galleryPassword: 'Mot de passe de la galerie',
      passwordPlaceholder: 'Entrez votre mot de passe',
      signIn: 'Accéder à ma galerie',
      signingIn: 'Connexion...',
      backToWebsite: 'Retour au site',
      noVideosYet: 'Aucune vidéo dans cette collection pour le moment.',
      noPhotosYet: 'Aucune photo dans cette collection pour le moment.',
      guestVideosReady: 'Les vidéos apparaîtront ici dès leur mise en ligne.',
      guestPhotosReady: 'Les photos apparaîtront ici dès leur mise en ligne.',
      clientMemoriesReady: 'Vos souvenirs de mariage apparaîtront ici dès qu’ils seront prêts.',
      downloadPhoto: 'Télécharger la photo (HD)',
      downloadVideo: 'Télécharger la vidéo (MP4)',
      download: 'Télécharger',
      downloading: 'Téléchargement...',
      downloaded: 'Téléchargé',
      flagIssue: 'Signaler / Commenter cette photo',
      weddingVideo: 'Film de Mariage',
      photograph: 'Photo',
      video: 'Vidéo',
      of: 'sur',
      selectedCount: 'sélectionnées',
      selectForAlbum: "Sélectionner pour l'album",
      selectedBadge: '✓ Sélectionnée',
      noteLabel: 'Note :',
      notePlaceholder: 'ex. Noir & Blanc, recadrer...',
      portalSecurity: 'Sécurité du compte',
      changeYourPassword: 'Changer votre mot de passe',
      passwordUpdated: 'Mot de passe mis à jour !',
      passwordUpdatedDesc:
        'Vous pouvez désormais utiliser votre nouveau mot de passe lors de votre prochaine connexion.',
      done: 'Terminé',
      currentPassword: 'Mot de passe actuel',
      currentPasswordPlaceholder: 'Entrez votre mot de passe actuel',
      newPassword: 'Nouveau mot de passe',
      newPasswordPlaceholder: 'Minimum 6 caractères',
      confirmNewPassword: 'Confirmer le nouveau mot de passe',
      confirmNewPasswordPlaceholder: 'Confirmez votre nouveau mot de passe',
      cancel: 'Annuler',
      updatePassword: 'Mettre à jour',
      updating: 'Mise à jour...',
    },
    admin: {
      studioAdmin: 'Admin Studio',
      studioPortal: 'Portail Studio',
      sectionMain: 'PRINCIPAL',
      sectionContent: 'CONTENU',
      sectionResources: 'RESSOURCES',
      sectionSettings: 'PARAMÈTRES',
      dashboard: 'Tableau de bord',
      clients: 'Clients',
      inquiries: 'Demandes',
      printOrders: 'Commandes Album',
      clientFeedback: 'Retours Clients',
      portfolioPosts: 'Portfolio',
      weddingPacks: 'Packs Mariage',
      equipment: 'Équipement',
      categories: 'Catégories',
      adminAccounts: 'Comptes Admin',
      newClient: 'Nouveau Client',
      returnToWebsite: 'Retour au site',
      languageLabel: 'Langue',
      loginSubtitle:
        'Connectez-vous pour gérer vos clients, galeries photos/vidéos et commandes.',
      studioEmail: 'Email Studio',
      emailPlaceholder: 'Entrez votre email',
      password: 'Mot de passe',
      passwordPlaceholder: 'Entrez votre mot de passe',
      signIn: 'Se connecter',
      signingIn: 'Connexion...',
      backToWebsite: 'Retour au site',
    },
  },
  en: {
    guest: {
      guestAccess: 'Guest Access',
      weddingGallery: 'Wedding Gallery',
      photographs: 'Photographs',
      cinematicFilm: 'Cinematic Film',
      cinematicFilms: 'Cinematic Films',
      downloadAlbumZip: 'Download Album (ZIP)',
      archiveTitle: 'Master Archive Generation',
      archiveNotice:
        'Full-collection archive packaging is being prepared. You can view, stream films, and download individual full-resolution master photographs directly from the gallery.',
      allCelebrations: 'All Celebrations',
      photosAndVideos: 'Photos & Videos',
      photos: 'Photos',
      videos: 'Videos',
      all: 'All',
      format: 'Format:',
      pinSubtitle: 'Enter the guest PIN to access the celebration collection.',
      guestPin: 'Guest PIN',
      enterGallery: 'Enter Wedding Gallery',
      unlocking: 'Unlocking Sanctuary...',
      locked: 'Locked',
      rateLimitNote: 'Rate limit: 5 attempts per 15 minutes.',
      footerTagline: 'DNA Weddings — Private Gallery Service',
      pinRequiredError: 'Please enter the guest PIN provided by the couple.',
    },
    portal: {
      navHome: 'Home',
      navPhotos: 'Photos',
      navVideos: 'Videos',
      navAlbum: 'Album',
      navContract: 'Pack & Contract',
      navContractMobile: 'Contract',
      navDownloads: 'Downloads',
      changePassword: 'Change Password',
      passwordShort: 'Password',
      returnToWebsite: 'Return to Website',
      websiteShort: 'Website',
      signOut: 'Sign Out',
      privateSanctuary: 'Private Sanctuary',
      clientGallery: 'Client Gallery',
      loginSubtitle:
        'Enter your registered email and gallery password provided in your delivery invitation.',
      clientEmail: 'Client Email',
      emailPlaceholder: 'Enter your email',
      galleryPassword: 'Gallery Password',
      passwordPlaceholder: 'Enter your gallery password',
      signIn: 'Enter Client Portal',
      signingIn: 'Signing In...',
      backToWebsite: 'Return to Website',
      noVideosYet: 'No videos in this collection yet.',
      noPhotosYet: 'No photographs in this collection yet.',
      guestVideosReady: 'Videos for this collection will appear here once ready.',
      guestPhotosReady: 'Photographs for this collection will appear here once ready.',
      clientMemoriesReady: 'Your wedding memories will appear here once ready.',
      downloadPhoto: 'Download Photo (Full Quality)',
      downloadVideo: 'Download Video (MP4)',
      download: 'Download',
      downloading: 'Downloading...',
      downloaded: 'Downloaded',
      flagIssue: 'Flag an issue / comment on this photo',
      weddingVideo: 'Wedding Video',
      photograph: 'Photograph',
      video: 'Video',
      of: 'of',
      selectedCount: 'selected',
      selectForAlbum: 'Select for Album',
      selectedBadge: '✓ Selected',
      noteLabel: 'Note:',
      notePlaceholder: 'e.g. Make B&W, Crop tighter...',
      portalSecurity: 'Portal Security',
      changeYourPassword: 'Change Your Password',
      passwordUpdated: 'Password updated!',
      passwordUpdatedDesc:
        'You can now use your new password the next time you sign in to your wedding gallery.',
      done: 'Done',
      currentPassword: 'Current Password',
      currentPasswordPlaceholder: 'Enter your current password',
      newPassword: 'New Password',
      newPasswordPlaceholder: 'Minimum 6 characters',
      confirmNewPassword: 'Confirm New Password',
      confirmNewPasswordPlaceholder: 'Re-enter your new password',
      cancel: 'Cancel',
      updatePassword: 'Update Password',
      updating: 'Updating...',
    },
    admin: {
      studioAdmin: 'Studio Admin',
      studioPortal: 'Studio Portal',
      sectionMain: 'MAIN',
      sectionContent: 'CONTENT',
      sectionResources: 'RESOURCES',
      sectionSettings: 'SETTINGS',
      dashboard: 'Dashboard',
      clients: 'Clients',
      inquiries: 'Inquiries',
      printOrders: 'Print Orders',
      clientFeedback: 'Client Feedback',
      portfolioPosts: 'Portfolio Posts',
      weddingPacks: 'Wedding Packs',
      equipment: 'Equipment',
      categories: 'Categories',
      adminAccounts: 'Admin Accounts',
      newClient: 'New Client',
      returnToWebsite: 'Return to Website',
      languageLabel: 'Language',
      loginSubtitle:
        'Sign in to manage client collections, media archives, and print orders.',
      studioEmail: 'Studio Email',
      emailPlaceholder: 'Enter your email',
      password: 'Password',
      passwordPlaceholder: 'Enter your password',
      signIn: 'Sign In',
      signingIn: 'Signing In...',
      backToWebsite: 'Return to Website',
    },
  },
  ar: {
    guest: {
      guestAccess: 'دخول الضيوف',
      weddingGallery: 'معرض الزفاف',
      photographs: 'صورة',
      cinematicFilm: 'فيلم سينمائي',
      cinematicFilms: 'أفلام سينمائية',
      downloadAlbumZip: 'تحميل الألبوم (ZIP)',
      archiveTitle: 'تجهيز الأرشيف الكامل',
      archiveNotice:
        'جاري تجهيز الأرشيف الكامل. يمكنك مشاهدة وتحميل كل صورة بجودتها الأصلية مباشرة من المعرض.',
      allCelebrations: 'جميع الحفلات',
      photosAndVideos: 'الصور والفيديوهات',
      photos: 'الصور',
      videos: 'الفيديوهات',
      all: 'الكل',
      format: 'النوع:',
      pinSubtitle: 'أدخل رمز الضيوف (PIN) للوصول إلى معرض الزفاف.',
      guestPin: 'رمز الضيوف (PIN)',
      enterGallery: 'الدخول إلى المعرض',
      unlocking: 'جاري الفتح...',
      locked: 'مقفل مؤقتاً',
      rateLimitNote: 'الحد الأقصى: 5 محاولات كل 15 دقيقة.',
      footerTagline: 'DNA Weddings — خدمة المعارض الخاصة',
      pinRequiredError: 'يرجى إدخال رمز الضيوف المقدم من العروسين.',
    },
    portal: {
      navHome: 'الرئيسية',
      navPhotos: 'الصور',
      navVideos: 'الفيديوهات',
      navAlbum: 'الألبوم',
      navContract: 'الباقة والعقد',
      navContractMobile: 'العقد',
      navDownloads: 'التحميلات',
      changePassword: 'تغيير كلمة المرور',
      passwordShort: 'كلمة المرور',
      returnToWebsite: 'العودة إلى الموقع',
      websiteShort: 'الموقع',
      signOut: 'تسجيل الخروج',
      privateSanctuary: 'مساحة خاصة',
      clientGallery: 'بوابة العملاء',
      loginSubtitle:
        'أدخل بريدك الإلكتروني وكلمة المرور المرسلة في دعوة المعرض.',
      clientEmail: 'البريد الإلكتروني',
      emailPlaceholder: 'أدخل بريدك الإلكتروني',
      galleryPassword: 'كلمة مرور المعرض',
      passwordPlaceholder: 'أدخل كلمة المرور',
      signIn: 'دخول إلى المعرض',
      signingIn: 'جاري الدخول...',
      backToWebsite: 'العودة إلى الموقع',
      noVideosYet: 'لا توجد فيديوهات في هذه المجموعة بعد.',
      noPhotosYet: 'لا توجد صور في هذه المجموعة بعد.',
      guestVideosReady: 'ستظهر الفيديوهات هنا فور جاهزيتها.',
      guestPhotosReady: 'ستظهر الصور هنا فور جاهزيتها.',
      clientMemoriesReady: 'ستظهر ذكريات زفافكم هنا فور جاهزيتها.',
      downloadPhoto: 'تحميل الصورة (جودة كاملة)',
      downloadVideo: 'تحميل الفيديو (MP4)',
      download: 'تحميل',
      downloading: 'جاري التحميل...',
      downloaded: 'تم التحميل',
      flagIssue: 'إضافة ملاحظة على هذه الصورة',
      weddingVideo: 'فيديو الزفاف',
      photograph: 'صورة',
      video: 'فيديو',
      of: 'من',
      selectedCount: 'مختارة',
      selectForAlbum: 'اختيار للألبوم',
      selectedBadge: '✓ مختارة',
      noteLabel: 'ملاحظة:',
      notePlaceholder: 'مثال: أبيض وأسود، قص أقرب...',
      portalSecurity: 'أمان الحساب',
      changeYourPassword: 'تغيير كلمة المرور',
      passwordUpdated: 'تم تحديث كلمة المرور!',
      passwordUpdatedDesc:
        'يمكنك الآن استخدام كلمة المرور الجديدة في المرة القادمة التي تسجل فيها الدخول.',
      done: 'تم',
      currentPassword: 'كلمة المرور الحالية',
      currentPasswordPlaceholder: 'أدخل كلمة المرور الحالية',
      newPassword: 'كلمة المرور الجديدة',
      newPasswordPlaceholder: '6 أحرف على الأقل',
      confirmNewPassword: 'تأكيد كلمة المرور الجديدة',
      confirmNewPasswordPlaceholder: 'أعد إدخال كلمة المرور الجديدة',
      cancel: 'إلغاء',
      updatePassword: 'تحديث كلمة المرور',
      updating: 'جاري التحديث...',
    },
    admin: {
      studioAdmin: 'إدارة الاستوديو',
      studioPortal: 'بوابة الاستوديو',
      sectionMain: 'الرئيسية',
      sectionContent: 'المحتوى',
      sectionResources: 'الموارد',
      sectionSettings: 'الإعدادات',
      dashboard: 'لوحة التحكم',
      clients: 'العملاء',
      inquiries: 'الاستفسارات',
      printOrders: 'طلبات الطباعة',
      clientFeedback: 'ملاحظات العملاء',
      portfolioPosts: 'معرض الأعمال',
      weddingPacks: 'باقات الزفاف',
      equipment: 'المعدات',
      categories: 'الفئات',
      adminAccounts: 'حسابات المشرفين',
      newClient: 'عميل جديد',
      returnToWebsite: 'العودة إلى الموقع',
      languageLabel: 'اللغة',
      loginSubtitle: 'سجّل الدخول لإدارة العملاء والمعارض وطلبات الطباعة.',
      studioEmail: 'البريد الإلكتروني',
      emailPlaceholder: 'أدخل بريدك الإلكتروني',
      password: 'كلمة المرور',
      passwordPlaceholder: 'أدخل كلمة المرور',
      signIn: 'تسجيل الدخول',
      signingIn: 'جاري الدخول...',
      backToWebsite: 'العودة إلى الموقع',
    },
  },
};
