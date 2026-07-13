import { useState, useEffect, useRef, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, X, Send, Paperclip, Mic, Square, Play, Pause, 
  Check, CheckCheck, Loader2, Image, FileText, Headphones, Sparkles, WifiOff, ArrowLeft
} from 'lucide-react';
import { ChatMessage, UserProfile } from '../types';

interface DirectChatProps {
  userProfile: UserProfile;
  activeTab?: string;
  onBackToHome?: () => void;
  onUnreadCountChange?: (count: number) => void;
  onNewMessageReceived?: (text: string) => void;
}

const STORAGE_KEY = 'monarra_chat_messages';

export default function DirectChat({ 
  userProfile,
  activeTab,
  onBackToHome,
  onUnreadCountChange,
  onNewMessageReceived
}: DirectChatProps) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  
  // File upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Audio recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Audio players ref mapping (for playing back received/sent audio messages)
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const audioElementsRef = useRef<{ [key: string]: HTMLAudioElement }>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial welcome message load
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
        const savedUnread = localStorage.getItem('monarra_chat_unread_count');
        if (savedUnread) {
          const count = parseInt(savedUnread, 10);
          setUnreadCount(count);
          if (onUnreadCountChange) onUnreadCountChange(count);
        }
      } catch (e) {
        initializeDefaultMessages();
      }
    } else {
      initializeDefaultMessages();
    }
  }, []);

  const initializeDefaultMessages = () => {
    const defaultMsgs: ChatMessage[] = [
      {
        id: 'welcome-1',
        sender: 'admin',
        text: `Bonjour ${userProfile.firstname} ! 👋 Je suis Koffi, votre gestionnaire de compte MonArra dédié.`,
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        status: 'synced'
      },
      {
        id: 'welcome-2',
        sender: 'admin',
        text: "Besoin d'aide pour souscrire un contrat, comprendre l'assurance incluse ou modifier vos échéances de prélèvement ? Je suis à votre écoute, même hors-ligne !",
        timestamp: new Date(Date.now() - 3500000).toISOString(),
        status: 'synced'
      }
    ];
    setMessages(defaultMsgs);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultMsgs));
    setUnreadCount(1);
    if (onUnreadCountChange) onUnreadCountChange(1);
  };

  // Keep messages saved & auto scroll to bottom
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }
    scrollToBottom();
  }, [messages]);

  // Handle online/offline events
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Trigger background sync of pending messages
      syncPendingMessages();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [messages]);

  // Persist unread count and propagate changes
  useEffect(() => {
    localStorage.setItem('monarra_chat_unread_count', unreadCount.toString());
    if (onUnreadCountChange) {
      onUnreadCountChange(unreadCount);
    }
  }, [unreadCount, onUnreadCountChange]);

  // Reset unread count if chat tab becomes active
  useEffect(() => {
    if (activeTab === 'chat') {
      setUnreadCount(0);
    }
  }, [activeTab]);

  // Scroll to bottom when tab is active
  useEffect(() => {
    if (activeTab === 'chat') {
      setTimeout(scrollToBottom, 150);
    }
  }, [activeTab, messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Sync offline messages when back online
  const syncPendingMessages = () => {
    setMessages(prev => {
      const pendingExist = prev.some(m => m.status === 'pending-sync');
      if (!pendingExist) return prev;

      // Mark all pending as synced
      const updated = prev.map(m => 
        m.status === 'pending-sync' ? { ...m, status: 'synced' as const } : m
      );

      // Trigger admin simulation reply shortly after sync
      setTimeout(() => {
        simulateAdminReply(updated);
      }, 1500);

      return updated;
    });
  };

  // Simulated AI response from advisor
  const simulateAdminReply = (currentMsgs: ChatMessage[]) => {
    if (!navigator.onLine) return; // Don't reply if offline

    // Find the last user message to provide a context-rich response
    const userMsgs = currentMsgs.filter(m => m.sender === 'user');
    if (userMsgs.length === 0) return;

    const lastUserMsg = userMsgs[userMsgs.length - 1];
    const userText = (lastUserMsg.text || '').toLowerCase();

    let replyText = "Bien reçu ! Je transmets immédiatement ces informations à notre équipe technique. Un conseiller reviendra vers vous par téléphone si nécessaire.";

    if (userText.includes('assurance') || userText.includes('garantie') || userText.includes('casse') || userText.includes('panne')) {
      replyText = "Absolument ! Tous vos équipements achetés sur MonArra bénéficient d'une assurance 100% intégrée. Elle couvre le vol qualifié, la casse accidentelle, et les dommages liés aux surtensions électriques. En cas de sinistre, déclarez-le simplement depuis l'onglet de votre contrat.";
    } else if (userText.includes('pay') || userText.includes('tranche') || userText.includes('argent') || userText.includes('tarif') || userText.includes('versement') || userText.includes('fcfa')) {
      replyText = "Vous pouvez adapter le rythme de vos versements (hebdomadaire ou mensuel) en contactant directement notre support. Nous acceptons les paiements via Tmoney, Flooz, Wave, et Carte Bancaire de manière sécurisée.";
    } else if (userText.includes('solaire') || userText.includes('batterie') || userText.includes('panneau')) {
      replyText = "Nos kits solaires et batteries de secours de marque partenaires sont garantis 2 ans. La livraison et l'installation à domicile par nos techniciens certifiés sont entièrement gratuites !";
    } else if (userText.includes('livraison') || userText.includes('delai') || userText.includes('recoit')) {
      replyText = "Pour toute commande validée à Lomé, Kara ou Atakpamé, nos délais de livraison à domicile ou en point relais partenaire sont de 48 heures maximum.";
    } else if (lastUserMsg.fileType === 'audio') {
      replyText = "Merci pour votre message vocal ! Je l'ai bien écouté. Laissez-moi quelques instants pour faire les vérifications nécessaires sur votre dossier et je reviens vers vous.";
    } else if (lastUserMsg.fileType === 'image') {
      replyText = "Bien reçu votre document justificatif / capture d'écran. Je l'ajoute à votre dossier client actif pour validation immédiate par notre service financier.";
    }

    const replyMsg: ChatMessage = {
      id: `reply-${Date.now()}`,
      sender: 'admin',
      text: replyText,
      timestamp: new Date().toISOString(),
      status: 'synced'
    };

    setMessages(prev => {
      const next = [...prev, replyMsg];
      if (activeTab !== 'chat') {
        setUnreadCount(c => c + 1);
        if (onNewMessageReceived) {
          onNewMessageReceived(replyText);
        }
      }
      return next;
    });
  };

  // Handle message submission
  const handleSendMessage = (textOverride?: string, customFile?: { url: string, name: string, type: 'image' | 'file' | 'audio', duration?: number }) => {
    const textToSend = textOverride !== undefined ? textOverride : inputText;
    if (!textToSend.trim() && !customFile) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: textToSend.trim() || undefined,
      fileUrl: customFile?.url,
      fileName: customFile?.name,
      fileType: customFile?.type,
      audioDuration: customFile?.duration,
      timestamp: new Date().toISOString(),
      status: isOnline ? 'synced' : 'pending-sync'
    };

    const updated = [...messages, newMsg];
    setMessages(updated);
    if (textOverride !== undefined || !customFile) {
      setInputText('');
    }

    // Trigger auto simulated reply after 2 seconds if online and not a raw file attachment (without text)
    if (isOnline) {
      setTimeout(() => {
        simulateAdminReply(updated);
      }, 2000);
    }
  };

  // Handle File Input
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      const base64Url = reader.result as string;
      const isImg = file.type.startsWith('image/');
      
      handleSendMessage('', {
        url: base64Url,
        name: file.name,
        type: isImg ? 'image' : 'file'
      });
    };
    reader.readAsDataURL(file);
    // Reset file input value
    e.target.value = '';
  };

  // Voice Note Recording functions using MediaRecorder
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.onload = () => {
          const base64Url = reader.result as string;
          handleSendMessage('', {
            url: base64Url,
            name: `Vocal_MonArra_${new Date().toLocaleDateString().replace(/\//g, '-')}.wav`,
            type: 'audio',
            duration: recordingDuration
          });
        };
        reader.readAsDataURL(audioBlob);
        
        // Stop all track uses
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingDuration(0);

      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Impossible d'accéder au micro. Veuillez vérifier les permissions de votre navigateur.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    }
  };

  // Formatted seconds helper (0:00 style)
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Custom audio playback handler
  const toggleAudioPlay = (msgId: string, url: string) => {
    if (playingAudioId === msgId) {
      audioElementsRef.current[msgId]?.pause();
      setPlayingAudioId(null);
    } else {
      // Pause currently playing if any
      if (playingAudioId && audioElementsRef.current[playingAudioId]) {
        audioElementsRef.current[playingAudioId].pause();
      }

      let audio = audioElementsRef.current[msgId];
      if (!audio) {
        audio = new Audio(url);
        audio.onended = () => {
          setPlayingAudioId(null);
        };
        audioElementsRef.current[msgId] = audio;
      }
      
      audio.play().catch(err => console.error("Error playing audio:", err));
      setPlayingAudioId(msgId);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-slate-950/40 backdrop-blur-md border border-slate-800/80 rounded-3xl shadow-2xl flex flex-col overflow-hidden h-[600px] md:h-[650px]">
      {/* Chat Panel Header */}
      <div className="p-4 bg-gradient-to-r from-slate-900 to-slate-950 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3 text-left">
          <button
            onClick={onBackToHome}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800 transition-all mr-1 md:hidden"
            title="Retour à l'accueil"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
          </button>
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-teal-400 p-[1.5px]">
              <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-white font-black font-display text-sm">
                KM
              </div>
            </div>
            {/* Active dot indicator */}
            <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-slate-950 ${isOnline ? 'bg-emerald-400' : 'bg-slate-600'}`} />
          </div>
          <div>
            <h4 className="text-xs font-black text-white flex items-center gap-1.5 font-display">
              Koffi - MonArra
              <Sparkles className="w-3 h-3 text-amber-400" />
            </h4>
            <span className="text-[9px] font-mono font-medium text-slate-400 block">
              {isOnline ? 'En ligne • Répond rapidement' : 'Hors-ligne • Réponses synchronisées'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onBackToHome}
            className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800/80 text-slate-300 hover:text-white hover:border-slate-700 transition-all text-xs font-semibold cursor-pointer"
            title="Quitter le chat et retourner à l'accueil"
          >
            <ArrowLeft className="w-4 h-4" />
            Fermer le chat
          </button>
        </div>
      </div>

      {/* Offline notification banner if any */}
      {!isOnline && (
        <div className="bg-rose-500/10 border-b border-rose-500/20 px-4 py-2 flex items-center gap-2 text-[10px] text-rose-300">
          <WifiOff className="w-3.5 h-3.5 flex-shrink-0 animate-pulse text-rose-400" />
          <span className="font-medium">Mode hors-ligne : messages stockés localement et synchronisés au retour du réseau.</span>
        </div>
      )}

      {/* Chat Message Scroll List Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'} items-end gap-2 text-left`}
            >
              {!isUser && (
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center text-[8px] font-black text-white flex-shrink-0 font-display">
                  KM
                </div>
              )}
              <div className="flex flex-col space-y-1 max-w-[75%]">
                {/* Rich bubble container */}
                <div
                  className={`p-3 rounded-2xl text-xs relative ${
                    isUser
                      ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-br-none'
                      : 'bg-slate-900 border border-slate-800/80 text-slate-200 rounded-bl-none'
                  }`}
                >
                  {/* Text message */}
                  {msg.text && <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>}

                  {/* File image attachment render */}
                  {msg.fileType === 'image' && msg.fileUrl && (
                    <div className="rounded-xl overflow-hidden mt-1 max-h-40 bg-slate-950 border border-slate-800/50">
                      <img 
                        src={msg.fileUrl} 
                        alt="Document" 
                        className="w-full h-full object-cover max-w-full"
                        referrerPolicy="no-referrer"
                      />
                      <div className="p-1.5 bg-slate-900/90 text-[10px] text-slate-400 flex items-center justify-between">
                        <span className="truncate max-w-[120px] font-mono">{msg.fileName}</span>
                        <a 
                          href={msg.fileUrl} 
                          download={msg.fileName} 
                          className="text-blue-400 hover:underline font-bold"
                        >
                          Ouvrir
                        </a>
                      </div>
                    </div>
                  )}

                  {/* File standard attachment render */}
                  {msg.fileType === 'file' && msg.fileUrl && (
                    <div className="flex items-center gap-2 bg-slate-950/60 border border-slate-800 rounded-xl p-2 mt-1.5">
                      <FileText className="w-8 h-8 text-blue-400 flex-shrink-0" />
                      <div className="overflow-hidden">
                        <p className="text-[10px] font-mono font-bold text-white truncate max-w-[120px]">{msg.fileName}</p>
                        <a 
                          href={msg.fileUrl} 
                          download={msg.fileName}
                          className="text-[9px] text-blue-400 hover:underline"
                        >
                          Télécharger le document
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Audio voice vocal playback render */}
                  {msg.fileType === 'audio' && msg.fileUrl && (
                    <div className="flex items-center gap-3 bg-slate-950/60 border border-slate-800 rounded-xl p-2.5 mt-1 min-w-[140px]">
                      <button
                        onClick={() => toggleAudioPlay(msg.id, msg.fileUrl!)}
                        className="w-7 h-7 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center hover:bg-blue-500/30 transition-all flex-shrink-0"
                      >
                        {playingAudioId === msg.id ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-blue-400 ml-0.5" />
                        )}
                      </button>
                      <div className="flex-1">
                        <div className="flex items-center justify-between text-[8px] text-slate-400 mb-1">
                          <span className="font-semibold uppercase tracking-wider flex items-center gap-1">
                            <Headphones className="w-2.5 h-2.5 text-blue-400" />
                            Message vocal
                          </span>
                          <span>{msg.audioDuration ? formatTime(msg.audioDuration) : '0:00'}</span>
                        </div>
                        {/* Fake animated audio waveform */}
                        <div className="flex gap-0.5 items-end h-3">
                          {[...Array(12)].map((_, i) => {
                            const heights = [10, 4, 12, 6, 14, 8, 10, 4, 12, 6, 14, 8];
                            const isPlaying = playingAudioId === msg.id;
                            return (
                              <span 
                                key={i} 
                                className={`w-1 bg-blue-400 rounded-full transition-all duration-300`}
                                style={{ 
                                  height: isPlaying ? `${Math.floor(Math.random() * 12) + 2}px` : `${heights[i]}px` 
                                }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Message Metadata: status indicators & time */}
                <div className="flex items-center justify-between gap-1.5 px-1">
                  <span className="text-[8px] text-slate-500 font-mono">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {isUser && (
                    <div className="flex items-center">
                      {msg.status === 'pending-sync' && (
                        <Loader2 className="w-2.5 h-2.5 text-slate-600 animate-spin" title="En attente de connexion" />
                      )}
                      {msg.status === 'sent' && (
                        <Check className="w-2.5 h-2.5 text-slate-500" title="Envoyé" />
                      )}
                      {msg.status === 'synced' && (
                        <CheckCheck className="w-2.5 h-2.5 text-emerald-400" title="Délivré & Synchronisé" />
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Panel Controls / Input Bar */}
      <div className="p-3 bg-slate-900 border-t border-slate-800 flex flex-col gap-2">
        {isRecording ? (
          // Recording voice message UI
          <div className="flex items-center justify-between bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-2xl animate-pulse">
            <div className="flex items-center gap-2.5 text-left">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span className="text-xs font-mono font-bold text-rose-300">Enregistrement... {formatTime(recordingDuration)}</span>
            </div>
            
            {/* Waveform graphic animation */}
            <div className="flex gap-0.5 items-center">
              {[...Array(6)].map((_, i) => (
                <span 
                  key={i} 
                  className="w-1 bg-rose-400 rounded-full animate-bounce" 
                  style={{ height: `${Math.floor(Math.random() * 16) + 4}px`, animationDelay: `${i * 100}ms` }} 
                />
              ))}
            </div>

            <button
              onClick={stopRecording}
              className="p-1.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white transition-all cursor-pointer"
              title="Arrêter et envoyer"
            >
              <Square className="w-4 h-4 fill-white" />
            </button>
          </div>
        ) : (
          // Regular typing UI
          <div className="flex items-center gap-2">
            {/* File attach button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer flex-shrink-0"
              title="Joindre un fichier ou photo"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt"
            />

            {/* Micro recording button */}
            <button
              onClick={startRecording}
              className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:border-rose-500/30 hover:bg-rose-500/5 transition-all cursor-pointer flex-shrink-0"
              title="Enregistrer un message vocal"
            >
              <Mic className="w-4 h-4" />
            </button>

            {/* Text Input */}
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSendMessage();
                  }
                }}
                placeholder="Tapez votre message..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
              />
            </div>

            {/* Send Button */}
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputText.trim()}
              className={`p-2.5 rounded-xl transition-all cursor-pointer flex-shrink-0 ${
                inputText.trim() 
                  ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-md shadow-blue-500/10' 
                  : 'bg-slate-950 text-slate-600 cursor-not-allowed border border-slate-800'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
