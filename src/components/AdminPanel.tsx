import React, { useState, useEffect, useRef, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, ShoppingBag, FolderOpen, Users, MessageSquare, 
  Plus, Edit2, Trash2, Tag, ShieldAlert, LogOut, Check, ArrowLeft,
  DollarSign, FileText, Calendar, TrendingUp, Sparkles, Upload, Send,
  User, CheckCheck, HelpCircle, Eye, Shield, Percent, AlertCircle,
  X, List, Grid, CreditCard
} from 'lucide-react';
import { Product, Subscription, UserProfile, ChatMessage } from '../types';

interface AdminPanelProps {
  products: Product[];
  categories: string[];
  subscriptions: Subscription[];
  userProfile: UserProfile;
  onUpdateProducts: (newProducts: Product[]) => void;
  onUpdateCategories: (newCategories: string[]) => void;
  onExit: () => void;
}

export default function AdminPanel({
  products,
  categories,
  subscriptions,
  userProfile,
  onUpdateProducts,
  onUpdateCategories,
  onExit
}: AdminPanelProps) {
  // Login Authentication States
  const [isAuth, setIsAuth] = useState(() => {
    return sessionStorage.getItem('monarra_admin_auth') === 'true';
  });
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Active Admin Tab
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'categories' | 'clients' | 'chats'>('dashboard');

  // Products CRUD form states
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodForm, setProdForm] = useState({
    id: '',
    name: '',
    category: '',
    price: 0,
    discount: 0,
    insuranceRate: 1.0,
    image: '',
    description: '',
    specs: [] as string[]
  });
  const [newSpecInput, setNewSpecInput] = useState('');
  const [productSearch, setProductSearch] = useState('');

  // Categories form states
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryIndex, setEditingCategoryIndex] = useState<number | null>(null);
  const [editingCategoryValue, setEditingCategoryValue] = useState('');

  // Chat message management states
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [replyInputText, setReplyInputText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Clients list search
  const [clientSearch, setClientSearch] = useState('');

  // Interactive Table Action States & Modals
  const [productViewMode, setProductViewMode] = useState<'table' | 'grid'>('table');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedClient, setSelectedClient] = useState<any | null>(null);
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);

  // Load chat history from the same local storage key used by DirectChat
  useEffect(() => {
    if (isAuth) {
      const loadMessages = () => {
        const saved = localStorage.getItem('monarra_chat_messages');
        if (saved) {
          try {
            setChatMessages(JSON.parse(saved));
          } catch (e) {
            console.error(e);
          }
        }
      };
      loadMessages();
      // Poll chat messages to allow real-time simulator conversation!
      const interval = setInterval(loadMessages, 1500);
      return () => clearInterval(interval);
    }
  }, [isAuth]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, activeTab]);

  // Handle Admin Login submission
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (usernameInput === 'admin' && passwordInput === 'admin123') {
      sessionStorage.setItem('monarra_admin_auth', 'true');
      setIsAuth(true);
      setLoginError(null);
    } else {
      setLoginError('Identifiant ou mot de passe incorrect. Astuce : admin / admin123');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('monarra_admin_auth');
    setIsAuth(false);
  };

  // --- CRUD Category Handlers ---
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    if (categories.includes(trimmed)) {
      alert('Cette catégorie existe déjà !');
      return;
    }
    const updated = [...categories, trimmed];
    onUpdateCategories(updated);
    setNewCategoryName('');
  };

  const handleDeleteCategory = (catName: string) => {
    if (catName === 'Tous') {
      alert('Impossible de supprimer la catégorie système "Tous" !');
      return;
    }
    const productCount = products.filter(p => p.category === catName).length;
    if (productCount > 0) {
      if (!confirm(`Attention : ${productCount} produit(s) appartiennent actuellement à la catégorie "${catName}". Voulez-vous vraiment la supprimer ? Les produits perdront leur catégorie.`)) {
        return;
      }
    }
    const updated = categories.filter(c => c !== catName);
    onUpdateCategories(updated);
    
    // Reset product category to default system category if deleted
    if (productCount > 0) {
      const updatedProducts = products.map(p => p.category === catName ? { ...p, category: 'Maison' } : p);
      onUpdateProducts(updatedProducts);
    }
  };

  const handleStartEditCategory = (index: number, val: string) => {
    setEditingCategoryIndex(index);
    setEditingCategoryValue(val);
  };

  const handleSaveEditCategory = (index: number) => {
    const trimmed = editingCategoryValue.trim();
    if (!trimmed || trimmed === 'Tous') return;
    const oldVal = categories[index];
    
    const updated = [...categories];
    updated[index] = trimmed;
    onUpdateCategories(updated);

    // Update products belonging to old category
    const updatedProducts = products.map(p => p.category === oldVal ? { ...p, category: trimmed } : p);
    onUpdateProducts(updatedProducts);

    setEditingCategoryIndex(null);
    setEditingCategoryValue('');
  };

  // --- CRUD Product Handlers ---
  const handleOpenProductModal = (productToEdit: Product | null = null) => {
    if (productToEdit) {
      setEditingProduct(productToEdit);
      setProdForm({
        id: productToEdit.id,
        name: productToEdit.name,
        category: productToEdit.category,
        price: productToEdit.price,
        discount: productToEdit.discount || 0,
        insuranceRate: productToEdit.insuranceRate || 1.0,
        image: productToEdit.image,
        description: productToEdit.description,
        specs: [...productToEdit.specs]
      });
    } else {
      setEditingProduct(null);
      setProdForm({
        id: `prod-${Date.now()}`,
        name: '',
        category: categories.find(c => c !== 'Tous') || 'Maison',
        price: 150000,
        discount: 0,
        insuranceRate: 1.5,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
        description: '',
        specs: []
      });
    }
    setNewSpecInput('');
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name.trim() || !prodForm.description.trim()) {
      alert('Veuillez remplir le nom et la description du produit.');
      return;
    }

    const savedProd: Product = {
      id: prodForm.id,
      name: prodForm.name.trim(),
      category: prodForm.category,
      price: Number(prodForm.price),
      discount: Number(prodForm.discount),
      insuranceRate: Number(prodForm.insuranceRate),
      image: prodForm.image,
      description: prodForm.description.trim(),
      specs: prodForm.specs
    };

    let updatedProductsList: Product[] = [];
    if (editingProduct) {
      // Edit
      updatedProductsList = products.map(p => p.id === editingProduct.id ? savedProd : p);
    } else {
      // Create new
      updatedProductsList = [savedProd, ...products];
    }

    onUpdateProducts(updatedProductsList);
    setIsProductModalOpen(false);
    setEditingProduct(null);
  };

  const handleDeleteProduct = (productId: string) => {
    if (confirm('Voulez-vous vraiment supprimer ce produit de la plateforme ?')) {
      const updated = products.filter(p => p.id !== productId);
      onUpdateProducts(updated);
    }
  };

  const handleAddSpec = () => {
    const spec = newSpecInput.trim();
    if (!spec) return;
    if (prodForm.specs.includes(spec)) return;
    setProdForm(prev => ({
      ...prev,
      specs: [...prev.specs, spec]
    }));
    setNewSpecInput('');
  };

  const handleRemoveSpec = (index: number) => {
    setProdForm(prev => ({
      ...prev,
      specs: prev.specs.filter((_, i) => i !== index)
    }));
  };

  const handleProductImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setProdForm(prev => ({
        ...prev,
        image: reader.result as string
      }));
    };
    reader.readAsDataURL(file);
  };

  // --- CRUD Chats Handlers ---
  const handleSendAdminReply = (e: React.FormEvent) => {
    e.preventDefault();
    const text = replyInputText.trim();
    if (!text) return;

    const newReply: ChatMessage = {
      id: `admin-reply-${Date.now()}`,
      sender: 'admin',
      text: text,
      timestamp: new Date().toISOString(),
      status: 'synced'
    };

    const updated = [...chatMessages, newReply];
    setChatMessages(updated);
    localStorage.setItem('monarra_chat_messages', JSON.stringify(updated));
    setReplyInputText('');

    // Clear user's unread counter on admin reply
    localStorage.setItem('monarra_chat_unread_count', '0');
  };

  const handleClearChatHistory = () => {
    if (confirm('Voulez-vous vraiment vider l\'historique de discussion ?')) {
      const cleared: ChatMessage[] = [
        {
          id: 'welcome-1',
          sender: 'admin',
          text: `Bonjour ${userProfile.firstname} ! 👋 Je suis Koffi, votre gestionnaire de compte MonArra dédié.`,
          timestamp: new Date().toISOString(),
          status: 'synced'
        }
      ];
      setChatMessages(cleared);
      localStorage.setItem('monarra_chat_messages', JSON.stringify(cleared));
    }
  };

  // --- Dashboard Statistics Calculation ---
  const activeContracts = subscriptions.filter(s => s.status === 'active');
  const completedContracts = subscriptions.filter(s => s.status === 'completed');
  
  // Total transaction value
  const totalSubscribedVolume = subscriptions.reduce((sum, s) => sum + s.price, 0);
  
  // Total paid by users
  const totalReceivedFunds = subscriptions.reduce((sum, s) => {
    const paidSum = s.paymentsHistory
      .filter(p => p.status === 'success')
      .reduce((pSum, p) => pSum + p.amount, 0);
    return sum + paidSum;
  }, 0);

  const outstandingFunds = totalSubscribedVolume - totalReceivedFunds;

  // Active unique clients (we simulate listing the active logged profile plus custom client mock counts)
  const clientProfilesList = [
    {
      id: 'client-active',
      name: `${userProfile.firstname} ${userProfile.name}`,
      email: userProfile.email,
      phone: userProfile.phone,
      country: userProfile.country,
      city: userProfile.city,
      address: userProfile.address,
      contractsCount: subscriptions.length,
      isDiaspora: subscriptions.some(s => s.recipientName)
    },
    {
      id: 'client-mock-1',
      name: 'Amavi Lawson',
      email: 'amavi.lawson@yahoo.fr',
      phone: '+228 91 23 45 67',
      country: 'Togo',
      city: 'Lomé',
      address: 'Quartier Adidogomé',
      contractsCount: 2,
      isDiaspora: false
    },
    {
      id: 'client-mock-2',
      name: 'Koffi Ananou (Diaspora France)',
      email: 'koffi.ananou@gmail.com',
      phone: '+33 6 12 34 56 78',
      country: 'France',
      city: 'Paris',
      address: '15 Rue de la Paix',
      contractsCount: 1,
      isDiaspora: true
    }
  ];

  // Filter clients list
  const filteredClients = clientProfilesList.filter(cli => {
    const term = clientSearch.toLowerCase();
    return cli.name.toLowerCase().includes(term) || 
           cli.email.toLowerCase().includes(term) || 
           cli.phone.includes(term) || 
           cli.city.toLowerCase().includes(term);
  });

  // Filtered Products
  const filteredProductsList = products.filter(p => {
    const term = productSearch.toLowerCase();
    return p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term);
  });

  // Login view
  if (!isAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 font-sans selection:bg-blue-500/20">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/5 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/5 rounded-full blur-[150px] pointer-events-none" />

        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl relative text-left"
        >
          {/* Header */}
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 mx-auto mb-3 flex items-center justify-center">
              <img src="/logo.jpg" alt="MonArra Logo" className="w-full h-full object-cover" />
            </div>
            <span className="text-[10px] font-mono font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-md uppercase tracking-wider">
              Administration Portal
            </span>
            <h2 className="text-xl font-bold font-display text-white mt-2">Connectez-vous à MonArra</h2>
            <p className="text-xs text-slate-400 mt-1">Saisissez vos identifiants d'administration pour continuer.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Identifiant</label>
              <input
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="Ex: admin"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition-colors"
                required
              />
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Mot de passe</label>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Ex: admin123"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition-colors"
                required
              />
            </div>

            {loginError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <p className="text-[11px] text-rose-300 leading-normal">{loginError}</p>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all shadow-lg shadow-blue-500/10 cursor-pointer"
            >
              Se connecter en tant qu'Admin
            </button>
          </form>

          {/* Helper Login details box */}
          <div className="mt-4 p-2.5 bg-slate-950/50 border border-slate-800/80 rounded-xl text-[10px] text-slate-400 font-mono flex items-center justify-between">
            <span>Test login: <strong className="text-white">admin</strong></span>
            <span>Test pass: <strong className="text-white">admin123</strong></span>
          </div>

          <div className="border-t border-slate-800/80 mt-5 pt-4 text-center">
            <button
              onClick={onExit}
              className="text-xs text-slate-400 hover:text-white transition-all flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Retourner à l'Espace Client
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans overflow-hidden">
      {/* Decorative gradients */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-blue-600/5 rounded-full blur-[150px] pointer-events-none z-0" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-indigo-600/5 rounded-full blur-[150px] pointer-events-none z-0" />

      {/* ADMIN SIDEBAR */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800/80 hidden md:flex flex-col flex-shrink-0 z-10 relative">
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800/80 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex-shrink-0">
            <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover" />
          </div>
          <div className="text-left">
            <h2 className="text-sm font-extrabold text-white font-display">MonArra Admin</h2>
            <span className="text-[9px] font-mono text-emerald-400">Mode Simulateur Activé</span>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 p-3 space-y-1.5">
          {[
            { id: 'dashboard', label: 'Tableau de Bord', icon: LayoutDashboard },
            { id: 'products', label: 'Gestion Produits', icon: ShoppingBag },
            { id: 'categories', label: 'Gestion Catégories', icon: FolderOpen },
            { id: 'clients', label: 'Gestion Clients', icon: Users },
            { id: 'chats', label: 'Discussion SAV / Chat', icon: MessageSquare, badge: chatMessages.length > 0 ? chatMessages.filter(m => m.sender === 'user').length : 0 }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="bg-rose-500 text-slate-950 font-sans font-bold text-[9px] px-1.5 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-800/80 space-y-2">
          <button
            onClick={onExit}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-blue-400" />
            <span>Espace Client</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/5 transition-all cursor-pointer text-left"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER & CONTENT CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* MOBILE ADMIN TOP NAVIGATION BAR */}
        <header className="md:hidden bg-slate-900 border-b border-slate-800/80 p-3.5 flex items-center justify-between flex-shrink-0 z-10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg overflow-hidden border border-slate-800 bg-slate-950 flex-shrink-0">
              <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-xs font-extrabold text-white">MonArra Admin</h1>
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={onExit}
              className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-blue-400" />
              <span>Client</span>
            </button>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-rose-400 hover:text-white text-[10px] font-bold cursor-pointer"
              title="Déconnexion"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* MOBILE TAB BAR GRID */}
        <nav className="md:hidden grid grid-cols-5 bg-slate-950 border-b border-slate-900 p-1 flex-shrink-0 z-10">
          {[
            { id: 'dashboard', label: 'Dash', icon: LayoutDashboard },
            { id: 'products', label: 'Prod', icon: ShoppingBag },
            { id: 'categories', label: 'Cat', icon: FolderOpen },
            { id: 'clients', label: 'Clients', icon: Users },
            { id: 'chats', label: 'Chats', icon: MessageSquare }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`py-2 rounded-xl text-[9px] font-bold flex flex-col items-center gap-0.5 cursor-pointer ${
                  isActive ? 'bg-blue-600/15 text-blue-400' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* MAIN WORKING CONTENT AREA */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6 text-left relative z-10">
          
          {/* TAB 1: DASHBOARD VIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Heading */}
              <div>
                <h3 className="text-xl font-bold font-display text-white flex items-center gap-2">
                  <LayoutDashboard className="w-5 h-5 text-blue-400" />
                  Tableau de Bord Administratif
                </h3>
                <p className="text-xs text-slate-400 mt-1">Surveillez l'activité des micro-crédits, gérez les dossiers d'équipements et encaissez les versements.</p>
              </div>

              {/* Grid 4 Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 flex-shrink-0">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Produits Plateforme</span>
                    <p className="text-lg font-extrabold text-white font-display mt-0.5">{products.length}</p>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Clients Actifs</span>
                    <p className="text-lg font-extrabold text-white font-display mt-0.5">{clientProfilesList.length}</p>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Dossiers Financés</span>
                    <p className="text-lg font-extrabold text-white font-display mt-0.5">{subscriptions.length}</p>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 flex-shrink-0">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Fonds Récupérés</span>
                    <p className="text-lg font-extrabold text-white font-display mt-0.5">{totalReceivedFunds.toLocaleString()} F</p>
                  </div>
                </div>

              </div>

              {/* Financial Progress & Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Financial overview details */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Volume de Financement</h4>
                  <div className="space-y-4 pt-1">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">Total financé sous réserve de propriété :</span>
                        <span className="text-white font-bold">{totalSubscribedVolume.toLocaleString()} FCFA</span>
                      </div>
                      <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden p-[1px] border border-slate-800">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-emerald-400 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${totalSubscribedVolume > 0 ? (totalReceivedFunds / totalSubscribedVolume) * 100 : 0}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1.5">
                        <span>Reçu : {totalReceivedFunds.toLocaleString()} F ({(totalSubscribedVolume > 0 ? Math.round((totalReceivedFunds / totalSubscribedVolume) * 100) : 0)}%)</span>
                        <span>Restant : {outstandingFunds.toLocaleString()} F</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-800/80 pt-4 text-xs">
                      <div>
                        <p className="text-slate-500 font-mono text-[10px] uppercase">Contrats en cours de versement</p>
                        <p className="text-white font-bold mt-1 text-base">{activeContracts.length} contrat(s) actif(s)</p>
                      </div>
                      <div>
                        <p className="text-slate-500 font-mono text-[10px] uppercase">Contrats soldés (Propriété transférée)</p>
                        <p className="text-emerald-400 font-bold mt-1 text-base">{completedContracts.length} contrat(s)</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Diaspora Partner Badge / Structure details */}
                <div className="bg-gradient-to-b from-blue-950/20 to-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-emerald-400" />
                      Partenariat YELKOD
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed mt-2">
                      La structure partenaire <strong className="text-white">YELKOD</strong> à Lomé assure l'acquisition directe, le stockage sécurisé, la livraison et le service après-vente des équipements.
                    </p>
                  </div>
                  <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl text-[10px] font-mono text-slate-400 space-y-1 mt-4">
                    <p>Statut technique : <span className="text-emerald-400 font-bold">Connecté</span></p>
                    <p>Lieu SAV : <span className="text-white">Quartier Dékon, Lomé</span></p>
                    <p>Garantie moyenne : <span className="text-white">24 Mois constructeur</span></p>
                  </div>
                </div>

              </div>

              {/* Active Contracts Quick List */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Dossiers Récents en Cours</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-950 text-slate-500 font-mono text-[10px] uppercase tracking-wider border-b border-slate-800/80">
                      <tr>
                        <th className="py-2 px-3">Référence</th>
                        <th className="py-2 px-3">Client</th>
                        <th className="py-2 px-3">Équipement</th>
                        <th className="py-2 px-3">Total Financement</th>
                        <th className="py-2 px-3">Fréquence</th>
                        <th className="py-2 px-3">Échéance</th>
                        <th className="py-2 px-3">Statut</th>
                        <th className="py-2 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40">
                      {subscriptions.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-8 text-center text-slate-500">Aucun contrat souscrit pour le moment.</td>
                        </tr>
                      ) : (
                        subscriptions.map((sub) => (
                          <tr key={sub.id} className="hover:bg-slate-950/20 transition-all">
                            <td className="py-3 px-3 font-mono text-[11px] text-slate-400 font-bold">#CT-{sub.id.substring(4, 10).toUpperCase()}</td>
                            <td className="py-3 px-3">
                              <p className="font-bold text-white">{userProfile.firstname} {userProfile.name}</p>
                              {sub.recipientName && (
                                <span className="text-[9px] bg-blue-500/10 border border-blue-500/20 text-blue-400 px-1 py-0.5 rounded">
                                  Bénéficiaire : {sub.recipientName}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2">
                                <img src={sub.productImage} alt={sub.productName} className="w-8 h-8 rounded-lg object-cover border border-slate-800" />
                                <span className="font-semibold text-slate-200">{sub.productName}</span>
                              </div>
                            </td>
                            <td className="py-3 px-3 font-mono text-white font-bold">{sub.price.toLocaleString()} F</td>
                            <td className="py-3 px-3 font-mono text-slate-400">{sub.frequency === 'monthly' ? 'Mensuel' : 'Hebdo'}</td>
                            <td className="py-3 px-3 text-slate-400">{sub.installmentsPaidCount} / {sub.totalInstallmentsCount} réglées</td>
                            <td className="py-3 px-3">
                              {sub.status === 'completed' ? (
                                <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold px-2 py-1 rounded-xl">Soldé</span>
                              ) : (
                                <span className="text-[10px] bg-blue-500/10 border border-blue-500/20 text-blue-400 font-bold px-2 py-1 rounded-xl">Actif</span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button
                                onClick={() => setSelectedSubscription(sub)}
                                className="inline-flex items-center gap-1.5 bg-slate-950 hover:bg-blue-500/15 border border-slate-800 text-slate-300 hover:text-blue-400 px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-blue-400" />
                                Détails
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: PRODUCTS LIST / CRUD */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              {/* Heading */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-xl font-bold font-display text-white flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-blue-400" />
                    Gestion du Catalogue Produits
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Ajoutez de nouveaux équipements, modifiez les tarifs, configurez des réductions (promotions) et les taux d'assurance.</p>
                </div>
                <button
                  onClick={() => handleOpenProductModal()}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter un Équipement
                </button>
              </div>

              {/* Filters Bar & Toggle view mode */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-center gap-3">
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Rechercher par nom ou catégorie..."
                  className="w-full md:flex-1 bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50"
                />
                
                <div className="flex items-center gap-3 self-end md:self-auto flex-shrink-0">
                  <div className="bg-slate-950 border border-slate-800 p-1 rounded-xl flex gap-1">
                    <button
                      onClick={() => setProductViewMode('table')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        productViewMode === 'table' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" />
                      Tableau
                    </button>
                    <button
                      onClick={() => setProductViewMode('grid')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        productViewMode === 'grid' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Grid className="w-3.5 h-3.5" />
                      Grille
                    </button>
                  </div>
                  <div className="text-xs text-slate-400 font-mono">
                    <span>Total : <strong>{filteredProductsList.length}</strong> produit(s)</span>
                  </div>
                </div>
              </div>

              {/* PRODUCTS DATA VIEW */}
              {productViewMode === 'table' ? (
                /* Interactive Products Table */
                <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-md shadow-xl">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-950 text-slate-400 font-mono text-[10px] uppercase tracking-wider border-b border-slate-800">
                      <tr>
                        <th className="py-3 px-4">Équipement</th>
                        <th className="py-3 px-4">Catégorie</th>
                        <th className="py-3 px-4">Prix de Base</th>
                        <th className="py-3 px-4">Réduction</th>
                        <th className="py-3 px-4">Prix Effectif</th>
                        <th className="py-3 px-4">Taux Assurance</th>
                        <th className="py-3 px-4">Spécifications</th>
                        <th className="py-3 px-4 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredProductsList.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-12 text-center text-slate-500 font-medium">
                            Aucun équipement trouvé correspondant à votre recherche.
                          </td>
                        </tr>
                      ) : (
                        filteredProductsList.map((prod) => {
                          const hasDiscount = prod.discount > 0;
                          const discountedPrice = hasDiscount ? prod.price * (1 - prod.discount / 100) : prod.price;
                          return (
                            <tr key={prod.id} className="hover:bg-slate-900/40 transition-all group">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3">
                                  <img 
                                    src={prod.image} 
                                    alt={prod.name} 
                                    className="w-10 h-10 rounded-xl object-cover border border-slate-850 shadow-md flex-shrink-0 group-hover:scale-105 transition-transform" 
                                    referrerPolicy="no-referrer"
                                  />
                                  <div className="max-w-xs">
                                    <p className="font-bold text-white group-hover:text-blue-400 transition-colors">{prod.name}</p>
                                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{prod.description}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <span className="inline-block text-[10px] font-medium bg-slate-950 text-blue-400 border border-blue-500/10 px-2 py-0.5 rounded-lg">
                                  {prod.category}
                                </span>
                              </td>
                              <td className="py-3 px-4 font-mono font-semibold text-slate-300">
                                {prod.price.toLocaleString()} F
                              </td>
                              <td className="py-3 px-4">
                                {hasDiscount ? (
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded-md">
                                    -{prod.discount}%
                                  </span>
                                ) : (
                                  <span className="text-slate-600 font-mono">-</span>
                                )}
                              </td>
                              <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                                {discountedPrice.toLocaleString()} F
                              </td>
                              <td className="py-3 px-4 font-mono text-slate-400">
                                {prod.insuranceRate}%
                              </td>
                              <td className="py-3 px-4">
                                <span className="text-[10px] font-mono bg-slate-950 text-slate-400 border border-slate-800 px-2 py-0.5 rounded-md">
                                  {prod.specs.length} spec(s)
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    onClick={() => setSelectedProduct(prod)}
                                    className="p-1.5 rounded-lg bg-slate-950 hover:bg-blue-500/15 border border-slate-800 text-slate-400 hover:text-blue-400 transition-all cursor-pointer flex items-center justify-center"
                                    title="Voir les détails"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-blue-400" />
                                  </button>
                                  <button
                                    onClick={() => handleOpenProductModal(prod)}
                                    className="p-1.5 rounded-lg bg-slate-950 hover:bg-amber-500/15 border border-slate-800 text-slate-400 hover:text-amber-400 transition-all cursor-pointer flex items-center justify-center"
                                    title="Modifier"
                                  >
                                    <Edit2 className="w-3.5 h-3.5 text-amber-400" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteProduct(prod.id)}
                                    className="p-1.5 rounded-lg bg-slate-950 hover:bg-rose-500/15 border border-slate-800 text-slate-400 hover:text-rose-400 transition-all cursor-pointer flex items-center justify-center"
                                    title="Supprimer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                /* Original Products Grid View */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProductsList.map((prod) => {
                    const hasDiscount = prod.discount > 0;
                    const discountedPrice = hasDiscount ? prod.price * (1 - prod.discount / 100) : prod.price;

                    return (
                      <div 
                        key={prod.id} 
                        className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-slate-700 transition-all group"
                      >
                        <div className="relative">
                          <img 
                            src={prod.image} 
                            alt={prod.name} 
                            className="w-full h-40 object-cover border-b border-slate-800"
                            referrerPolicy="no-referrer"
                          />
                          {/* Promo / Discount Badge */}
                          {hasDiscount && (
                            <span className="absolute top-2 right-2 bg-rose-500 text-slate-950 text-[10px] font-black font-mono px-2 py-0.5 rounded-md flex items-center gap-0.5 shadow-md">
                              <Percent className="w-3 h-3" />
                              PROMO -{prod.discount}%
                            </span>
                          )}
                          <span className="absolute bottom-2 left-2 bg-slate-950/80 backdrop-blur-md text-[9px] font-mono font-bold text-blue-400 px-2 py-0.5 rounded">
                            {prod.category}
                          </span>
                        </div>

                        {/* Content */}
                        <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                          <div>
                            <h4 className="text-sm font-bold text-white group-hover:text-blue-400 transition-all">{prod.name}</h4>
                            <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{prod.description}</p>
                            
                            {/* Price detail */}
                            <div className="mt-3 flex items-baseline gap-2">
                              {hasDiscount ? (
                                <>
                                  <span className="text-sm font-black text-rose-400">{discountedPrice.toLocaleString()} FCFA</span>
                                  <span className="text-[10px] text-slate-500 line-through">{prod.price.toLocaleString()} F</span>
                                </>
                              ) : (
                                <span className="text-sm font-black text-white">{prod.price.toLocaleString()} FCFA</span>
                              )}
                            </div>
                          </div>

                          {/* Details parameters */}
                          <div className="border-t border-slate-800/85 pt-3 space-y-1.5">
                            <p className="text-[10px] text-slate-400 flex justify-between font-mono">
                              <span>Taux d'assurance :</span>
                              <span className="text-white font-bold">{prod.insuranceRate}% / versement</span>
                            </p>
                            <div className="text-[9px] text-slate-500 font-mono flex flex-wrap gap-1">
                              {prod.specs.map((sp, sIdx) => (
                                <span key={sIdx} className="bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800/80">{sp}</span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="p-3 bg-slate-950 border-t border-slate-800/80 flex items-center gap-2">
                          <button
                            onClick={() => setSelectedProduct(prod)}
                            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
                            title="Voir les détails"
                          >
                            <Eye className="w-4 h-4 text-blue-400" />
                          </button>
                          <button
                            onClick={() => handleOpenProductModal(prod)}
                            className="flex-1 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 hover:text-white transition-all text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3 text-amber-400" />
                            Modifier
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/20 text-slate-500 hover:text-rose-400 transition-all cursor-pointer"
                            title="Supprimer le produit"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          )}

          {/* TAB 3: CATEGORIES LIST */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              {/* Heading */}
              <div>
                <h3 className="text-xl font-bold font-display text-white flex items-center gap-2">
                  <FolderOpen className="w-5 h-5 text-blue-400" />
                  Gestion des Catégories de Produits
                </h3>
                <p className="text-xs text-slate-400 mt-1">Ajoutez ou modifiez les catégories d'équipements pour faciliter la navigation des clients.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Add Category Form */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 h-fit">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono mb-4 flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-blue-400" />
                    Nouvelle Catégorie
                  </h4>
                  <form onSubmit={handleAddCategory} className="space-y-3.5">
                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase block mb-1">Nom de la catégorie</label>
                      <input
                        type="text"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="Ex: Domotique"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all cursor-pointer"
                    >
                      Ajouter au Système
                    </button>
                  </form>
                </div>

                {/* Categories List Column */}
                <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center justify-between">
                    <span>Catégories Enregistrées</span>
                    <span className="text-[10px] text-slate-500 font-mono">Nombre : {categories.length}</span>
                  </h4>
                  
                  <div className="divide-y divide-slate-800/60 max-h-[400px] overflow-y-auto pr-2">
                    {categories.map((cat, idx) => {
                      const count = products.filter(p => p.category === cat).length;
                      const isEditing = editingCategoryIndex === idx;

                      return (
                        <div key={idx} className="py-3 flex items-center justify-between gap-3 text-xs">
                          {isEditing ? (
                            <div className="flex-1 flex gap-2">
                              <input
                                type="text"
                                value={editingCategoryValue}
                                onChange={(e) => setEditingCategoryValue(e.target.value)}
                                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl py-1 px-3 text-xs text-white"
                                required
                              />
                              <button
                                onClick={() => handleSaveEditCategory(idx)}
                                className="p-1 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] cursor-pointer"
                              >
                                Enregistrer
                              </button>
                              <button
                                onClick={() => setEditingCategoryIndex(null)}
                                className="p-1 px-2 rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-400 text-[10px] cursor-pointer"
                              >
                                Annuler
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="text-left">
                                <p className="font-bold text-white flex items-center gap-1.5">
                                  <Tag className="w-3.5 h-3.5 text-blue-400" />
                                  {cat}
                                </p>
                                <p className="text-[10px] text-slate-500 font-mono mt-0.5">{count} produit(s) associé(s)</p>
                              </div>

                              {cat !== 'Tous' && (
                                <div className="flex gap-1.5">
                                  <button
                                    onClick={() => handleStartEditCategory(idx, cat)}
                                    className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
                                    title="Renommer la catégorie"
                                  >
                                    <Edit2 className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCategory(cat)}
                                    className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
                                    title="Supprimer la catégorie"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 4: CLIENTS LIST */}
          {activeTab === 'clients' && (
            <div className="space-y-6">
              {/* Heading */}
              <div>
                <h3 className="text-xl font-bold font-display text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-400" />
                  Gestion des Clients & Dossiers Actifs
                </h3>
                <p className="text-xs text-slate-400 mt-1">Consultez les informations de facturation, les coordonnées locales / diaspora, et l'historique des contrats.</p>
              </div>

              {/* Filters */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  placeholder="Filtrer par nom, email, téléphone, ville..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50"
                />
              </div>

              {/* Clients Table Layout */}
              <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-md shadow-xl">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-950 text-slate-400 font-mono text-[10px] uppercase tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Client</th>
                      <th className="py-3 px-4">Localisation</th>
                      <th className="py-3 px-4">Profil de Résidence</th>
                      <th className="py-3 px-4">Dossiers de Financement</th>
                      <th className="py-3 px-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredClients.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-500 font-medium">
                          Aucun client trouvé correspondant à votre recherche.
                        </td>
                      </tr>
                    ) : (
                      filteredClients.map((cli) => (
                        <tr key={cli.id} className="hover:bg-slate-900/40 transition-all group">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                                {cli.name[0]}
                              </div>
                              <div>
                                <h5 className="font-bold text-white flex items-center gap-1.5">
                                  {cli.name}
                                  {cli.id === 'client-active' && (
                                    <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded uppercase font-mono font-bold">Connecté</span>
                                  )}
                                </h5>
                                <p className="text-[10px] text-slate-400 mt-0.5 font-mono">{cli.email} • {cli.phone}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-slate-200">{cli.city}, {cli.country}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">{cli.address}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            {cli.isDiaspora ? (
                              <span className="inline-block text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-lg">
                                Diaspora (Togo)
                              </span>
                            ) : (
                              <span className="inline-block text-[10px] font-bold bg-slate-950 text-slate-400 border border-slate-850 px-2 py-0.5 rounded-lg">
                                Résident Local
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-block text-[11px] font-bold font-mono text-white bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-xl">
                              {cli.contractsCount} dossier(s)
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-center">
                              <button
                                onClick={() => setSelectedClient(cli)}
                                className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-blue-500/15 border border-slate-800 text-slate-400 hover:text-blue-400 transition-all cursor-pointer flex items-center gap-1.5 text-[11px] font-semibold"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Détails & Contrats
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* TAB 5: SAV CHAT MODERATION */}
          {activeTab === 'chats' && (
            <div className="space-y-6">
              {/* Heading */}
              <div>
                <h3 className="text-xl font-bold font-display text-white flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-blue-400" />
                  Console SAV - Répondre aux Clients
                </h3>
                <p className="text-xs text-slate-400 mt-1">Incarnez <strong className="text-white">Koffi</strong> (le gestionnaire de compte) et répondez directement aux messages envoyés par les utilisateurs.</p>
              </div>

              {/* Chat Interface Sim */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Conversations column */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 h-fit">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Discussions Actives</h4>
                  
                  {/* Active client chat item */}
                  <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-between text-left cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-slate-950 flex items-center justify-center text-white font-bold text-xs">
                        {userProfile.firstname ? userProfile.firstname[0] : 'U'}
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-white">{userProfile.firstname} {userProfile.name}</h5>
                        <p className="text-[10px] text-slate-400 truncate max-w-[120px]">
                          {chatMessages.length > 0 ? chatMessages[chatMessages.length - 1].text || 'Fichier joint' : 'Aucun message'}
                        </p>
                      </div>
                    </div>
                    {chatMessages.filter(m => m.sender === 'user').length > 0 && (
                      <span className="bg-rose-500 text-slate-950 text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                        {chatMessages.filter(m => m.sender === 'user').length}
                      </span>
                    )}
                  </div>

                  <div className="p-3 bg-slate-950/40 border border-slate-900 text-slate-500 rounded-xl text-left text-[11px] font-mono">
                    <p className="italic">Notes : Ce panneau est relié au localstorage de l'application. Écrivez un message ici, et le client le recevra instantanément dans son onglet SAV !</p>
                  </div>
                </div>

                {/* Direct Message Feed */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col overflow-hidden h-[450px]">
                  {/* Chat top header */}
                  <div className="p-3.5 bg-slate-950 border-b border-slate-800/80 flex justify-between items-center">
                    <div className="text-left">
                      <h4 className="text-xs font-bold text-white">Discussion avec {userProfile.firstname}</h4>
                      <p className="text-[9px] text-slate-500 font-mono">Simulateur MonArra • Koffi est en ligne</p>
                    </div>
                    <button
                      onClick={handleClearChatHistory}
                      className="text-[10px] text-rose-400 hover:text-rose-300 transition-all font-semibold cursor-pointer"
                    >
                      Effacer l'historique
                    </button>
                  </div>

                  {/* Message feed body scrollable */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-950/30">
                    {chatMessages.map((msg) => {
                      const isAdmin = msg.sender === 'admin';
                      return (
                        <div key={msg.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'} text-left`}>
                          <div className={`p-2.5 rounded-xl text-xs max-w-[80%] ${
                            isAdmin 
                              ? 'bg-blue-600 text-white rounded-tr-none' 
                              : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none'
                          }`}>
                            <p className="leading-relaxed">{msg.text}</p>
                            
                            {/* Attachments if any */}
                            {msg.fileUrl && (
                              <div className="mt-2 p-1.5 bg-slate-950 border border-slate-800 rounded-lg">
                                {msg.fileType === 'image' ? (
                                  <img src={msg.fileUrl} className="max-h-24 rounded object-cover mx-auto" />
                                ) : (
                                  <p className="text-[10px] text-blue-400 truncate font-mono">{msg.fileName}</p>
                                )}
                              </div>
                            )}

                            <span className="text-[8px] text-slate-500 font-mono mt-1 block text-right">
                              {isAdmin ? 'Vous (Koffi)' : userProfile.firstname} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Footer message submission */}
                  <form onSubmit={handleSendAdminReply} className="p-3 bg-slate-900 border-t border-slate-800 flex gap-2">
                    <input
                      type="text"
                      value={replyInputText}
                      onChange={(e) => setReplyInputText(e.target.value)}
                      placeholder="Répondre en tant que Koffi (SAV)..."
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50"
                      required
                    />
                    <button
                      type="submit"
                      className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>

              </div>

            </div>
          )}

        </main>
      </div>

      {/* MODAL FORM FOR ADDING / EDITING PRODUCTS */}
      <AnimatePresence>
        {isProductModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 md:p-8 relative text-left space-y-4 my-8"
            >
              <h3 className="text-base font-bold font-display text-white">
                {editingProduct ? 'Modifier l\'Équipement' : 'Ajouter un Nouvel Équipement'}
              </h3>
              
              <form onSubmit={handleSaveProduct} className="space-y-4">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Nom de l'équipement</label>
                    <input
                      type="text"
                      value={prodForm.name}
                      onChange={(e) => setProdForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Ex: Réfrigérateur Connecté"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-blue-500/50"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">Catégorie</label>
                    <select
                      value={prodForm.category}
                      onChange={(e) => setProdForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-blue-500/50"
                    >
                      {categories.filter(c => c !== 'Tous').map((cat, idx) => (
                        <option key={idx} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] font-mono text-slate-400 uppercase block mb-1">Prix Catalogue (FCFA)</label>
                    <input
                      type="number"
                      value={prodForm.price}
                      onChange={(e) => setProdForm(prev => ({ ...prev, price: Number(e.target.value) }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-blue-500/50"
                      min={1000}
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-slate-400 uppercase block mb-1">Réduction (%)</label>
                    <input
                      type="number"
                      value={prodForm.discount}
                      onChange={(e) => setProdForm(prev => ({ ...prev, discount: Number(e.target.value) }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-blue-500/50"
                      min={0}
                      max={100}
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-slate-400 uppercase block mb-1">Taux Assurance (%)</label>
                    <input
                      type="number"
                      value={prodForm.insuranceRate}
                      onChange={(e) => setProdForm(prev => ({ ...prev, insuranceRate: Number(e.target.value) }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-blue-500/50"
                      step={0.1}
                      min={0}
                    />
                  </div>
                </div>

                {/* Image upload / Image text link */}
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-slate-400 uppercase block mb-1">Photo du produit</label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={prodForm.image}
                      onChange={(e) => setProdForm(prev => ({ ...prev, image: e.target.value }))}
                      placeholder="Lien/URL de la photo"
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-blue-500/50"
                    />
                    <div className="relative">
                      <input
                        type="file"
                        id="prod-img-upload"
                        onChange={handleProductImageUpload}
                        accept="image/*"
                        className="hidden"
                      />
                      <label
                        htmlFor="prod-img-upload"
                        className="p-2 px-3.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 rounded-xl text-xs text-slate-300 cursor-pointer flex items-center gap-1.5 transition-all text-center h-full justify-center"
                      >
                        <Upload className="w-3.5 h-3.5 text-blue-400" />
                        Uploader
                      </label>
                    </div>
                  </div>
                  {prodForm.image && (
                    <div className="flex gap-2 items-center bg-slate-950 border border-slate-800/80 p-1.5 rounded-xl max-w-xs mt-1">
                      <img src={prodForm.image} className="w-10 h-10 rounded object-cover" />
                      <span className="text-[9px] font-mono text-slate-400 truncate">Aperçu de la photo configurée</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-[10px] font-mono text-slate-400 uppercase block mb-1">Description complète</label>
                  <textarea
                    value={prodForm.description}
                    onChange={(e) => setProdForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Présentez les avantages du produit, les services inclus..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white h-20 focus:outline-none focus:border-blue-500/50"
                    required
                  />
                </div>

                {/* Specs generator */}
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-slate-400 uppercase block">Caractéristiques (Spécifications)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSpecInput}
                      onChange={(e) => setNewSpecInput(e.target.value)}
                      placeholder="Ex: Autonomie : 12h"
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-blue-500/50"
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddSpec(); } }}
                    />
                    <button
                      type="button"
                      onClick={handleAddSpec}
                      className="p-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700 hover:text-white text-slate-400 rounded-xl cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {prodForm.specs.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 bg-slate-950/60 p-2 border border-slate-800 rounded-xl">
                      {prodForm.specs.map((sp, idx) => (
                        <span key={idx} className="bg-slate-900 text-white border border-slate-800 text-[10px] font-mono py-1 px-2.5 rounded-lg flex items-center gap-1.5">
                          {sp}
                          <button
                            type="button"
                            onClick={() => handleRemoveSpec(idx)}
                            className="text-rose-400 hover:text-rose-300 font-bold ml-1 cursor-pointer"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all cursor-pointer"
                  >
                    {editingProduct ? 'Enregistrer les Modifications' : 'Ajouter le Produit'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsProductModalOpen(false)}
                    className="flex-1 bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all cursor-pointer"
                  >
                    Annuler
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}

        {/* SELECTED PRODUCT DETAILS MODAL */}
        {selectedProduct && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden relative text-left"
            >
              <div className="relative h-56 w-full">
                <img 
                  src={selectedProduct.image} 
                  alt={selectedProduct.name} 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-slate-950/80 hover:bg-slate-900 text-slate-400 hover:text-white transition-all cursor-pointer border border-slate-800/50"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="text-[10px] font-bold font-mono bg-blue-600 text-white px-2 py-0.5 rounded-md uppercase tracking-wider">
                    {selectedProduct.category}
                  </span>
                  <h3 className="text-lg font-black text-white font-display mt-1.5 leading-snug">
                    {selectedProduct.name}
                  </h3>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Description</h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    {selectedProduct.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-b border-slate-800/60 py-4 text-xs font-sans">
                  <div>
                    <p className="text-slate-500 font-mono text-[9px] uppercase">Prix Catalogue</p>
                    <p className="text-white font-extrabold text-sm mt-0.5">{selectedProduct.price.toLocaleString()} FCFA</p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-mono text-[9px] uppercase">Réduction (Promo)</p>
                    <p className="text-rose-400 font-extrabold text-sm mt-0.5">
                      {selectedProduct.discount > 0 ? `-${selectedProduct.discount}%` : 'Aucune'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-mono text-[9px] uppercase">Prix après Remise</p>
                    <p className="text-emerald-400 font-extrabold text-sm mt-0.5">
                      {(selectedProduct.discount > 0 ? selectedProduct.price * (1 - selectedProduct.discount/100) : selectedProduct.price).toLocaleString()} FCFA
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-mono text-[9px] uppercase">Assurance crédit</p>
                    <p className="text-white font-extrabold text-sm mt-0.5">{selectedProduct.insuranceRate}% / versement</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Fiche Technique / Spécifications</h4>
                  {selectedProduct.specs.length === 0 ? (
                    <p className="text-xs italic text-slate-500">Aucune spécification renseignée.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedProduct.specs.map((sp, idx) => (
                        <div key={idx} className="flex items-center gap-2 bg-slate-950 p-2 border border-slate-850 rounded-xl text-xs text-slate-300">
                          <Check className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                          <span className="font-medium truncate">{sp}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions footer */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      handleOpenProductModal(selectedProduct);
                      setSelectedProduct(null);
                    }}
                    className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Modifier ce Produit
                  </button>
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="flex-1 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-400 hover:text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all cursor-pointer text-center"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* SELECTED CLIENT DETAILS MODAL */}
        {selectedClient && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 md:p-8 relative text-left space-y-6"
            >
              <div className="flex justify-between items-start gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center font-black text-lg">
                    {selectedClient.name[0]}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      {selectedClient.name}
                      {selectedClient.isDiaspora && (
                        <span className="text-[9px] bg-blue-500/15 border border-blue-500/30 text-blue-400 px-2 py-0.5 rounded font-bold font-mono">Diaspora</span>
                      )}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 font-mono">{selectedClient.email} • {selectedClient.phone}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedClient(null)}
                  className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-b border-slate-800/60 py-4 text-xs">
                <div>
                  <span className="text-slate-500 font-mono text-[9px] uppercase">Adresse de Résidence</span>
                  <p className="text-white font-semibold mt-1">{selectedClient.address}</p>
                  <p className="text-slate-400 mt-0.5">{selectedClient.city}, {selectedClient.country}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-mono text-[9px] uppercase">Statut Client</span>
                  <p className="text-white font-semibold mt-1 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Vérifié / Solvable (MonArra Score: AA)
                  </p>
                  <p className="text-slate-400 mt-0.5">Dossier technique géré par YELKOD Lomé</p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Engagements de Financement Actifs</h4>
                
                {selectedClient.id === 'client-active' && subscriptions.length > 0 ? (
                  <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-950 text-slate-500 font-mono text-[9px] uppercase tracking-wider border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-3">Équipement</th>
                          <th className="py-2.5 px-3">Prix Dossier</th>
                          <th className="py-2.5 px-3">Échéancier</th>
                          <th className="py-2.5 px-3">Prochain versement</th>
                          <th className="py-2.5 px-3">Statut</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/40">
                        {subscriptions.map(sub => (
                          <tr key={sub.id} className="hover:bg-slate-900/30 transition-all">
                            <td className="py-2.5 px-3 font-semibold text-white flex items-center gap-2">
                              <img src={sub.productImage} alt={sub.productName} className="w-6 h-6 rounded object-cover border border-slate-800" />
                              {sub.productName}
                            </td>
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-300">{sub.price.toLocaleString()} F</td>
                            <td className="py-2.5 px-3 font-mono text-slate-400">{sub.installmentsPaidCount}/{sub.totalInstallmentsCount} payés ({sub.frequency === 'monthly' ? 'M' : 'H'})</td>
                            <td className="py-2.5 px-3 text-slate-400 font-mono">{new Date(sub.nextDueDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</td>
                            <td className="py-2.5 px-3">
                              <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                sub.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                              }`}>
                                {sub.status === 'completed' ? 'Soldé' : 'En cours'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-6 bg-slate-950/40 rounded-xl border border-slate-850 text-center text-xs text-slate-500">
                    Aucun engagement de financement actif pour ce client de démo (hors profil de démo principal).
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setSelectedClient(null)}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-6 rounded-xl text-xs transition-all cursor-pointer"
                >
                  Fermer la Fiche Client
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* SELECTED SUBSCRIPTION DETAILS MODAL */}
        {selectedSubscription && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 md:p-8 relative text-left space-y-5"
            >
              {/* Header */}
              <div className="flex justify-between items-start gap-3 border-b border-slate-800 pb-4">
                <div className="flex gap-3">
                  <img src={selectedSubscription.productImage} alt={selectedSubscription.productName} className="w-12 h-12 rounded-xl object-cover border border-slate-800 flex-shrink-0" />
                  <div>
                    <span className="text-[10px] font-mono font-bold text-blue-400 uppercase">
                      Contrat #CT-{selectedSubscription.id.substring(0, 8).toUpperCase()}
                    </span>
                    <h3 className="text-base font-black text-white leading-tight mt-0.5">{selectedSubscription.productName}</h3>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedSubscription(null)}
                  className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                {/* Buyer & Recipient Info */}
                <div className="space-y-3.5 bg-slate-950/40 p-4 border border-slate-850 rounded-2xl">
                  <div>
                    <h4 className="text-[9px] font-bold text-slate-500 uppercase tracking-wider font-mono mb-1">Acheteur principal</h4>
                    <p className="font-bold text-white">{userProfile.firstname} {userProfile.name}</p>
                    <p className="text-slate-400 text-[11px] mt-0.5">{userProfile.email} • {userProfile.phone}</p>
                    <p className="text-slate-500 text-[10px] mt-0.5">{userProfile.address}, {userProfile.city}</p>
                  </div>

                  {selectedSubscription.recipientName && (
                    <div className="pt-2.5 border-t border-slate-800/80">
                      <h4 className="text-[9px] font-bold text-blue-400 uppercase tracking-wider font-mono mb-1 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-blue-400" />
                        Bénéficiaire (Togo)
                      </h4>
                      <p className="font-bold text-white">{selectedSubscription.recipientName}</p>
                      <p className="text-slate-400 text-[11px] mt-0.5">Tél : {selectedSubscription.recipientPhone}</p>
                      <p className="text-slate-500 text-[10px] mt-0.5 font-sans">Livraison : {selectedSubscription.recipientCity}</p>
                    </div>
                  )}
                </div>

                {/* Financing Status Parameters */}
                <div className="space-y-3.5 bg-slate-950/40 p-4 border border-slate-850 rounded-2xl">
                  <div>
                    <h4 className="text-[9px] font-bold text-slate-500 uppercase tracking-wider font-mono mb-1">Informations de Financement</h4>
                    <div className="space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Valeur totale :</span>
                        <span className="text-white font-bold">{selectedSubscription.price.toLocaleString()} FCFA</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Fréquence :</span>
                        <span className="text-white font-semibold">{selectedSubscription.frequency === 'monthly' ? 'Mensuelle' : 'Hebdomadaire'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Montant d'une tranche :</span>
                        <span className="text-blue-400 font-bold">{selectedSubscription.installmentAmount.toLocaleString()} FCFA</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Échéance réglées :</span>
                        <span className="text-white font-mono">{selectedSubscription.installmentsPaidCount} / {selectedSubscription.totalInstallmentsCount}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-800/80 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Date de souscription :</span>
                      <span className="text-white font-mono">{selectedSubscription.dateCreated}</span>
                    </div>
                    <div className="flex justify-between mt-1">
                      <span className="text-slate-400">Prochaine échéance :</span>
                      <span className="text-amber-400 font-mono font-bold">
                        {selectedSubscription.installmentsPaidCount >= selectedSubscription.totalInstallmentsCount 
                          ? 'Entièrement payé' 
                          : selectedSubscription.nextDueDate}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Signature section */}
              <div className="bg-slate-950/50 p-4 border border-slate-850 rounded-2xl space-y-2 text-xs">
                <h4 className="text-[9px] font-bold text-slate-500 uppercase tracking-wider font-mono flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" />
                  Statut de Propriété & Signatures
                </h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Le contrat stipule une <strong className="text-white">clause de réserve de propriété</strong> en faveur de MonArra jusqu'au paiement intégral de la dernière tranche.
                </p>
                <div className="grid grid-cols-2 gap-4 pt-2 text-[10px]">
                  <div className="border border-slate-800 p-2 rounded-xl bg-slate-950 text-center">
                    <span className="text-slate-500 block mb-1">Signature Koffi (YELKOD/MonArra)</span>
                    <span className="text-white font-serif italic text-xs block py-1 border-t border-slate-900 mt-1">Koffi Jean WAKAD</span>
                  </div>
                  <div className="border border-slate-800 p-2 rounded-xl bg-slate-950 text-center">
                    <span className="text-slate-500 block mb-1">Signature Client</span>
                    {selectedSubscription.signatureData ? (
                      selectedSubscription.signatureData.startsWith('text:') ? (
                        <span className="text-blue-400 font-bold italic text-xs block py-1 border-t border-slate-900 mt-1">
                          {selectedSubscription.signatureData.substring(5)}
                        </span>
                      ) : (
                        <img src={selectedSubscription.signatureData} className="max-h-8 object-contain mx-auto mt-1" />
                      )
                    ) : (
                      <span className="text-rose-400 block font-mono">Non signée</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Payments History timeline / sub-table */}
              <div className="space-y-3.5">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Historique des Versements Encaissement</h4>
                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60 max-h-48 overflow-y-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-950 text-slate-500 font-mono text-[9px] uppercase tracking-wider border-b border-slate-800">
                      <tr>
                        <th className="py-2 px-3">Date</th>
                        <th className="py-2 px-3">Mode</th>
                        <th className="py-2 px-3">Montant payé</th>
                        <th className="py-2 px-3 text-right">Statut</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40">
                      {selectedSubscription.paymentsHistory.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-6 text-center text-slate-500 font-mono text-[11px]">Aucun versement enregistré.</td>
                        </tr>
                      ) : (
                        selectedSubscription.paymentsHistory.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-900/30 transition-all font-mono">
                            <td className="py-2 px-3 text-slate-300 text-[11px]">{p.date}</td>
                            <td className="py-2 px-3 text-slate-400">{p.method}</td>
                            <td className="py-2 px-3 text-white font-bold">{p.amount.toLocaleString()} FCFA</td>
                            <td className="py-2 px-3 text-right">
                              <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                p.status === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              }`}>
                                {p.status === 'success' ? 'Validé' : 'En attente'}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  onClick={() => setSelectedSubscription(null)}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-6 rounded-xl text-xs transition-all cursor-pointer"
                >
                  Fermer les Détails
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
