import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, FileCheck, Bell, User, CreditCard, Check, 
  AlertTriangle, FileText, Download, Globe, Smartphone, 
  HelpCircle, Eye, Sparkles, ChevronRight, Info, Shield, 
  QrCode, Clock, Coins, Mail, MapPin, CheckCircle, RefreshCw, LogOut, Home, Key,
  Search, Filter, Calendar, MessageSquare, ArrowLeft, X,
  Lock, Unlock, Camera, RotateCcw
} from 'lucide-react';
import { Product, Subscription, OfflineAction, PushNotification, UserProfile, PaymentFrequency } from './types';
import { PRODUCTS, DEFAULT_USER, CONTRACT_LEGAL_TEMPLATE } from './data';
import { generateContractPDF, generateInvoicePDF } from './utils/pdfGenerator';
import Onboarding from './components/Onboarding';
import InstallPrompt from './components/InstallPrompt';
import OfflineIndicator from './components/OfflineIndicator';
import ContractSigner from './components/ContractSigner';
import ProductCard from './components/ProductCard';
import PushNotificationCenter from './components/PushNotificationCenter';
import SiteVitrine from './components/SiteVitrine';
import Dashboard from './components/Dashboard';
import ProfileAvatarEditor from './components/ProfileAvatarEditor';
import QuickGuide from './components/QuickGuide';
import ContractsCalendar from './components/ContractsCalendar';
import DirectChat from './components/DirectChat';
import ProductDetailsPage from './components/ProductDetailsPage';
import AdminPanel from './components/AdminPanel';
import IncomeProofCapture from './components/IncomeProofCapture';

export default function App() {
  // Admin Route detection
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    return window.location.pathname === '/admin' || window.location.hash === '#/admin' || window.location.hash === '#admin';
  });

  useEffect(() => {
    const handleLocationChange = () => {
      const isPathAdmin = window.location.pathname === '/admin' || window.location.hash === '#/admin' || window.location.hash === '#admin';
      setIsAdminRoute(isPathAdmin);
    };
    
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  const navigateToAdmin = () => {
    window.history.pushState(null, '', '/admin');
    setIsAdminRoute(true);
  };

  const navigateToClient = () => {
    window.history.pushState(null, '', '/');
    setIsAdminRoute(false);
  };

  // State-driven Products list
  const [productsList, setProductsList] = useState<Product[]>(() => {
    const saved = localStorage.getItem('monarra_products');
    return saved ? JSON.parse(saved) : PRODUCTS;
  });

  // State-driven Categories list
  const [categoriesList, setCategoriesList] = useState<string[]>(() => {
    const saved = localStorage.getItem('monarra_categories');
    return saved ? JSON.parse(saved) : ['Tous', 'Mobilité', 'Énergie', 'Électroménager', 'High-Tech', 'Agriculture', 'Maison'];
  });

  useEffect(() => {
    localStorage.setItem('monarra_products', JSON.stringify(productsList));
  }, [productsList]);

  useEffect(() => {
    localStorage.setItem('monarra_categories', JSON.stringify(categoriesList));
  }, [categoriesList]);

  // Onboarding
  const [isOnboarded, setIsOnboarded] = useState<boolean>(() => {
    return localStorage.getItem('monarra_onboarded') === 'true';
  });

  // Authentication Status
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('monarra_logged_in') === 'true';
  });

  // Interactive Quick Guide state
  const [showTour, setShowTour] = useState<boolean>(false);

  // Income proof capture modal status
  const [showIncomeProof, setShowIncomeProof] = useState<boolean>(false);

  // Contracts view mode switcher (List vs Calendar)
  const [contractsViewMode, setContractsViewMode] = useState<'list' | 'calendar'>('list');

  // Navigation (Client Workspace)
  const [activeTab, setActiveTab] = useState<'accueil' | 'catalogue' | 'contrats' | 'profil' | 'notifications' | 'chat'>('accueil');
  const [direction, setDirection] = useState<number>(0);
  const [chatUnreadCount, setChatUnreadCount] = useState<number>(0);

  const TABS = ['accueil', 'catalogue', 'contrats', 'profil', 'notifications', 'chat'] as const;

  const handleTabChange = (newTab: 'accueil' | 'catalogue' | 'contrats' | 'profil' | 'notifications' | 'chat') => {
    const currentIndex = TABS.indexOf(activeTab);
    const newIndex = TABS.indexOf(newTab);
    setDirection(newIndex > currentIndex ? 1 : -1);
    setActiveTab(newTab);
  };

  const tabVariants = {
    initial: (dir: number) => ({
      opacity: 0,
      x: dir * 40,
      scale: 0.98,
    }),
    animate: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 350,
        damping: 30,
      },
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: -dir * 40,
      scale: 0.98,
      transition: {
        duration: 0.15,
      },
    }),
  };

  // Auth States for forms
  const [showAuthModal, setShowAuthModal] = useState<'login' | 'register' | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authFirstname, setAuthFirstname] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authCountry, setAuthCountry] = useState('Togo');
  const [authCity, setAuthCity] = useState('Lomé');
  const [authAddress, setAuthAddress] = useState('');
  const [authError, setAuthError] = useState('');

  // Catalogue batching/pagination states
  const [visibleProductsCount, setVisibleProductsCount] = useState<number>(10);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  // Notification popup drawer
  const [showNotificationCenter, setShowNotificationCenter] = useState<boolean>(false);

  // Core States
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('monarra_profile');
    return saved ? JSON.parse(saved) : DEFAULT_USER;
  });

  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() => {
    const saved = localStorage.getItem('monarra_subscriptions');
    const getFutureDateString = (daysAhead: number) => {
      const d = new Date();
      d.setDate(d.getDate() + daysAhead);
      return d.toISOString().split('T')[0];
    };

    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((s: Subscription) => {
        if (s.id === 'sub-demo-1' && s.status === 'active' && s.installmentsPaidCount < s.totalInstallmentsCount) {
          return { ...s, nextDueDate: getFutureDateString(3) };
        }
        return s;
      });
    }
    
    // Default seed data: one active contract for demo
    const seed: Subscription[] = [
      {
        id: 'sub-demo-1',
        productId: 'prod-solar',
        productName: 'Kit Solaire Domestique Autonome',
        productImage: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=600&q=80',
        price: 450000,
        frequency: 'monthly',
        installmentAmount: 37500, // (450,000 / 12)
        totalInstallmentsCount: 12,
        installmentsPaidCount: 4,
        contractSigned: true,
        signatureData: 'text:Koffi Jean WAKAD',
        dateCreated: '2026-03-10',
        nextDueDate: getFutureDateString(3),
        status: 'active',
        paymentsHistory: [
          { id: 'pay-1', amount: 37500, date: '2026-03-10', method: 'Tmoney', status: 'success' },
          { id: 'pay-2', amount: 37500, date: '2026-04-10', method: 'Tmoney', status: 'success' },
          { id: 'pay-3', amount: 37500, date: '2026-05-10', method: 'Tmoney', status: 'success' },
          { id: 'pay-4', amount: 37500, date: '2026-06-10', method: 'Tmoney', status: 'success' }
        ]
      }
    ];
    return seed;
  });

  const [offlineQueue, setOfflineQueue] = useState<OfflineAction[]>(() => {
    const saved = localStorage.getItem('monarra_offline_queue');
    return saved ? JSON.parse(saved) : [];
  });

  const [notifications, setNotifications] = useState<PushNotification[]>(() => {
    const saved = localStorage.getItem('monarra_notifications');
    if (saved) return JSON.parse(saved);
    
    return [
      {
        id: 'notif-welcome',
        title: 'Bienvenue sur MonArra !',
        body: 'Découvrez notre catalogue de produits par tranches avec assurance incluse.',
        timestamp: new Date().toISOString(),
        type: 'info',
        read: false
      }
    ];
  });

  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(() => {
    return 'Notification' in window ? Notification.permission : 'default';
  });

  // UI Flow States
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [forceShowInstall, setForceShowInstall] = useState(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);

  useEffect(() => {
    const checkStandalone = () => {
      const isMyStandalone = 
        window.matchMedia('(display-mode: standalone)').matches || 
        (window.navigator as any).standalone === true;
      setIsStandalone(isMyStandalone);
    };
    checkStandalone();
    
    const handleAppInstalled = () => {
      console.log('[PWA] Application was successfully installed');
      setIsStandalone(true);
    };
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // Catalogue Filtering & Searching states
  const [catalogueSearch, setCatalogueSearch] = useState('');
  const [catalogueCategory, setCatalogueCategory] = useState('Tous');

  // Subscription Configuration states
  const [subFrequency, setSubFrequency] = useState<PaymentFrequency>('monthly');
  const [isDiasporaMode, setIsDiasporaMode] = useState(false);
  const [diasporaName, setDiasporaName] = useState('');
  const [diasporaPhone, setDiasporaPhone] = useState('');
  const [diasporaCity, setDiasporaCity] = useState('Lomé');
  const [contractSignature, setContractSignature] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'Visa' | 'Tmoney' | 'Flooz' | 'Carte Bancaire'>('Tmoney');
  const [purchaseStep, setPurchaseStep] = useState<number>(1); // 1: Config, 2: Contrat, 3: Paiement

  // Payment modal state (paying an existing installment)
  const [payingSubscription, setPayingSubscription] = useState<Subscription | null>(null);
  const [payingAmount, setPayingAmount] = useState<number>(0);
  const [payingMethod, setPayingMethod] = useState<'Visa' | 'Tmoney' | 'Flooz' | 'Carte Bancaire'>('Tmoney');
  const [paymentSuccessModal, setPaymentSuccessModal] = useState<boolean>(false);
  const [invoiceToShow, setInvoiceToShow] = useState<Subscription | null>(null);
  const [contractDetailsToShow, setContractDetailsToShow] = useState<Subscription | null>(null);

  // In-app toast notification for auto-suggesting pay-installment 3 days before nextDueDate
  const [activeToast, setActiveToast] = useState<{
    id: string;
    subscription: Subscription;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (isLoggedIn) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const incomingSub = subscriptions.find((sub) => {
        if (sub.status !== 'active') return false;
        if (sub.installmentsPaidCount >= sub.totalInstallmentsCount) return false;

        const dueDate = new Date(sub.nextDueDate);
        dueDate.setHours(0, 0, 0, 0);

        const diffTime = dueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        return diffDays === 3;
      });

      if (incomingSub) {
        const dismissedKey = `monarra_dismissed_toast_${incomingSub.id}_${incomingSub.nextDueDate}`;
        const isDismissed = localStorage.getItem(dismissedKey) === 'true';

        if (!isDismissed) {
          setActiveToast({
            id: `${incomingSub.id}-${incomingSub.nextDueDate}`,
            subscription: incomingSub,
            message: `Votre tranche de ${incomingSub.installmentAmount.toLocaleString()} FCFA pour "${incomingSub.productName}" arrive à échéance dans 3 jours (${new Date(incomingSub.nextDueDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}).`
          });
        }
      } else {
        setActiveToast(null);
      }
    } else {
      setActiveToast(null);
    }
  }, [isLoggedIn, subscriptions]);

  // Persist states to local storage on change
  useEffect(() => {
    localStorage.setItem('monarra_onboarded', isOnboarded.toString());
  }, [isOnboarded]);

  useEffect(() => {
    localStorage.setItem('monarra_logged_in', isLoggedIn.toString());
  }, [isLoggedIn]);

  // Auto-launch interactive onboarding guide on first connection
  useEffect(() => {
    if (isLoggedIn && isOnboarded) {
      const tourShown = localStorage.getItem('monarra_tour_shown') === 'true';
      if (!tourShown) {
        const timer = setTimeout(() => {
          setShowTour(true);
        }, 1200);
        return () => clearTimeout(timer);
      }
    }
  }, [isLoggedIn, isOnboarded]);

  useEffect(() => {
    localStorage.setItem('monarra_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('monarra_subscriptions', JSON.stringify(subscriptions));
  }, [subscriptions]);

  useEffect(() => {
    localStorage.setItem('monarra_offline_queue', JSON.stringify(offlineQueue));
  }, [offlineQueue]);

  useEffect(() => {
    localStorage.setItem('monarra_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Infinite scroll/Lot auto-load for catalogue tab
  useEffect(() => {
    if (!isLoggedIn || activeTab !== 'catalogue') return;

    const handleScroll = () => {
      if (isLoadingMore) return;

      // Check if we are close to the bottom of the page
      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
      const clientHeight = document.documentElement.clientHeight;

      if (scrollHeight - scrollTop - clientHeight < 150) {
        // If we still have products to load
        const totalFiltered = productsList.filter((prod) => {
          const matchesSearch = prod.name.toLowerCase().includes(catalogueSearch.toLowerCase()) || 
                                prod.category.toLowerCase().includes(catalogueSearch.toLowerCase()) ||
                                prod.description.toLowerCase().includes(catalogueSearch.toLowerCase());
          const matchesCategory = catalogueCategory === 'Tous' || prod.category === catalogueCategory;
          return matchesSearch && matchesCategory;
        }).length;

        if (visibleProductsCount < totalFiltered) {
          setIsLoadingMore(true);
          const timer = setTimeout(() => {
            setVisibleProductsCount((prev) => Math.min(prev + 10, totalFiltered));
            setIsLoadingMore(false);
          }, 800);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isLoggedIn, activeTab, isLoadingMore, visibleProductsCount, catalogueSearch, catalogueCategory]);

  // Synchronise offline queue
  const handleSynchronize = async (): Promise<void> => {
    if (offlineQueue.length === 0) return;
    setIsSyncing(true);

    // Simulate server synchronisation delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Resolve queue actions
    let updatedSubs = [...subscriptions];
    
    offlineQueue.forEach((action) => {
      if (action.type === 'create-subscription') {
        const payload = action.payload;
        // Find existing pending subscription to set active, or create it
        const existingIdx = updatedSubs.findIndex(s => s.id === payload.id);
        if (existingIdx !== -1) {
          updatedSubs[existingIdx].status = 'active';
        } else {
          updatedSubs.push({
            ...payload,
            status: 'active'
          });
        }
      } else if (action.type === 'pay-installment') {
        const { subscriptionId, paymentId, amount, method, date } = action.payload;
        const subIdx = updatedSubs.findIndex(s => s.id === subscriptionId);
        if (subIdx !== -1) {
          const sub = updatedSubs[subIdx];
          // Check if payment already listed as pending
          const payIdx = sub.paymentsHistory.findIndex(p => p.id === paymentId);
          if (payIdx !== -1) {
            sub.paymentsHistory[payIdx].status = 'success';
          } else {
            sub.paymentsHistory.push({
              id: paymentId,
              amount,
              date,
              method,
              status: 'success'
            });
          }
          sub.installmentsPaidCount = Math.min(sub.totalInstallmentsCount, sub.installmentsPaidCount + 1);
          if (sub.installmentsPaidCount === sub.totalInstallmentsCount) {
            sub.status = 'completed';
          }
          // Shift next due date by 1 unit
          const currentDate = new Date(sub.nextDueDate);
          if (sub.frequency === 'weekly') currentDate.setDate(currentDate.getDate() + 7);
          else if (sub.frequency === 'monthly') currentDate.setMonth(currentDate.getMonth() + 1);
          else if (sub.frequency === 'quarterly') currentDate.setMonth(currentDate.getMonth() + 3);
          else currentDate.setFullYear(currentDate.getFullYear() + 1);
          sub.nextDueDate = currentDate.toISOString().split('T')[0];
        }
      }
    });

    setSubscriptions(updatedSubs);
    setOfflineQueue([]);
    setIsSyncing(false);

    // Fire notifications
    const syncNotif: PushNotification = {
      id: `notif-sync-${Date.now()}`,
      title: 'Synchronisation Réussie !',
      body: `Vos ${offlineQueue.length} transactions hors ligne ont été enregistrées avec la structure YELKOD.`,
      timestamp: new Date().toISOString(),
      type: 'sync',
      read: false
    };
    setNotifications(prev => [syncNotif, ...prev]);

    // Send push notification via SW if available
    triggerSWNotification(syncNotif.title, syncNotif.body);
  };

  // Helper to trigger standard Service Worker push notification
  const triggerSWNotification = (title: string, body: string) => {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'TRIGGER_PUSH',
        payload: { title, body }
      });
    } else if (permissionStatus === 'granted') {
      try {
        new Notification(title, { body, icon: '/logo.jpg' });
      } catch (e) {
        console.log('Fallback notification failed', e);
      }
    }
  };

  const handleRequestPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setPermissionStatus(permission);
      
      const testNotif: PushNotification = {
        id: `notif-perm-${Date.now()}`,
        title: 'Notifications push activées !',
        body: 'Vous recevrez des rappels en temps réel pour vos échéances de paiement.',
        timestamp: new Date().toISOString(),
        type: 'success',
        read: false
      };
      setNotifications(prev => [testNotif, ...prev]);
      triggerSWNotification(testNotif.title, testNotif.body);
    }
  };

  const handleSendMockNotification = (title: string, body: string, type: 'info' | 'payment' | 'sync' | 'success' = 'info') => {
    const newNotif: PushNotification = {
      id: `notif-mock-${Date.now()}`,
      title,
      body,
      timestamp: new Date().toISOString(),
      type,
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
    triggerSWNotification(title, body);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) {
      setAuthError('Veuillez remplir tous les champs requis.');
      return;
    }
    // Simple mock credentials check
    const matchedProfile = authEmail.includes('jean') ? {
      name: 'WAKAD',
      firstname: 'Koffi Jean',
      email: authEmail,
      phone: '+228 90 12 34 56',
      country: 'Togo',
      city: 'Lomé',
      address: 'Kégué, Lomé',
    } : {
      name: 'DE SOUZA',
      firstname: 'Amah',
      email: authEmail,
      phone: '+228 93 45 67 89',
      country: 'Togo',
      city: 'Lomé',
      address: 'Adidogomé, Lomé',
    };
    
    setUserProfile(matchedProfile);
    setIsLoggedIn(true);
    setShowAuthModal(null);
    setAuthError('');
    setAuthEmail('');
    setAuthPassword('');
    
    const newNotif: PushNotification = {
      id: 'notif-login-' + Date.now(),
      title: 'Connexion Réussie !',
      body: `Heureux de vous revoir sur MonArra, ${matchedProfile.firstname} ! Votre tableau de bord personnel est prêt.`,
      timestamp: new Date().toISOString(),
      type: 'success',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword || !authName || !authFirstname || !authPhone) {
      setAuthError('Veuillez renseigner tous les champs obligatoires.');
      return;
    }
    const newProfile: UserProfile = {
      name: authName.toUpperCase(),
      firstname: authFirstname,
      email: authEmail,
      phone: authPhone,
      country: authCountry,
      city: authCity,
      address: authAddress || 'Non spécifiée',
    };
    setUserProfile(newProfile);
    setIsLoggedIn(true);
    setShowAuthModal(null);
    setAuthError('');
    setAuthEmail('');
    setAuthPassword('');
    setAuthName('');
    setAuthFirstname('');
    setAuthPhone('');
    setAuthAddress('');
    
    const newNotif: PushNotification = {
      id: 'notif-reg-' + Date.now(),
      title: 'Bienvenue sur MonArra !',
      body: `Félicitations pour la création de votre compte, ${newProfile.firstname} ! Profitez de votre espace client.`,
      timestamp: new Date().toISOString(),
      type: 'success',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setActiveTab('accueil');
  };

  // Compute billing values for subscription flow
  const calculateBilling = (product: Product, freq: PaymentFrequency) => {
    const basePrice = product.price;
    const discountAmount = basePrice * (product.discount / 100);
    const productCost = basePrice - discountAmount;
    
    // In MonArra, standard duration is 1 year (or similar based on frequency)
    // We determine number of payments:
    let count = 12; // Monthly
    if (freq === 'weekly') count = 52;
    else if (freq === 'quarterly') count = 4;
    else if (freq === 'annually') count = 1;

    // Installment base amount
    const baseInstallment = productCost / count;
    
    // Insurance premium per period (based on rate, e.g. 1.2% per period)
    const insurancePremium = basePrice * (product.insuranceRate / 100);
    
    const installmentAmount = Math.round(baseInstallment + insurancePremium);
    
    return {
      productCost,
      discountAmount,
      insurancePremium,
      installmentAmount,
      totalInstallments: count
    };
  };

  // Handle validating new subscription
  const handleConfirmSubscription = () => {
    if (!selectedProduct || !contractSignature) return;

    const billing = calculateBilling(selectedProduct, subFrequency);
    
    // Generate new Subscription entity
    const newSubId = `sub-${Math.floor(100000 + Math.random() * 900000)}`;
    const nextDue = new Date();
    // Shift due date depending on period
    if (subFrequency === 'weekly') nextDue.setDate(nextDue.getDate() + 7);
    else if (subFrequency === 'monthly') nextDue.setMonth(nextDue.getMonth() + 1);
    else if (subFrequency === 'quarterly') nextDue.setMonth(nextDue.getMonth() + 3);
    else nextDue.setFullYear(nextDue.getFullYear() + 1);

    const firstPayment = {
      id: `pay-${Date.now()}`,
      amount: billing.installmentAmount,
      date: new Date().toISOString().split('T')[0],
      method: paymentMethod,
      status: (navigator.onLine ? 'success' : 'pending') as 'success' | 'pending'
    };

    const newSub: Subscription = {
      id: newSubId,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      productImage: selectedProduct.image,
      price: selectedProduct.price,
      frequency: subFrequency,
      installmentAmount: billing.installmentAmount,
      totalInstallmentsCount: billing.totalInstallments,
      installmentsPaidCount: 1, // first installment paid now
      contractSigned: true,
      signatureData: contractSignature,
      dateCreated: new Date().toISOString().split('T')[0],
      nextDueDate: nextDue.toISOString().split('T')[0],
      status: navigator.onLine ? 'active' : 'pending-sync',
      paymentsHistory: [firstPayment],
      ...(isDiasporaMode ? {
        recipientName: diasporaName,
        recipientPhone: diasporaPhone,
        recipientCity: diasporaCity
      } : {})
    };

    if (navigator.onLine) {
      setSubscriptions(prev => [newSub, ...prev]);
      
      const purchaseNotif: PushNotification = {
        id: `notif-pur-${Date.now()}`,
        title: 'Contrat validé et actif !',
        body: `Félicitations ! Votre souscription pour "${selectedProduct.name}" est validée avec assurance intégrée.`,
        timestamp: new Date().toISOString(),
        type: 'success',
        read: false
      };
      setNotifications(prev => [purchaseNotif, ...prev]);
      triggerSWNotification(purchaseNotif.title, purchaseNotif.body);
    } else {
      // Add both action and the subscription as pending local entity
      const action: OfflineAction = {
        id: `act-${Date.now()}`,
        type: 'create-subscription',
        payload: newSub,
        timestamp: Date.now()
      };
      setOfflineQueue(prev => [...prev, action]);
      setSubscriptions(prev => [newSub, ...prev]);

      const offlineNotif: PushNotification = {
        id: `notif-off-${Date.now()}`,
        title: 'Action enregistrée hors ligne',
        body: `Votre contrat pour "${selectedProduct.name}" a été validé localement. Il sera synchronisé au retour du réseau.`,
        timestamp: new Date().toISOString(),
        type: 'info',
        read: false
      };
      setNotifications(prev => [offlineNotif, ...prev]);
    }

    // Reset flow
    setSelectedProduct(null);
    setContractSignature(null);
    setIsDiasporaMode(false);
    setDiasporaName('');
    setDiasporaPhone('');
    setPurchaseStep(1);
    setActiveTab('contrats');
  };

  // Pay single installment
  const handlePayInstallment = () => {
    if (!payingSubscription) return;

    const paymentId = `pay-${Date.now()}`;
    const paymentDate = new Date().toISOString().split('T')[0];

    if (navigator.onLine) {
      // Directly apply payment
      const updated = subscriptions.map((sub) => {
        if (sub.id === payingSubscription.id) {
          const nextDue = new Date(sub.nextDueDate);
          if (sub.frequency === 'weekly') nextDue.setDate(nextDue.getDate() + 7);
          else if (sub.frequency === 'monthly') nextDue.setMonth(nextDue.getMonth() + 1);
          else if (sub.frequency === 'quarterly') nextDue.setMonth(nextDue.getMonth() + 3);
          else nextDue.setFullYear(nextDue.getFullYear() + 1);

          const paidCount = sub.installmentsPaidCount + 1;
          const isCompleted = paidCount === sub.totalInstallmentsCount;

          return {
            ...sub,
            installmentsPaidCount: paidCount,
            status: isCompleted ? 'completed' as const : 'active' as const,
            nextDueDate: nextDue.toISOString().split('T')[0],
            paymentsHistory: [
              ...sub.paymentsHistory,
              { id: paymentId, amount: payingAmount, date: paymentDate, method: payingMethod, status: 'success' as const }
            ]
          };
        }
        return sub;
      });

      setSubscriptions(updated);

      const payNotif: PushNotification = {
        id: `notif-pay-${Date.now()}`,
        title: 'Tranche réglée avec succès !',
        body: `Votre paiement de ${payingAmount.toLocaleString()} FCFA pour "${payingSubscription.productName}" a été validé.`,
        timestamp: new Date().toISOString(),
        type: 'payment',
        read: false
      };
      setNotifications(prev => [payNotif, ...prev]);
      triggerSWNotification(payNotif.title, payNotif.body);
    } else {
      // Offline mode: queue action & simulate payment on state locally
      const updated = subscriptions.map((sub) => {
        if (sub.id === payingSubscription.id) {
          return {
            ...sub,
            paymentsHistory: [
              ...sub.paymentsHistory,
              { id: paymentId, amount: payingAmount, date: paymentDate, method: payingMethod, status: 'pending' as const }
            ]
          };
        }
        return sub;
      });
      setSubscriptions(updated);

      const action: OfflineAction = {
        id: `act-${Date.now()}`,
        type: 'pay-installment',
        payload: {
          subscriptionId: payingSubscription.id,
          paymentId,
          amount: payingAmount,
          method: payingMethod,
          date: paymentDate
        },
        timestamp: Date.now()
      };
      setOfflineQueue(prev => [...prev, action]);

      const payOfflineNotif: PushNotification = {
        id: `notif-payoff-${Date.now()}`,
        title: 'Paiement enregistré hors ligne',
        body: `Votre paiement de ${payingAmount.toLocaleString()} FCFA a été stocké localement. Synchro dès que possible.`,
        timestamp: new Date().toISOString(),
        type: 'info',
        read: false
      };
      setNotifications(prev => [payOfflineNotif, ...prev]);
    }

    setPayingSubscription(null);
    setPaymentSuccessModal(true);
  };

  // Reset products list limit when search criteria change
  useEffect(() => {
    setVisibleProductsCount(10);
  }, [catalogueSearch, catalogueCategory]);

  // Filter products for the catalogue tab
  const filteredProducts = productsList.filter((prod) => {
    const matchesSearch = 
      prod.name.toLowerCase().includes(catalogueSearch.toLowerCase()) || 
      prod.category.toLowerCase().includes(catalogueSearch.toLowerCase()) ||
      prod.description.toLowerCase().includes(catalogueSearch.toLowerCase());
    const matchesCategory = catalogueCategory === 'Tous' || prod.category === catalogueCategory;
    return matchesSearch && matchesCategory;
  });

  // Rendering conditional screen if not onboarded
  if (!isOnboarded) {
    return <Onboarding onFinish={() => setIsOnboarded(true)} />;
  }

  if (isAdminRoute) {
    return (
      <AdminPanel
        products={productsList}
        categories={categoriesList}
        subscriptions={subscriptions}
        userProfile={userProfile}
        onUpdateProducts={(newProds) => setProductsList(newProds)}
        onUpdateCategories={(newCats) => setCategoriesList(newCats)}
        onExit={navigateToClient}
      />
    );
  }

  return (
    <div id="app-root-container" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans pb-24 selection:bg-blue-500/20 antialiased relative">
      
      {/* Background Decorative Mesh Gradients */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-blue-600/5 rounded-full blur-[150px] pointer-events-none z-0" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-indigo-600/5 rounded-full blur-[150px] pointer-events-none z-0" />

      {/* HEADER BAR */}
      <header id="app-header-bar" className="sticky top-0 z-30 w-full glass-card border-b border-white/5 py-4 px-4 md:px-8 flex items-center justify-between">
        {/* Left Side: Brand Logo */}
        <div 
          className="flex items-center gap-3 cursor-pointer select-none"
          onClick={() => {
            if (isLoggedIn) {
              handleTabChange('accueil');
            } else {
              const el = document.getElementById('accueil');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }
          }}
        >
          <div id="brand-header-logo" className="w-10 h-10 rounded-xl overflow-hidden border border-slate-800 shadow-md flex-shrink-0 bg-slate-900">
            <img
              src="/logo.jpg"
              alt="MonArra"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="text-left">
            <h1 className="text-lg font-extrabold tracking-tight font-display text-white flex items-center gap-1.5 leading-none">
              MonArra
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            </h1>
          </div>
        </div>

        {/* Center Section: Responsive Menus */}
        {isLoggedIn ? (
          /* Logged In Desktop Center Menu */
          <nav className="hidden md:flex items-center gap-1 bg-slate-950/40 border border-slate-800/80 p-1.5 rounded-2xl">
            {[
              { id: 'accueil', label: 'Tableau de bord', icon: Home },
              { id: 'catalogue', label: 'Catalogue', icon: ShoppingBag },
              { id: 'contrats', label: 'Mes contrats', icon: FileCheck },
              { id: 'chat', label: 'Chat', icon: MessageSquare, badge: chatUnreadCount },
              { id: 'profil', label: 'Mon profil', icon: User }
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id as any)}
                  className={`flex items-center gap-2 py-1.5 px-4 rounded-xl text-xs font-semibold tracking-tight transition-all relative select-none ${
                    isActive ? 'text-blue-400' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="header-tab-glow"
                      className="absolute inset-0 bg-blue-500/10 rounded-xl"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  {tab.badge && tab.badge > 0 ? (
                    <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-sans font-bold text-[8px] w-4 h-4 rounded-full flex items-center justify-center border border-slate-950 z-20">
                      {tab.badge}
                    </span>
                  ) : null}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        ) : (
          /* Unlogged In Desktop Center Menu */
          <nav className="hidden md:flex items-center gap-6">
            {[
              { id: 'accueil', label: 'Accueil' },
              { id: 'services', label: 'Nos Services' },
              { id: 'a-propos', label: 'À Propos' },
              { id: 'contact', label: 'Contact' }
            ].map((link) => (
              <button
                key={link.id}
                onClick={() => {
                  const el = document.getElementById(link.id);
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer uppercase tracking-wider font-mono"
              >
                {link.label}
              </button>
            ))}
          </nav>
        )}

        {/* Right Side: Actions (Auth / Profil + Notification) */}
        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <>
              {/* Sync queue indicators */}
              <OfflineIndicator 
                pendingActions={offlineQueue} 
                onSync={handleSynchronize} 
                isSyncing={isSyncing} 
              />

              {/* Notification Bell with Badge */}
              <div className="relative">
                <button
                  id="header-bell-btn"
                  onClick={() => setShowNotificationCenter(!showNotificationCenter)}
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-blue-500/20 transition-all relative cursor-pointer flex items-center justify-center"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-rose-500 text-slate-950 font-sans font-bold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-slate-950 animate-bounce">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
                </button>

                {showNotificationCenter && (
                  <div 
                    id="floating-notification-dropdown"
                    className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-slate-950/95 backdrop-blur-md border border-slate-800 rounded-2xl shadow-2xl p-4 text-left font-sans z-50"
                  >
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-800/80 mb-3">
                      <h3 className="text-xs font-black text-white font-display flex items-center gap-1.5 uppercase tracking-wider">
                        <Bell className="w-3.5 h-3.5 text-blue-400" />
                        Notifications
                      </h3>
                      {notifications.length > 0 && (
                        <button 
                          onClick={() => {
                            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                          }}
                          className="text-[10px] font-semibold text-blue-400 hover:text-blue-300 transition-all cursor-pointer"
                        >
                          Tout marquer comme lu
                        </button>
                      )}
                    </div>

                    <div className="max-h-64 overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
                      {notifications.length === 0 ? (
                        <div className="py-8 text-center">
                          <p className="text-xs text-slate-500">Aucune notification pour le moment.</p>
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id} 
                            className={`p-2.5 rounded-xl border transition-all text-left ${
                              notif.read 
                                ? 'bg-slate-900/40 border-slate-900/60 text-slate-400' 
                                : 'bg-slate-900 border-slate-800 text-slate-200 hover:border-slate-700'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                                notif.category === 'payment' ? 'bg-amber-400' : 
                                notif.category === 'success' ? 'bg-emerald-400' : 
                                notif.category === 'sync' ? 'bg-blue-400' : 'bg-slate-400'
                              }`} />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <p className={`text-xs font-bold truncate ${notif.read ? 'text-slate-400' : 'text-white'}`}>
                                    {notif.title}
                                  </p>
                                  <span className="text-[9px] text-slate-500 font-mono flex-shrink-0">{notif.time}</span>
                                </div>
                                <p className="text-[11px] text-slate-400 mt-0.5 leading-normal line-clamp-2">{notif.body}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      {notifications.length > 0 && (
                        <button 
                          onClick={() => setNotifications([])}
                          className="text-[10px] font-semibold text-rose-400 hover:text-rose-300 transition-all flex items-center gap-1 cursor-pointer"
                        >
                          Tout effacer
                        </button>
                      )}
                      <button 
                        onClick={() => {
                          handleTabChange('notifications');
                          setShowNotificationCenter(false);
                        }}
                        className="text-[10px] font-semibold text-blue-400 hover:text-blue-300 transition-all ml-auto cursor-pointer"
                      >
                        Voir tout le centre d'alertes
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Help/Tour Trigger Button */}
              <button
                id="header-tour-btn"
                onClick={() => setShowTour(true)}
                className="hidden sm:flex p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-blue-400 hover:border-blue-500/20 transition-all cursor-pointer items-center justify-center"
                title="Guide interactif"
              >
                <HelpCircle className="w-4 h-4" />
              </button>

              {/* Quick user avatar/firstname display (Read-only identity pill, logout moved to Profile) */}
              <div className="hidden sm:flex items-center gap-2.5 bg-slate-900 border border-slate-800 p-1.5 px-3.5 rounded-xl text-left">
                {userProfile.profilePicture ? (
                  <img 
                    src={userProfile.profilePicture} 
                    alt="Avatar" 
                    className="w-7 h-7 rounded-full object-cover border border-blue-500/20"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-slate-950 flex items-center justify-center text-slate-400 text-[10px] font-bold">
                    {userProfile.firstname ? userProfile.firstname[0] : 'U'}
                  </div>
                )}
                <div className="text-right">
                  <span className="text-[9px] font-mono text-slate-500 block">Client</span>
                  <span className="text-xs font-bold text-white leading-none">{userProfile.firstname}</span>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Unlogged authentication triggers */}
              <button
                onClick={() => setShowAuthModal('login')}
                className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                Se connecter
              </button>
              <button
                onClick={() => setShowAuthModal('register')}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
              >
                Créer un compte
              </button>
            </>
          )}

          {/* Admin Portal shortcut button */}
          <button
            onClick={navigateToAdmin}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-blue-500/20 transition-all text-xs flex items-center gap-1.5 font-medium font-mono cursor-pointer"
            title="Accéder au Portail Administration"
          >
            <Key className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden lg:inline">Admin</span>
          </button>

          {/* Installer Application PWA - Only show if not standalone */}
          {!isStandalone && (
            <button
              id="header-install-btn"
              onClick={() => setForceShowInstall(true)}
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-blue-500/20 transition-all text-xs flex items-center gap-1.5 font-medium font-mono cursor-pointer"
              title="Installer l'application"
            >
              <Smartphone className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden lg:inline">Installer</span>
            </button>
          )}
        </div>
      </header>

      {/* MAIN VIEW CONTENT CONTAINER */}
      {!isLoggedIn ? (
        <SiteVitrine 
          products={productsList} 
          onAuthClick={(mode) => setShowAuthModal(mode)} 
        />
      ) : (
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 md:py-10 z-10 pb-32">
          {contractDetailsToShow ? (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6 max-w-3xl mx-auto text-left"
            >
              {/* BACK BUTTON */}
              <button
                onClick={() => setContractDetailsToShow(null)}
                className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-blue-500/20 transition-all text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-blue-400" />
                Retour au Tableau de bord
              </button>

              <div className="w-full bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 md:p-8 relative space-y-6 font-sans">
                {/* Title & Status */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-5">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-blue-400 uppercase tracking-widest bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-md">
                      MonArra Finance & YELKOD
                    </span>
                    <h3 className="text-xl font-bold font-display text-white mt-1.5">
                      Contrat de Vente Réserve de Propriété
                    </h3>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">Réf : #CT-MONARRA-{contractDetailsToShow.id}</p>
                  </div>
                  <div>
                    {contractDetailsToShow.status === 'completed' ? (
                      <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5" />
                        Soldé & Transféré
                      </span>
                    ) : (
                      <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 animate-pulse">
                        <Shield className="w-3.5 h-3.5" />
                        En cours de Versement
                      </span>
                    )}
                  </div>
                </div>

                {/* Grid 2 Columns: Parties & Equipment */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Section 1: Parties */}
                  <div className="space-y-3 bg-slate-950/30 border border-slate-800/60 rounded-2xl p-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-blue-400" />
                      Parties Contractantes
                    </h4>
                    <div className="space-y-2 text-xs">
                      <div>
                        <p className="text-slate-500 text-[10px] uppercase font-mono">Le Vendeur & Financeur :</p>
                        <p className="text-white font-bold">MonArra S.A. & Etablissements YELKOD</p>
                        <p className="text-slate-400">Lomé / Cotonou / Diaspora</p>
                      </div>
                      <div className="border-t border-slate-800/80 pt-2">
                        <p className="text-slate-500 text-[10px] uppercase font-mono">L'Acheteur :</p>
                        <p className="text-white font-bold">{userProfile.firstname} {userProfile.name}</p>
                        <p className="text-slate-400">{userProfile.phone} - {userProfile.email}</p>
                      </div>
                      {contractDetailsToShow.recipientName && (
                        <div className="border-t border-slate-800/80 pt-2 bg-blue-500/5 -mx-2 px-2 py-1 rounded-xl">
                          <p className="text-blue-400 text-[10px] font-bold uppercase font-mono">Bénéficiaire désigné (Togo) :</p>
                          <p className="text-white font-bold">{contractDetailsToShow.recipientName}</p>
                          <p className="text-slate-400">Tél : {contractDetailsToShow.recipientPhone} - Ville : {contractDetailsToShow.recipientCity}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Section 2: Equipment Specs */}
                  <div className="space-y-3 bg-slate-950/30 border border-slate-800/60 rounded-2xl p-4 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                        <ShoppingBag className="w-3.5 h-3.5 text-blue-400" />
                        Équipement Financé
                      </h4>
                      <div className="flex gap-3 text-xs">
                        <img 
                          src={contractDetailsToShow.productImage} 
                          alt={contractDetailsToShow.productName} 
                          className="w-12 h-12 rounded-xl border border-slate-800 bg-slate-900 object-cover"
                        />
                        <div>
                          <p className="text-white font-bold">{contractDetailsToShow.productName}</p>
                          <p className="text-slate-400">Prix catalogue : {contractDetailsToShow.price.toLocaleString()} FCFA</p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-800/80 pt-3 text-[10px] font-mono text-slate-400 space-y-1">
                      <p><span className="text-slate-500">Garantie constructeur :</span> <span className="text-emerald-400 font-bold">2 ans (YELKOD)</span></p>
                      <p><span className="text-slate-500">N° de Série :</span> <span className="text-white uppercase">SN-{contractDetailsToShow.productId.substring(0, 8)}-{contractDetailsToShow.id}</span></p>
                      <p><span className="text-slate-500">Service après-vente :</span> <span className="text-white">Inclus via Koffi Support</span></p>
                    </div>
                  </div>

                </div>

                {/* Section 3: Legal Clauses Scrollable */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Clauses Principales du Contrat
                  </h4>
                  <div className="h-28 overflow-y-auto border border-slate-800 bg-slate-950/50 rounded-2xl p-3.5 text-[10px] text-slate-400 leading-relaxed space-y-2">
                    <p>
                      <strong className="text-slate-300">ARTICLE 1 : RÉSERVE DE PROPRIÉTÉ.</strong> Il est expressément convenu entre les parties que la propriété de l'équipement désigné ci-dessus ne sera transférée à l'Acheteur qu'après le paiement intégral de toutes les échéances hebdomadaires ou mensuelles stipulées au plan de remboursement.
                    </p>
                    <p>
                      <strong className="text-slate-300">ARTICLE 2 : ASSURANCE ET GARANTIE.</strong> Grâce au partenariat MonArra & YELKOD, l'équipement bénéficie d'une assurance panne et casse pendant toute la durée de la période de versement. Le SAV agréé est situé à Lomé et assure la prise en charge gratuite en cas de défaut.
                    </p>
                    <p>
                      <strong className="text-slate-300">ARTICLE 3 : DÉFAUT DE PAIEMENT.</strong> En cas d'échéance non réglée après un délai de grâce de 5 jours, MonArra se réserve le droit de restreindre l'usage de l'équipement par notification d'alerte, ou de mandater la structure YELKOD pour procéder au retrait conservatoire du matériel, sans préjudice des sommes déjà perçues.
                    </p>
                    <p>
                      <strong className="text-slate-300">ARTICLE 4 : DROIT APPLICABLE.</strong> Le présent contrat est régi par le code civil et commercial applicable et fait foi de titre exécutoire par signature électronique validée et cryptographiée.
                    </p>
                  </div>
                </div>

                {/* Section 4: Amortization Plan / Table */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex justify-between items-center">
                    <span>Plan d'Amortissement & Tranches</span>
                    <span className="text-[10px] font-mono text-blue-400 lowercase">
                      {contractDetailsToShow.installmentsPaidCount} sur {contractDetailsToShow.totalInstallmentsCount} réglées
                    </span>
                  </h4>
                  <div className="border border-slate-800 bg-slate-950/20 rounded-2xl overflow-hidden">
                    <div className="max-h-44 overflow-y-auto pr-0.5 animate-none">
                      <table className="w-full text-[11px] text-left border-collapse">
                        <thead className="bg-slate-950 text-slate-500 font-mono text-[9px] uppercase tracking-wider border-b border-slate-800/80 sticky top-0">
                          <tr>
                            <th className="py-2 px-3">N°</th>
                            <th className="py-2 px-3">Échéance</th>
                            <th className="py-2 px-3">Date Prévue</th>
                            <th className="py-2 px-3">Montant</th>
                            <th className="py-2 px-3 text-right">Statut</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/40">
                          {Array.from({ length: contractDetailsToShow.totalInstallmentsCount }).map((_, idx) => {
                            const isPaid = idx < contractDetailsToShow.installmentsPaidCount;
                            const paymentRecord = isPaid ? contractDetailsToShow.paymentsHistory[idx] : null;
                            
                            // Estimate date
                            let calculatedDate = contractDetailsToShow.dateCreated;
                            try {
                              const createdDate = new Date(contractDetailsToShow.dateCreated);
                              if (contractDetailsToShow.frequency === 'weekly') {
                                createdDate.setDate(createdDate.getDate() + (idx * 7));
                              } else {
                                createdDate.setMonth(createdDate.getMonth() + idx);
                              }
                              calculatedDate = createdDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
                            } catch (e) {}

                            return (
                              <tr key={idx} className={isPaid ? 'bg-emerald-500/[0.02] text-slate-400' : 'text-slate-300'}>
                                <td className="py-2 px-3 font-mono text-slate-500">#{idx + 1}</td>
                                <td className="py-2 px-3 font-semibold">Tranche de versement</td>
                                <td className="py-2 px-3 font-mono text-slate-500">{paymentRecord ? paymentRecord.date : calculatedDate}</td>
                                <td className="py-2 px-3 font-mono font-bold text-white">{contractDetailsToShow.installmentAmount.toLocaleString()} F</td>
                                <td className="py-2 px-3 text-right">
                                  {isPaid ? (
                                    <span className="text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[9px] uppercase">
                                      Réglé
                                    </span>
                                  ) : (
                                    <span className="text-amber-400 font-bold bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded text-[9px] uppercase">
                                      À venir
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Section 5: Signature block */}
                {contractDetailsToShow.signatureData && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border border-slate-800 bg-slate-950/60 rounded-2xl p-4">
                    <div className="text-center sm:text-left space-y-1">
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Horodatage & Preuve MonArra</p>
                      <p className="text-xs text-white font-bold">Signé le {contractDetailsToShow.dateCreated}</p>
                      <p className="text-[8px] text-slate-600 font-mono tracking-tight select-all truncate max-w-[280px]">
                        BLOCK_ID: {contractDetailsToShow.id}-SHA256-{contractDetailsToShow.productId.substring(0,6)}
                      </p>
                    </div>
                    <div className="border border-dashed border-slate-800 bg-slate-900 rounded-xl px-4 py-2 text-center min-w-[150px]">
                      <span className="text-[8px] text-slate-500 uppercase tracking-wider block mb-1">Signature Numérique</span>
                      {contractDetailsToShow.signatureData.startsWith('text:') ? (
                        <p className="text-base text-blue-400 italic font-display">{contractDetailsToShow.signatureData.replace('text:', '')}</p>
                      ) : (
                        <img
                          src={contractDetailsToShow.signatureData}
                          alt="Signature client"
                          className="h-8 mx-auto object-contain invert brightness-125 font-sans"
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* Footer actions */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => generateContractPDF(contractDetailsToShow, userProfile)}
                    className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-3 px-4 rounded-xl text-xs transition-all border border-slate-700 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Télécharger PDF Signé
                  </button>
                  <button
                    onClick={() => {
                      handleTabChange('chat');
                      setContractDetailsToShow(null);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-white font-semibold py-3 px-4 rounded-xl text-xs transition-all cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-blue-400" />
                    Contacter Koffi (SAV)
                  </button>
                </div>

              </div>
            </motion.div>
          ) : selectedProduct ? (
            <ProductDetailsPage
              product={selectedProduct}
              onBack={() => {
                setSelectedProduct(null);
                setPurchaseStep(1);
                setContractSignature(null);
              }}
              userProfile={userProfile}
              subFrequency={subFrequency}
              setSubFrequency={setSubFrequency}
              isDiasporaMode={isDiasporaMode}
              setIsDiasporaMode={setIsDiasporaMode}
              diasporaName={diasporaName}
              setDiasporaName={setDiasporaName}
              diasporaPhone={diasporaPhone}
              setDiasporaPhone={setDiasporaPhone}
              diasporaCity={diasporaCity}
              setDiasporaCity={setDiasporaCity}
              contractSignature={contractSignature}
              setContractSignature={setContractSignature}
              paymentMethod={paymentMethod}
              setPaymentMethod={setPaymentMethod}
              purchaseStep={purchaseStep}
              setPurchaseStep={setPurchaseStep}
              onConfirmSubscription={handleConfirmSubscription}
              calculateBilling={calculateBilling}
              onOpenIncomeProof={() => setShowIncomeProof(true)}
            />
          ) : (
            <>
              <div className={activeTab === 'chat' ? 'block' : 'hidden'}>
                <DirectChat 
                  userProfile={userProfile} 
                  activeTab={activeTab}
                  onBackToHome={() => handleTabChange('accueil')}
                  onUnreadCountChange={(count) => setChatUnreadCount(count)}
                  onNewMessageReceived={(text) => {
                    const newNotification = {
                      id: `notif-chat-${Date.now()}`,
                      title: 'Nouveau message de Koffi',
                      body: text,
                      time: "À l'instant",
                      category: 'paiement' as const,
                      read: false,
                    };
                    setNotifications(prev => [newNotification, ...prev]);
                  }}
                />
              </div>

              <div className={activeTab !== 'chat' ? 'block' : 'hidden'}>
                <AnimatePresence mode="wait" custom={direction}>
            
            {/* A. DASHBOARD VIEW */}
            {activeTab === 'accueil' && (
              <motion.div
                key="accueil-tab"
                custom={direction}
                variants={tabVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <Dashboard
                  subscriptions={subscriptions}
                  userFirstName={userProfile.firstname}
                  onNavigate={(tab) => handleTabChange(tab as any)}
                  products={productsList}
                  onSelectProduct={(p) => setSelectedProduct(p)}
                  onPayInstallment={(sub) => {
                    setPayingSubscription(sub);
                    setPayingAmount(sub.installmentAmount);
                  }}
                  userProfile={userProfile}
                  onOpenIncomeProof={() => setShowIncomeProof(true)}
                />
              </motion.div>
            )}
          
          {/* 1. CATALOGUE VIEW */}
          {activeTab === 'catalogue' && (
            <motion.div
              key="catalogue-tab"
              custom={direction}
              variants={tabVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-8"
            >
              {/* Premium Hero Banner */}
              <div className="bg-gradient-to-br from-slate-900 via-blue-950/70 to-slate-900 border border-blue-500/20 rounded-3xl p-6 sm:p-8 relative overflow-hidden flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 shadow-2xl">
                {/* Visual glow design accents */}
                <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
                
                <div className="space-y-4 text-left z-10 max-w-xl flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[9px] sm:text-[10px] font-bold tracking-wider font-mono uppercase text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-full flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Garantie d'Assurance Incluse
                    </span>
                    <span className="text-[9px] sm:text-[10px] font-bold tracking-wider font-mono uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                      Paiement Sécurisé
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-display text-white tracking-tight leading-none">
                    Achetez par tranches, <br className="hidden sm:inline" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-teal-400 to-emerald-400">l'esprit tranquille.</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg">
                    Découvrez des équipements de qualité supérieure. Choisissez une fréquence de versement adaptée à votre budget et profitez d'une protection complète d'assurance en cas d'accident ou de panne de vos biens.
                  </p>
                </div>
                
                {/* High-end statistics / Trust badges widget */}
                <div className="flex flex-row md:flex-col justify-between md:justify-center gap-4 bg-slate-950/60 p-4 sm:p-5 rounded-2xl border border-slate-800/80 z-10 w-full md:w-64 self-stretch">
                  <div className="text-left space-y-1">
                    <span className="text-[9px] text-slate-500 font-mono uppercase block">Secteurs Disponibles</span>
                    <span className="text-xs sm:text-sm font-bold text-white font-display block">Mobilité • Énergie • Électro</span>
                  </div>
                  <div className="h-[1px] md:h-[1px] w-full bg-slate-800" />
                  <div className="text-left space-y-1">
                    <span className="text-[9px] text-slate-500 font-mono uppercase block">Protection des Biens</span>
                    <span className="text-xs sm:text-sm font-bold text-blue-400 font-display flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-emerald-400" />
                      Assurance 100% Intégrée
                    </span>
                  </div>
                </div>
              </div>

              {/* Search & Category Filtering Bar */}
              <div className="bg-slate-900/30 border border-slate-800/80 rounded-3xl p-4 sm:p-5 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between shadow-lg">
                {/* Search Input Box */}
                <div className="relative flex-1 max-w-md">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={catalogueSearch}
                    onChange={(e) => setCatalogueSearch(e.target.value)}
                    placeholder="Rechercher un produit, catégorie, marque..."
                    className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 text-white text-xs rounded-xl pl-10 pr-8 py-2.5 outline-none placeholder:text-slate-500 transition-all font-sans"
                  />
                  {catalogueSearch && (
                    <button
                      onClick={() => setCatalogueSearch('')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title="Effacer la recherche"
                    >
                      <span className="text-sm font-bold bg-slate-900 hover:bg-slate-800 px-1.5 py-0.5 rounded-md border border-slate-800">×</span>
                    </button>
                  )}
                </div>

                {/* Category Selection Filter Section */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                  <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                    <Filter className="w-3.5 h-3.5" />
                    <span>Catégories :</span>
                  </div>

                  {/* Horizontal list of category filter buttons with scrollable on mobile */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 w-full sm:w-auto scrollbar-none snap-x -mx-4 px-4 sm:mx-0 sm:px-0">
                    {categoriesList.map((cat) => {
                      const isActive = catalogueCategory === cat;
                      return (
                        <button
                          key={cat}
                          onClick={() => setCatalogueCategory(cat)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer snap-start flex-shrink-0 whitespace-nowrap ${
                            isActive
                              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/15 border border-blue-500'
                              : 'bg-slate-950 hover:bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700/60'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Grid of products */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold font-display text-white tracking-tight">Nos Équipements de Référence</h3>
                  <span className="text-xs text-slate-500 font-mono font-medium">
                    {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''} trouvé{filteredProducts.length > 1 ? 's' : ''}
                  </span>
                </div>
                
                {filteredProducts.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
                    {filteredProducts.slice(0, visibleProductsCount).map((prod) => (
                      <ProductCard key={prod.id} product={prod} onSelect={(p) => setSelectedProduct(p)} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 rounded-3xl bg-slate-900/10 border border-dashed border-slate-800/80 p-6">
                    <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto mb-4 animate-pulse" />
                    <h4 className="text-base font-bold text-slate-400">Aucun produit trouvé</h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                      Aucun équipement ne correspond à votre recherche "{catalogueSearch}" dans la catégorie "{catalogueCategory}". Essayez d'autres mots-clés ou réinitialisez les filtres.
                    </p>
                    <button
                      onClick={() => {
                        setCatalogueSearch('');
                        setCatalogueCategory('Tous');
                      }}
                      className="mt-6 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/50 text-xs font-semibold px-5 py-2.5 rounded-xl transition-all cursor-pointer"
                    >
                      Réinitialiser la recherche
                    </button>
                  </div>
                )}
              </div>

              {/* Bottom Sliding Ad Carousel */}
              <div className="w-full overflow-hidden relative py-4 bg-slate-950/60 border border-slate-900 rounded-3xl mt-12">
                <style>{`
                  @keyframes marquee-slider {
                    0% { transform: translateX(0%); }
                    100% { transform: translateX(-50%); }
                  }
                  .animate-marquee-slow {
                    display: flex;
                    width: max-content;
                    animation: marquee-slider 32s linear infinite;
                  }
                  .animate-marquee-slow:hover {
                    animation-play-state: paused;
                  }
                `}</style>
                <div className="px-5 mb-3 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 tracking-wider font-mono uppercase flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Offres Spéciales & Actualités Partenaires
                  </span>
                  <span className="text-[9px] font-mono bg-slate-900 border border-slate-800 text-slate-500 px-1.5 py-0.5 rounded uppercase">Publicité</span>
                </div>
                <div className="relative w-full overflow-hidden flex">
                  <div className="animate-marquee-slow flex gap-4 px-4">
                    {/* Render standard items twice for fully seamless looping */}
                    {[
                      { title: "⚡ OFFRE SOLAIRE", desc: "Bénéficiez de 20% de réduction immédiate sur nos batteries de secours.", bg: "from-amber-500/10 via-yellow-500/5 to-transparent", border: "border-amber-500/20" },
                      { title: "🚲 MOBILITÉ VERTE", desc: "Souscrivez à un vélo électrique de référence et recevez un casque connecté gratuit.", bg: "from-emerald-500/10 via-teal-500/5 to-transparent", border: "border-emerald-500/20" },
                      { title: "🛡️ GARANTIE TOTALE", desc: "Tous vos abonnements bénéficient d'une assurance 100% contre la casse accidentelle.", bg: "from-blue-500/10 via-indigo-500/5 to-transparent", border: "border-blue-500/20" },
                      { title: "🎁 PREMIER MOIS OFFERT", desc: "Commencez votre premier prélèvement 30 jours après la livraison effective.", bg: "from-rose-500/10 via-pink-500/5 to-transparent", border: "border-rose-500/20" },
                      { title: "📱 SMARTPHONES PRO", desc: "Derniers modèles d'iPhone et de Samsung disponibles en paiement sur 12 ou 24 mois.", bg: "from-purple-500/10 via-fuchsia-500/5 to-transparent", border: "border-purple-500/20" }
                    ].concat([
                      { title: "⚡ OFFRE SOLAIRE", desc: "Bénéficiez de 20% de réduction immédiate sur nos batteries de secours.", bg: "from-amber-500/10 via-yellow-500/5 to-transparent", border: "border-amber-500/20" },
                      { title: "🚲 MOBILITÉ VERTE", desc: "Souscrivez à un vélo électrique de référence et recevez un casque connecté gratuit.", bg: "from-emerald-500/10 via-teal-500/5 to-transparent", border: "border-emerald-500/20" },
                      { title: "🛡️ GARANTIE TOTALE", desc: "Tous vos abonnements bénéficient d'une assurance 100% contre la casse accidentelle.", bg: "from-blue-500/10 via-indigo-500/5 to-transparent", border: "border-blue-500/20" },
                      { title: "🎁 PREMIER MOIS OFFERT", desc: "Commencez votre premier prélèvement 30 jours après la livraison effective.", bg: "from-rose-500/10 via-pink-500/5 to-transparent", border: "border-rose-500/20" },
                      { title: "📱 SMARTPHONES PRO", desc: "Derniers modèles d'iPhone et de Samsung disponibles en paiement sur 12 ou 24 mois.", bg: "from-purple-500/10 via-fuchsia-500/5 to-transparent", border: "border-purple-500/20" }
                    ]).map((banner, idx) => (
                      <div
                        key={idx}
                        className={`flex-shrink-0 flex items-center gap-3 bg-gradient-to-r ${banner.bg} border ${banner.border} rounded-2xl px-5 py-3.5 h-14 shadow-lg`}
                      >
                        <span className="text-xs font-black text-white whitespace-nowrap">{banner.title}</span>
                        <span className="w-1 h-1 bg-slate-700 rounded-full" />
                        <span className="text-xs text-slate-300 whitespace-nowrap">{banner.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* 2. MES CONTRATS VIEW */}
          {activeTab === 'contrats' && (
            <motion.div
              key="contrats-tab"
              custom={direction}
              variants={tabVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6 text-left"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-bold font-display text-white tracking-tight">Mes Contrats de Vente</h2>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{subscriptions.length} actif(s)</p>
                </div>

                {/* View switcher mode buttons */}
                {subscriptions.length > 0 && (
                  <div className="flex bg-slate-950 border border-slate-800 p-1 rounded-xl">
                    <button
                      onClick={() => setContractsViewMode('list')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                        contractsViewMode === 'list'
                          ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/15'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Liste</span>
                    </button>
                    <button
                      onClick={() => setContractsViewMode('calendar')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                        contractsViewMode === 'calendar'
                          ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/15'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Calendrier</span>
                    </button>
                  </div>
                )}
              </div>

              {subscriptions.length > 0 ? (
                contractsViewMode === 'calendar' ? (
                  <ContractsCalendar 
                    subscriptions={subscriptions}
                    onPay={(sub) => {
                      setPayingSubscription(sub);
                      setPayingAmount(sub.installmentAmount);
                    }}
                    onViewInvoice={(sub) => setInvoiceToShow(sub)}
                    onViewContract={(sub) => setContractDetailsToShow(sub)}
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {subscriptions.map((sub) => {
                      const nextDueDateStr = new Date(sub.nextDueDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
                      const isPendingSync = sub.status === 'pending-sync';
                      const isCompleted = sub.status === 'completed';

                      return (
                        <div key={sub.id} className="rounded-3xl glass-card border border-slate-800 p-5 flex flex-col justify-between space-y-6 relative overflow-hidden">
                          
                          {/* Status bar */}
                          {isPendingSync ? (
                            <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500 animate-pulse" />
                          ) : isCompleted ? (
                            <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500" />
                          ) : null}

                          {/* Top Product brief */}
                          <div className="flex gap-4">
                            <div className="w-16 h-16 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 flex-shrink-0">
                              <img
                                src={sub.productImage}
                                alt={sub.productName}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] font-mono font-bold bg-slate-950 border border-slate-800 text-slate-400 px-2 py-0.5 rounded-md">
                                  #{sub.id}
                                </span>
                                {isPendingSync ? (
                                  <span className="text-[9px] font-bold text-amber-400 flex items-center gap-1">
                                    <Clock className="w-2.5 h-2.5 animate-spin" />
                                    Attente Réseau
                                  </span>
                                ) : isCompleted ? (
                                  <span className="text-[9px] font-bold text-emerald-400 flex items-center gap-1">
                                    <Check className="w-2.5 h-2.5" />
                                    Terminé
                                  </span>
                                ) : (
                                  <span className="text-[9px] font-bold text-blue-400 flex items-center gap-1">
                                    <Shield className="w-2.5 h-2.5" />
                                    Assurance Active
                                  </span>
                                )}
                              </div>
                              <h4 className="text-sm font-bold text-white truncate">{sub.productName}</h4>
                              <p className="text-xs text-slate-400">Total : {sub.price.toLocaleString()} FCFA</p>
                            </div>
                          </div>

                          {/* Middle: Progress meters and details */}
                          <div className="space-y-3 bg-slate-950/40 p-4 rounded-2xl border border-slate-900">
                            <div className="flex justify-between text-xs text-slate-300">
                              <span className="font-medium">Tranches de versement</span>
                              <span className="font-bold font-mono">
                                {sub.installmentsPaidCount} / {sub.totalInstallmentsCount} payées
                              </span>
                            </div>

                            {/* Interactive progress bar */}
                            <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                              <div 
                                className={`h-full transition-all duration-500 rounded-full ${
                                  isCompleted ? 'bg-emerald-500' : 'bg-blue-500'
                                }`}
                                style={{ width: `${(sub.installmentsPaidCount / sub.totalInstallmentsCount) * 100}%` }}
                              />
                            </div>

                            {/* Specific target details */}
                            <div className="grid grid-cols-2 gap-2 pt-2 text-[10px] font-mono text-slate-400">
                              <div>
                                <span className="text-slate-500 block uppercase">Tranche :</span>
                                <span className="text-white font-bold text-xs">{sub.installmentAmount.toLocaleString()} FCFA</span>
                              </div>
                              <div>
                                <span className="text-slate-500 block uppercase">Fréquence :</span>
                                <span className="text-white font-bold capitalize">
                                  {sub.frequency === 'weekly' ? 'Hebdo' : sub.frequency === 'monthly' ? 'Mensuel' : sub.frequency === 'quarterly' ? 'Trimestre' : 'Annuel'}
                                </span>
                              </div>
                              {sub.recipientName ? (
                                <div className="col-span-2 border-t border-slate-900 pt-2 flex items-center gap-1.5 text-blue-400">
                                  <Globe className="w-3.5 h-3.5 flex-shrink-0" />
                                  <span className="truncate">Pour : {sub.recipientName} ({sub.recipientCity})</span>
                                </div>
                              ) : null}
                            </div>
                          </div>

                          {/* Bottom Due Info and Action */}
                          <div className="flex items-center justify-between pt-2">
                            <div className="text-left">
                              <span className="text-[9px] text-slate-500 font-mono uppercase block">Prochaine échéance</span>
                              <span className={`text-xs font-bold ${isCompleted ? 'text-slate-500' : 'text-amber-400'}`}>
                                {isCompleted ? 'Soldé' : nextDueDateStr}
                              </span>
                            </div>

                            <div className="flex gap-2">
                              <button
                                onClick={() => setInvoiceToShow(sub)}
                                className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
                                title="Voir Facture"
                              >
                                <FileText className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => setContractDetailsToShow(sub)}
                                className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
                                title="Voir Détails Complets du Contrat"
                              >
                                <Eye className="w-3.5 h-3.5 text-blue-400" />
                                <span className="hidden sm:inline">Contrat complet</span>
                              </button>

                              {!isCompleted && (
                                <button
                                  id={`pay-installment-btn-${sub.id}`}
                                  onClick={() => {
                                    setPayingSubscription(sub);
                                    setPayingAmount(sub.installmentAmount);
                                  }}
                                  className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-3.5 rounded-xl text-xs transition-all shadow-md"
                                >
                                  <CreditCard className="w-3.5 h-3.5" />
                                  Régler
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : (
                <div className="text-center py-20 rounded-3xl bg-slate-900/10 border border-dashed border-slate-800">
                  <FileCheck className="w-12 h-12 text-slate-600 mx-auto mb-4 animate-bounce" />
                  <h4 className="text-base font-bold text-slate-400">Aucun contrat actif</h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Vous n'avez pas encore souscrit de produit. Parcourez notre catalogue et lancez votre premier achat sécurisé par tranches !
                  </p>
                  <button
                    onClick={() => handleTabChange('catalogue')}
                    className="mt-6 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-all"
                  >
                    Découvrir le catalogue
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* 3. NOTIFICATIONS TAB */}
          {activeTab === 'notifications' && (
            <motion.div
              key="notifications-tab"
              custom={direction}
              variants={tabVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="text-left"
            >
              <PushNotificationCenter 
                notifications={notifications}
                permissionStatus={permissionStatus}
                onRequestPermission={handleRequestPermission}
                onClearAll={() => setNotifications([])}
                onMarkAllRead={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                onSendMockNotification={handleSendMockNotification}
              />
            </motion.div>
          )}

          {/* 4. PROFIL TAB */}
          {activeTab === 'profil' && (
            <motion.div
              key="profil-tab"
              custom={direction}
              variants={tabVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="max-w-xl mx-auto text-left space-y-6"
            >
              <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl space-y-6">
                <h4 className="text-sm font-bold font-display text-white uppercase tracking-wider font-mono text-slate-400">Photo de profil</h4>
                <ProfileAvatarEditor 
                  profilePicture={userProfile.profilePicture}
                  onSave={(img) => setUserProfile({ ...userProfile, profilePicture: img })}
                  onDelete={() => {
                    const updated = { ...userProfile };
                    delete updated.profilePicture;
                    setUserProfile(updated);
                  }}
                />
              </div>

              {/* JUSTIFICATIFS DE REVENUS & FLEXIBILITÉ CARD */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold font-display text-white uppercase tracking-wider font-mono text-slate-400">Justificatifs de revenus</h4>
                  {userProfile.incomeProofStatus === 'verified' ? (
                    <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-xl uppercase font-mono font-bold flex items-center gap-1">
                      <Unlock className="w-3.5 h-3.5" />
                      Certifié
                    </span>
                  ) : (
                    <span className="text-[10px] bg-slate-950 border border-slate-850 text-slate-400 px-2.5 py-1 rounded-xl uppercase font-mono font-bold flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" />
                      Non Certifié
                    </span>
                  )}
                </div>

                {userProfile.incomeProofStatus === 'verified' ? (
                  <div className="space-y-4 text-xs">
                    <div className="bg-emerald-500/5 border border-emerald-500/10 p-3.5 rounded-2xl flex gap-3 text-slate-300 leading-relaxed">
                      <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                      <div>
                        <p className="font-bold text-white mb-0.5">Félicitations ! Votre solvabilité est certifiée.</p>
                        Vos plans de remboursement <strong className="text-emerald-400">Trimestriels, Annuels et Personnalisés</strong> sont désormais débloqués sur l'ensemble du catalogue.
                      </div>
                    </div>
                    
                    <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl flex justify-between items-center text-xs font-mono">
                      <div>
                        <p className="text-slate-500 text-[9px] uppercase">Document fourni</p>
                        <p className="text-white font-semibold mt-0.5">{userProfile.incomeProofType}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-slate-500 text-[9px] uppercase">Validé le</p>
                        <p className="text-slate-400 mt-0.5 text-[11px]">{userProfile.incomeProofDateSubmitted}</p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => setShowIncomeProof(true)}
                      className="w-full bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-300 hover:text-white font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Mettre à jour mon justificatif
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 text-xs leading-normal">
                    <p className="text-slate-300">
                      Pour débloquer de nouveaux plans de paiement plus longs et des tranches plus flexibles (jusqu'à 36 mois, paiements trimestriels ou annuels), soumettez une preuve de revenus certifiée par <strong className="text-blue-400">YELKOD Lomé</strong>.
                    </p>
                    
                    <button
                      onClick={() => setShowIncomeProof(true)}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-blue-500/10"
                    >
                      <Camera className="w-4 h-4" />
                      Prendre en photo un justificatif
                    </button>
                  </div>
                )}
              </div>

              {/* Form editing card */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
                <h4 className="text-sm font-bold font-display text-white uppercase tracking-wider font-mono text-slate-400">Modifier mes informations</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Nom</label>
                    <input
                      type="text"
                      value={userProfile.name}
                      onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-mono text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Prénom</label>
                    <input
                      type="text"
                      value={userProfile.firstname}
                      onChange={(e) => setUserProfile({ ...userProfile, firstname: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-mono text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Téléphone principal</label>
                    <input
                      type="text"
                      value={userProfile.phone}
                      onChange={(e) => setUserProfile({ ...userProfile, phone: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-mono text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Adresse Email</label>
                    <input
                      type="email"
                      value={userProfile.email}
                      onChange={(e) => setUserProfile({ ...userProfile, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-mono text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Pays de résidence</label>
                    <input
                      type="text"
                      value={userProfile.country}
                      onChange={(e) => setUserProfile({ ...userProfile, country: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-mono text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Ville</label>
                    <input
                      type="text"
                      value={userProfile.city}
                      onChange={(e) => setUserProfile({ ...userProfile, city: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-mono text-white"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[10px] text-slate-500 font-mono uppercase font-semibold">Adresse Physique</label>
                    <input
                      type="text"
                      value={userProfile.address}
                      onChange={(e) => setUserProfile({ ...userProfile, address: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-mono text-white"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <div className="text-xs text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl flex items-center gap-1">
                    <Check className="w-4 h-4" />
                    Profil automatiquement enregistré hors ligne
                  </div>
                </div>
              </div>

              {/* User Session / Logout Card */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <h4 className="text-sm font-bold text-white">Session utilisateur</h4>
                  <p className="text-xs text-slate-400">Souhaitez-vous fermer votre session active sur cet appareil ?</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full sm:w-auto px-5 py-3 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-2xl shadow-lg shadow-rose-600/15 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Se déconnecter
                </button>
              </div>

              {/* Developer Debug panel / resets */}
              <div className="bg-slate-900/10 border border-slate-900 rounded-3xl p-5 text-center space-y-3">
                <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest font-mono">Administration & Test</h5>
                <p className="text-[11px] text-slate-600">Vous pouvez réinitialiser l'application pour revoir le parcours d'onboarding ou effacer vos données locales.</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => {
                      localStorage.removeItem('monarra_onboarded');
                      setIsOnboarded(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-400 hover:text-white transition-all"
                  >
                    Revoir l'Onboarding
                  </button>
                  <button
                    onClick={() => {
                      localStorage.clear();
                      window.location.reload();
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-950/20 hover:bg-rose-950/40 border border-rose-500/20 hover:border-rose-500/40 text-xs font-medium text-rose-400 transition-all"
                  >
                    Réinitialiser les données locales
                  </button>
                </div>
              </div>
            </motion.div>
          )}
            </AnimatePresence>
          </div>
        </>
      )}

          {/* BEAUTIFUL COMPREHENSIVE PAGE FOOTER */}
          <footer className="mt-16 pt-12 pb-8 border-t border-slate-900 text-left font-sans text-slate-400 bg-slate-950/20 -mx-4 px-4 sm:-mx-6 sm:px-6 md:-mx-10 md:px-10 rounded-t-[2.5rem]">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              
              {/* Logo & Description Column */}
              <div className="md:col-span-2 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg overflow-hidden border border-slate-800 bg-slate-900 flex-shrink-0">
                    <img
                      src="/logo.jpg"
                      alt="MonArra"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <h4 className="text-base font-extrabold text-white tracking-tight flex items-center gap-1">
                    MonArra
                    <Sparkles className="w-3 h-3 text-blue-400" />
                  </h4>
                </div>
                <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                  MonArra révolutionne le micro-crédit d'équipements pour la diaspora et les résidents locaux. En partenariat avec les établissements YELKOD, nous garantissons un parcours transparent, certifié et sécurisé.
                </p>
                <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                  <Shield className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Certifié conforme MonArra par structure YELKOD</span>
                </div>
              </div>

              {/* Fast links Column */}
              <div className="space-y-3">
                <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Navigation</h5>
                <ul className="space-y-2 text-xs">
                  {[
                    { id: 'accueil', label: 'Tableau de bord' },
                    { id: 'catalogue', label: 'Catalogue produits' },
                    { id: 'contrats', label: 'Mes contrats actifs' },
                    { id: 'chat', label: 'Discussion SAV (Koffi)' },
                    { id: 'profil', label: 'Mon profil utilisateur' },
                    { id: 'notifications', label: "Centre d'alertes" }
                  ].map((link) => (
                    <li key={link.id}>
                      <button 
                        onClick={() => handleTabChange(link.id as any)}
                        className="text-slate-400 hover:text-blue-400 transition-all text-left cursor-pointer"
                      >
                        {link.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* SAV / Support details Column */}
              <div className="space-y-3">
                <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Support & Contact</h5>
                <div className="space-y-2 text-xs text-slate-400">
                  <p className="flex items-start gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Koffi</strong> — Gestionnaire attitré</span>
                  </p>
                  <p className="flex items-start gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-500 flex-shrink-0 mt-0.5" />
                    <span>support@monarra.com</span>
                  </p>
                  <p className="flex items-start gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-slate-500 flex-shrink-0 mt-0.5" />
                    <span>+228 90 00 00 00 (Lomé)</span>
                  </p>
                  <p className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 flex-shrink-0 mt-0.5" />
                    <span>Quartier Dékon, Lomé, Togo</span>
                  </p>
                </div>
              </div>

            </div>

            {/* Copyright & Subinfo */}
            <div className="mt-8 pt-6 border-t border-slate-900/80 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-slate-500 font-mono">
              <p>© 2026 MonArra S.A. Tous droits réservés.</p>
              <div className="flex items-center gap-4">
                <span className="hover:text-slate-400 transition-all cursor-pointer">Mentions Légales</span>
                <span>•</span>
                <span className="hover:text-slate-400 transition-all cursor-pointer">CGU & RGPD</span>
                <span>•</span>
                <button onClick={navigateToAdmin} className="text-blue-400 hover:text-blue-300 font-bold hover:underline transition-all cursor-pointer">
                  Espace Admin
                </button>
              </div>
            </div>
          </footer>
        </main>
      )}



      {/* MODAL TO PAY SINGLE INSTALMENT OF ACTIVE SUBSCRIPTION */}
      <AnimatePresence>
        {payingSubscription && (
          <div id="payment-modal-overlay" className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 relative text-left space-y-6"
            >
              <button
                onClick={() => setPayingSubscription(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
              >
                Fermer
              </button>

              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-400 font-mono">Paiement Échéance</span>
                <h3 className="text-xl font-bold font-display text-white">Régler une Tranche</h3>
                <p className="text-xs text-slate-400">Versement pour : <strong className="text-white">{payingSubscription.productName}</strong></p>
              </div>

              {/* Amount recap */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 text-center">
                <span className="text-[10px] text-slate-500 font-mono uppercase block">Montant de la tranche convenue :</span>
                <span className="text-3xl font-extrabold text-blue-400 font-mono">
                  {payingAmount.toLocaleString()} <span className="text-sm font-bold text-slate-400">FCFA</span>
                </span>
              </div>

              {/* Paying method choice */}
              <div className="space-y-3">
                <label className="text-[10px] text-slate-400 font-mono uppercase font-bold">Sélectionnez le mode de versement</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'Tmoney', label: 'Tmoney Mobile' },
                    { id: 'Flooz', label: 'Flooz Mobile' },
                    { id: 'Visa', label: 'Carte Bancaire' },
                    { id: 'Carte Bancaire', label: 'Visa / Mastercard' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setPayingMethod(item.id as any)}
                      className={`p-3 rounded-xl border text-center text-xs font-semibold transition-all ${
                        payingMethod === item.id
                          ? 'bg-blue-600/10 border-blue-500 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Run Payment */}
              <button
                id="confirm-pay-installment-btn"
                onClick={handlePayInstallment}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-2xl text-sm transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                Confirmer et verser {payingAmount.toLocaleString()} FCFA
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PAYMENT SUCCESS DIALOG CONFIRMATION */}
      <AnimatePresence>
        {paymentSuccessModal && (
          <div id="payment-success-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-sm rounded-3xl glass-card border border-white/10 p-6 text-center shadow-2xl space-y-4"
            >
              <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto text-2xl">
                <Check className="w-7 h-7" />
              </div>

              <div>
                <h3 className="text-lg font-bold font-display text-white">Versement Validé !</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Votre tranche de paiement a été enregistrée avec succès. Votre couverture d'assurance se prolonge automatiquement pour la période correspondante.
                </p>
              </div>

              <button
                id="close-success-btn"
                onClick={() => setPaymentSuccessModal(false)}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-xl text-xs font-semibold transition-all"
              >
                Fermer l'échéancier
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DETAILED DIGITAL INVOICE SHOW POPUP */}
      <AnimatePresence>
        {invoiceToShow && (
          <div id="invoice-overlay" className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 relative text-left space-y-6 font-mono"
            >
              <button
                onClick={() => setInvoiceToShow(null)}
                className="absolute top-4 right-4 p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white font-sans"
              >
                Fermer
              </button>

              <div className="border-b border-slate-800 pb-4 text-center font-sans">
                <span className="text-2xl font-black text-white flex items-center justify-center gap-1.5 leading-none mb-1">
                  MonArra
                </span>
                <span className="text-[9px] font-mono tracking-wider uppercase text-slate-500 block">Facture Officielle MonArra & YELKOD</span>
              </div>

              <div className="space-y-4 text-xs">
                {/* ID and dates */}
                <div className="flex justify-between border-b border-dashed border-slate-800 pb-3 text-[10px] text-slate-500">
                  <span>FACTURE : #M-{invoiceToShow.id}</span>
                  <span>DATE : {invoiceToShow.dateCreated}</span>
                </div>

                {/* Subscribed by info */}
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-500 uppercase font-mono">Informations client :</p>
                  <p className="text-white font-bold">{userProfile.firstname} {userProfile.name}</p>
                  <p className="text-slate-400">{userProfile.phone} - {userProfile.email}</p>
                  {invoiceToShow.recipientName && (
                    <div className="mt-2 p-2.5 rounded-xl bg-blue-950/20 border border-blue-500/10">
                      <p className="text-[9px] text-blue-400 font-bold uppercase">Bénéficiaire au Togo (Diaspora) :</p>
                      <p className="text-white font-bold text-xs">{invoiceToShow.recipientName}</p>
                      <p className="text-slate-400 text-[10px]">Tél : {invoiceToShow.recipientPhone} - Ville : {invoiceToShow.recipientCity}</p>
                    </div>
                  )}
                </div>

                {/* Products detailed calculation */}
                <div className="space-y-2 border-t border-b border-slate-800 py-3">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Produit souscrit :</p>
                  <div className="flex justify-between text-white font-bold">
                    <span>{invoiceToShow.productName}</span>
                    <span>{invoiceToShow.price.toLocaleString()} FCFA</span>
                  </div>
                  {/* Compute discount and premiums */}
                  {invoiceToShow.price * 0.1 > 0 && (
                    <div className="flex justify-between text-slate-400">
                      <span>Remise fidélité MonArra</span>
                      <span>-{(invoiceToShow.price * 0.05).toLocaleString()} FCFA</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-400">
                    <span>Assurance intégrée structure YELKOD</span>
                    <span className="text-blue-400">Inclus d'office</span>
                  </div>
                </div>

                {/* Installments History breakdown */}
                <div className="space-y-2.5">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Historique des tranches payées :</p>
                  <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                    {invoiceToShow.paymentsHistory.map((pay, idx) => (
                      <div key={pay.id} className="flex justify-between items-center text-[11px] bg-slate-950/40 p-2 rounded-lg border border-slate-900">
                        <span className="text-slate-300">Tranche #{idx + 1} - {pay.date} ({pay.method})</span>
                        <span className={`font-bold ${pay.status === 'success' ? 'text-emerald-400' : 'text-amber-400 animate-pulse'}`}>
                          {pay.amount.toLocaleString()} FCFA ({pay.status === 'success' ? 'Réglé' : 'En attente sync'})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Signature preview stamp */}
                {invoiceToShow.signatureData && (
                  <div className="border border-slate-800 bg-slate-950/60 rounded-xl p-4 text-center">
                    <p className="text-[9px] text-slate-500 uppercase tracking-wider mb-1">Contrat Numérique Signé</p>
                    {invoiceToShow.signatureData.startsWith('text:') ? (
                      <p className="text-xl text-blue-400 italic font-display">{invoiceToShow.signatureData.replace('text:', '')}</p>
                    ) : (
                      <img
                        src={invoiceToShow.signatureData}
                        alt="Signature client"
                        className="h-10 mx-auto object-contain invert brightness-125"
                      />
                    )}
                    <span className="text-[8px] text-slate-600 block mt-1.5">Identifiant certifié conforme MonArra par structure YELKOD</span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2 font-sans">
                <button
                  onClick={() => generateInvoicePDF(invoiceToShow, userProfile)}
                  className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition-all border border-slate-700 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Facture PDF
                </button>
                <button
                  onClick={() => setInvoiceToShow(null)}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition-all text-center shadow-lg shadow-blue-500/10"
                >
                  Fermer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>


      {/* FLOATING SYSTEM BOTTOM NAVIGATION TABS */}
      {isLoggedIn && (
        <nav id="app-bottom-navbar" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 w-[95%] max-w-md rounded-2xl glass-card border border-white/10 p-2 shadow-2xl overflow-hidden md:hidden">
          <div className="flex items-center justify-around relative">
            {[
              { id: 'accueil', label: 'Accueil', icon: Home },
              { id: 'catalogue', label: 'Catalogue', icon: ShoppingBag },
              { id: 'contrats', label: 'Contrats', icon: FileCheck },
              { id: 'chat', label: 'Chat', icon: MessageSquare, badge: chatUnreadCount },
              { id: 'profil', label: 'Profil', icon: User }
            ].map((tab: { id: string; label: string; icon: any; badge?: number }) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <motion.button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    handleTabChange(tab.id as any);
                    if (tab.id === 'notifications') {
                      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                    }
                  }}
                  className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl relative transition-all select-none ${
                    isActive ? 'text-blue-400 font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-tab-glow"
                      className="absolute inset-0 bg-blue-500/10 rounded-xl -z-10"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  {/* Unread Alerts notification bubble count badge */}
                  {tab.badge && tab.badge > 0 ? (
                    <span className="absolute -top-1.5 -right-1 bg-rose-500 text-slate-950 font-sans font-bold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-slate-950 z-20">
                      {tab.badge}
                    </span>
                  ) : null}
                  <Icon className="w-5 h-5 relative z-10" />
                  <span className="text-[10px] tracking-tight relative z-10">{tab.label}</span>
                </motion.button>
              );
            })}
          </div>
        </nav>
      )}

      {/* AUTHENTICATION MODAL (LOGIN & REGISTER) */}
      <AnimatePresence>
        {showAuthModal && (
          <div id="auth-modal-overlay" className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 relative flex flex-col space-y-5"
            >
              {/* Close Button */}
              <button
                onClick={() => {
                  setShowAuthModal(null);
                  setAuthError('');
                }}
                className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                Fermer
              </button>

              <div className="space-y-1 text-center">
                <span className="text-2xl font-black text-white flex items-center justify-center gap-1.5 leading-none">
                  MonArra <Sparkles className="w-4 h-4 text-blue-400" />
                </span>
                <p className="text-xs text-slate-400">Accédez à votre espace d'équipements avec assurance accident YELKOD</p>
              </div>

              {/* Mode Selector tabs inside modal */}
              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800/60 font-sans">
                <button
                  type="button"
                  onClick={() => {
                    setShowAuthModal('login');
                    setAuthError('');
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    showAuthModal === 'login' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Se connecter
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAuthModal('register');
                    setAuthError('');
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    showAuthModal === 'register' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Créer un compte
                </button>
              </div>

              {/* Form implementation */}
              <form onSubmit={showAuthModal === 'login' ? handleLoginSubmit : handleRegisterSubmit} className="space-y-4 text-left font-sans">
                {authError && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl font-mono flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                {showAuthModal === 'register' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-mono uppercase font-bold">Prénom *</label>
                      <input
                        type="text"
                        required
                        value={authFirstname}
                        onChange={(e) => setAuthFirstname(e.target.value)}
                        placeholder="Ex: Jean"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 focus:border-blue-500/50 focus:outline-none placeholder-slate-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-mono uppercase font-bold">Nom *</label>
                      <input
                        type="text"
                        required
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="Ex: WAKAD"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 focus:border-blue-500/50 focus:outline-none placeholder-slate-600"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-mono uppercase font-bold">Adresse Email *</label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="votre@email.com"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 focus:border-blue-500/50 focus:outline-none placeholder-slate-600"
                  />
                  {showAuthModal === 'login' && (
                    <span className="text-[9px] text-slate-500 font-mono block mt-0.5">
                      Astuce : Entrez un email contenant 'jean' pour charger un profil test rempli !
                    </span>
                  )}
                </div>

                {showAuthModal === 'register' && (
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-mono uppercase font-bold">Téléphone principal *</label>
                    <input
                      type="text"
                      required
                      value={authPhone}
                      onChange={(e) => setAuthPhone(e.target.value)}
                      placeholder="Ex: +228 90 12 34 56"
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 focus:border-blue-500/50 focus:outline-none placeholder-slate-600"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] text-slate-400 font-mono uppercase font-bold">Mot de passe *</label>
                    {showAuthModal === 'login' && (
                      <button type="button" className="text-[9px] text-slate-500 font-mono hover:text-blue-400 cursor-pointer">
                        Mot de passe oublié ?
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 focus:border-blue-500/50 focus:outline-none placeholder-slate-600"
                  />
                </div>

                {showAuthModal === 'register' && (
                  <div className="space-y-3 pt-1 border-t border-slate-800/60">
                    <span className="text-[10px] text-slate-500 font-mono uppercase font-bold block">Localisation & Adresse</span>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] text-slate-400 font-mono font-medium">Pays</label>
                        <select
                          value={authCountry}
                          onChange={(e) => setAuthCountry(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 focus:outline-none"
                        >
                          <option value="Togo">Togo</option>
                          <option value="Bénin">Bénin</option>
                          <option value="Côte d'Ivoire">Côte d'Ivoire</option>
                          <option value="Sénégal">Sénégal</option>
                          <option value="France">France (Diaspora)</option>
                          <option value="Allemagne">Allemagne (Diaspora)</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] text-slate-400 font-mono font-medium">Ville</label>
                        <input
                          type="text"
                          value={authCity}
                          onChange={(e) => setAuthCity(e.target.value)}
                          placeholder="Ex: Lomé"
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 focus:outline-none placeholder-slate-700"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-400 font-mono font-medium">Adresse physique</label>
                      <input
                        type="text"
                        value={authAddress}
                        onChange={(e) => setAuthAddress(e.target.value)}
                        placeholder="Ex: Quartier Kégué, rue des Oliviers"
                        className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 focus:outline-none placeholder-slate-700"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-500/10 transition-all pt-3.5 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {showAuthModal === 'login' ? (
                    <>
                      <Key className="w-3.5 h-3.5" />
                      Se connecter
                    </>
                  ) : (
                    <>
                      <User className="w-3.5 h-3.5" />
                      Créer mon compte
                    </>
                  )}
                </button>
              </form>

              {/* Bottom Mode Switch toggle */}
              <div className="pt-2 text-center border-t border-slate-800/40">
                {showAuthModal === 'login' ? (
                  <p className="text-[11px] text-slate-400">
                    Pas encore de compte ?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setShowAuthModal('register');
                        setAuthError('');
                      }}
                      className="text-blue-400 hover:underline font-bold cursor-pointer"
                    >
                      Créez-en un ici
                    </button>
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    Vous avez déjà un compte ?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setShowAuthModal('login');
                        setAuthError('');
                      }}
                      className="text-blue-400 hover:underline font-bold cursor-pointer"
                    >
                      Connectez-vous
                    </button>
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AUTO-SUGGESTION UPCOMING PAYMENT TOAST */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            id="upcoming-payment-toast"
            className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:w-96 z-40 bg-slate-900/95 border border-blue-500/30 backdrop-blur-md rounded-2xl shadow-2xl p-4 flex flex-col gap-3 font-sans"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                  <Bell className="w-4 h-4 animate-bounce" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white tracking-wide">
                    Échéance proche dans 3 jours !
                  </h4>
                  <p className="text-[10px] text-blue-400 font-mono">
                    Contrat #CT-{activeToast.subscription.id.substring(0, 8).toUpperCase()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  const key = `monarra_dismissed_toast_${activeToast.subscription.id}_${activeToast.subscription.nextDueDate}`;
                  localStorage.setItem(key, 'true');
                  setActiveToast(null);
                }}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
                title="Ignorer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {activeToast.message}
            </p>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => {
                  const key = `monarra_dismissed_toast_${activeToast.subscription.id}_${activeToast.subscription.nextDueDate}`;
                  localStorage.setItem(key, 'true');
                  setActiveToast(null);
                }}
                className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
              >
                Plus tard
              </button>
              <button
                onClick={() => {
                  setPayingSubscription(activeToast.subscription);
                  setPayingAmount(activeToast.subscription.installmentAmount);
                  const key = `monarra_dismissed_toast_${activeToast.subscription.id}_${activeToast.subscription.nextDueDate}`;
                  localStorage.setItem(key, 'true');
                  setActiveToast(null);
                }}
                className="flex items-center gap-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-1.5 px-3 rounded-lg text-[11px] shadow-md transition-all cursor-pointer"
              >
                <CreditCard className="w-3.5 h-3.5" />
                Régler la tranche
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PWA INSTALLATION POPUP TRIGGER CONTAINER */}
      <InstallPrompt 
        forceShowTrigger={forceShowInstall} 
        onDismissForceTrigger={() => setForceShowInstall(false)} 
      />

      {/* INTERACTIVE QUICK GUIDE MODULE */}
      {showTour && (
        <QuickGuide 
          onClose={() => setShowTour(false)} 
          activeTab={activeTab} 
          setActiveTab={(tab) => handleTabChange(tab as any)} 
        />
      )}

      {/* INCOME PROOF CAPTURE MODAL */}
      <AnimatePresence>
        {showIncomeProof && (
          <IncomeProofCapture
            userProfile={userProfile}
            onSaveProfile={(updated) => {
              setUserProfile(updated);
            }}
            onClose={() => setShowIncomeProof(false)}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
