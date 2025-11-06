<template>
  <div class="chatbot-page">
    <div class="chatbot-container">
      <!-- Login View - Show when not logged in -->
      <div v-if="!isLoggedIn" class="login-view">
        <transition name="login-slide-up">
          <div v-if="showLoginButton" class="login-content-simple">
            <p class="login-text">Masuk untuk mengakses Bram AI</p>
            
            <button 
              @click="handleShowLogin" 
              class="login-btn-simple"
              :disabled="loginModalOpen"
            >
              Masuk
            </button>
          </div>
        </transition>
      </div>

      <!-- Chat View - Show when logged in -->
      <div v-else class="chat-view">
        <!-- Messages Container -->
        <div 
          ref="messagesEl" 
          class="messages"
        >
          <!-- Loading State -->
          <div v-if="isInitializing" class="loading-state">
            <div class="loading-spinner"></div>
            <p>Memuat pesan...</p>
          </div>
          
          <!-- Empty State -->
          <div v-else-if="messages.length === 0" class="empty-state">
            <MessageSquare :size="48" stroke-width="1.5" />
            <p>HALO {{ userDetails?.NamaLengkap || userDetails?.Name || 'Pengguna' }}</p>
            <span class="empty-hint">apakah ada yang bisa saya bantu?</span>
          </div>
          
          <!-- Messages -->
          <template v-if="!isInitializing">
            <div 
              v-for="msg in messages" 
              :key="msg.id" 
              class="message-row"
              :class="msg.sender"
            >
              <!-- System Notification -->
              <div v-if="msg.type === 'system'" class="system-notification">
                <span class="notification-text">{{ msg.text }}</span>
              </div>
              
              <div v-else-if="msg.sender === 'bot'" class="bot-message-wrapper">
                <div class="bot-message-header">
                  <div class="bot-message-avatar">
                    <img :src="csIcon" alt="BramAI" class="avatar-img-small" />
                  </div>
                  <span class="bot-message-sender">Bram AI</span> 
                </div>
                
                <div class="bot-message-text">
                  <span v-if="msg.text" class="bot-text" :class="{ 'typing-animation': msg.isTyping, 'text-hidden': msg.isTyping && !msg.displayText }" v-html="formatBotMessage(msg.displayText || msg.text)"></span>
                  <span v-if="msg.isTyping" class="typing-cursor">|</span>
                  <!-- Pinterest Image Preview -->
                  <div v-if="msg.pinterestImage && !msg.isTyping" class="pinterest-preview-wrapper">
                    <div class="pinterest-images-container">
                      <div 
                        v-for="(image, index) in getPinterestImagesArray(msg.pinterestImage)" 
                        :key="index"
                        class="pinterest-preview-item"
                      >
                        <div class="pinterest-image-wrapper">
                          <img 
                            v-if="getPinterestImageUrl(image)"
                            :src="getPinterestImageUrl(image)" 
                            :alt="image.title || 'Pinterest Image'"
                            class="pinterest-image"
                            @error="handleImageError($event, image)"
                            @load="handleImageLoad"
                          />
                          <div v-else class="pinterest-image-placeholder">
                            <span>Gambar tidak tersedia</span>
                          </div>
                          <button 
                            v-if="getPinterestImageUrl(image)"
                            @click.stop.prevent="downloadImage(getPinterestImageUrl(image))" 
                            class="pinterest-download-btn" 
                            title="Unduh gambar"
                            type="button"
                            :disabled="loginModalOpen"
                          >
                            <Download :size="16" stroke-width="2" />
                          </button>
                        </div>
                        <div v-if="image.title" class="pinterest-title">
                          {{ image.title }}
                        </div>
                      </div>
                    </div>
                  </div>
                  <!-- YouTube Video Preview -->
                  <transition name="youtube-slide-up">
                    <div v-if="msg.youtubeVideo && !msg.isTyping && msg.showYoutubeVideo" class="youtube-preview-wrapper">
                      <div class="youtube-preview">
                        <iframe
                          :src="getYouTubeEmbedUrl(msg.youtubeVideo.videoId)"
                          frameborder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowfullscreen
                          class="youtube-iframe"
                        ></iframe>
                      </div>
                    </div>
                  </transition>
                  <div v-if="msg.image" class="message-image-wrapper">
                    <img :src="msg.image" alt="Uploaded image" class="message-image" />
                    <button @click.stop="downloadImage(msg.image)" class="download-image-btn" title="Unduh gambar" :disabled="loginModalOpen">
                      <Download :size="16" stroke-width="2" />
                    </button>
                  </div>
                </div>
                
                <div v-if="!msg.isTyping" class="bot-message-actions">
                  <button 
                    class="message-action-btn"
                    :class="{ 'active': msg.liked }"
                    title="Suka"
                    @click="handleLike(msg)"
                    :disabled="loginModalOpen"
                  >
                    <ThumbsUp :size="16" stroke-width="2" :fill="msg.liked ? 'currentColor' : 'none'" />
                  </button>
                  <button 
                    class="message-action-btn"
                    :class="{ 'active': msg.disliked }"
                    title="Tidak suka"
                    @click="handleDislike(msg)"
                    :disabled="loginModalOpen"
                  >
                    <ThumbsDown :size="16" stroke-width="2" :fill="msg.disliked ? 'currentColor' : 'none'" />
                  </button>
                  <button 
                    class="message-action-btn"
                    title="Salin pesan"
                    @click="handleCopy(msg)"
                    :disabled="loginModalOpen"
                  >
                    <Copy :size="16" stroke-width="2" />
                  </button>
                  <span class="message-time">{{ formatTime(msg.timestamp) }}</span>
                </div>
              </div>
              
              <div v-else class="user-message-wrapper" :class="{ 'message-enter': msg.isNew }">
                <div class="message-bubble" :class="msg.sender">
                  <span v-if="msg.text" class="message-text">{{ msg.text }}</span>
                  <div v-if="msg.image" class="message-image-wrapper">
                    <img :src="msg.image" alt="Uploaded image" class="message-image" />
                    <button @click.stop="downloadImage(msg.image)" class="download-image-btn" title="Unduh gambar" :disabled="loginModalOpen">
                      <Download :size="16" stroke-width="2" />
                    </button>
                  </div>
                </div>
                <span class="message-time user-message-time">{{ formatTime(msg.timestamp) }}</span>
              </div>
            </div>
            
            <!-- Typing Indicator -->
            <div v-if="sending && !isInitializing" class="message-row bot">
              <div class="message-bubble bot">
                <div class="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          </template>
        </div>

        <!-- Image Preview -->
        <div v-if="selectedImage" class="image-preview-container">
          <div class="image-preview">
            <img :src="selectedImage" alt="Preview" />
            <button @click.stop="removeImage" class="remove-image-btn" aria-label="Hapus gambar" :disabled="loginModalOpen">
              <X :size="16" stroke-width="2.5" />
            </button>
          </div>
        </div>

        <!-- Input Bar - Floating like Gemini -->
        <transition name="input-slide-up">
          <div v-if="showInputBar" class="input-bar-container">
            <div class="input-bar" @paste="handlePaste">
            <input 
              type="file"
              ref="fileInput"
              @change="handleImageSelect"
              accept="image/*"
              style="display: none"
              id="image-upload"
            />
            
            <div class="input-wrapper">
              <label for="image-upload" class="input-icon-btn" :disabled="sending">
                <Paperclip :size="20" stroke-width="2" />
              </label>
              <input 
                v-model="input" 
                @keyup.enter="send" 
                @focus="scrollToBottom"
                @paste="handlePaste"
                placeholder="Ketik pesan..." 
                :disabled="sending || isListening"
                class="chat-input"
              />
            </div>
            
            <!-- Button container with smooth transitions -->
            <transition name="button-fade" mode="out-in">
              <!-- Mic button - shown when input is empty and not listening -->
              <button 
                v-if="!input.trim() && !selectedImage && !isListening"
                key="mic"
                @click="toggleVoiceInput" 
                class="voice-btn"
                :disabled="sending || loginModalOpen"
                aria-label="Aktifkan suara"
                title="Kirim dengan suara"
              >
                <Mic :size="18" stroke-width="2.5" />
              </button>
              
              <!-- Listening button - shown when listening -->
              <button 
                v-else-if="isListening"
                key="listening"
                @click="stopVoiceInput" 
                class="voice-btn listening"
                :disabled="loginModalOpen"
                aria-label="Hentikan rekaman"
                title="Hentikan rekaman"
              >
                <span class="voice-pulse"></span>
                <Mic :size="18" stroke-width="2.5" />
              </button>
              
              <!-- Send button - shown when there's text or image -->
              <button 
                v-else
                key="send"
                @click="send" 
                class="send-btn"
                :disabled="sending || loginModalOpen"
                aria-label="Kirim"
              >
                <span v-if="!sending" class="send-icon">
                  <ArrowRight :size="18" stroke-width="2" />
                </span>
                <span v-else class="send-loading">
                  <span class="spinner"></span>
                </span>
              </button>
            </transition>
            </div>
          </div>
        </transition>

        <!-- Quick Messages - Positioned above input bar -->
        <div v-if="!isInitializing && messages.length === 0 && !sending && quickMessages.length > 0" class="quick-messages-container">
          <div class="quick-messages-scroll">
            <button
              v-for="(quickMsg, index) in quickMessages"
              :key="index"
              @click.stop="sendQuickMessage(quickMsg)"
              class="quick-message-btn"
              :disabled="sending || loginModalOpen"
            >
              {{ quickMsg }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { 
  Send, 
  MessageSquare,
  Paperclip,
  X,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Download,
  Mic,
  ArrowRight
} from 'lucide-vue-next'
import bramIcon from '@/assets/bram.png'
import csIcon from '@/assets/csbina.png'
import { getWebsiteApiUrl, getChatApiUrl } from '@/utils/apiConfig.js'

export default {
  name: 'ChatbotPage',
  components: {
    Send,
    MessageSquare,
    Paperclip,
    X,
    ThumbsUp,
    ThumbsDown,
    Copy,
    Download,
    Mic,
    ArrowRight
  },
  props: {
    loginModalOpen: {
      type: Boolean,
      default: false
    },
    sidebarMobileOpen: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      bramIcon: bramIcon,
      csIcon: csIcon,
      // Login state
      isLoggedIn: false,
      userDetails: null,
      customToken: null,
      showLoginButton: false,
      // Chat state
      input: "",
      messages: [],
      sending: false,
      selectedImage: null,
      selectedImageFile: null,
      currentSessionId: null,
      isInitializing: false,
      isPolling: false, // Flag to prevent overlapping polling requests
      isLoadingMessages: false, // Flag to prevent multiple concurrent message loads
      quickMessages: [
        'cek status transaksi qris',
        'saya mengalami double scan'
      ],
      messagePollingInterval: null,
      lastMessageTimestamp: 0,
      isListening: false,
      recognition: null,
      SpeechRecognition: null,
      showInputBar: false,
      sidebarTimeout: null,
      lastFetchTime: null // Track last fetch time to prevent rapid duplicates
    }
  },
  watch: {
    // Watch for messages changes to auto-scroll when returning to page
    messages: {
      handler(newMessages, oldMessages) {
        // Only auto-scroll if messages were loaded (not just updated)
        if (newMessages.length > 0 && (!oldMessages || oldMessages.length === 0)) {
          this.$nextTick(() => {
            setTimeout(() => {
              this.scrollToBottom(true, true)
            }, 300)
          })
        }
      },
      immediate: false
    },
    // Watch for login status changes
    isLoggedIn(newVal) {
      if (!newVal) {
        // User logged out: hide button first, then show after delay with animation
        this.showLoginButton = false
        setTimeout(() => {
          this.showLoginButton = true
        }, 600) // Delay 600ms before showing
      } else {
        // User logged in: hide button immediately
        this.showLoginButton = false
      }
    },
    // Watch for sidebar mobile open state - similar to search bar
    sidebarMobileOpen(newVal) {
      // Clear any existing timeout
      if (this.sidebarTimeout) {
        clearTimeout(this.sidebarTimeout)
        this.sidebarTimeout = null
      }
      
      if (newVal) {
        // Sidebar opened: hide input bar and login button immediately with fast animation
        this.showInputBar = false
        if (!this.isLoggedIn) {
          this.showLoginButton = false
        }
      } else {
        // Sidebar closed: wait 0.3 seconds before showing input bar
        this.showInputBar = false
        this.sidebarTimeout = setTimeout(() => {
          this.showInputBar = true
          // Also show login button if not logged in
          if (!this.isLoggedIn) {
            this.showLoginButton = true
          }
        }, 300)
      }
    }
  },
  activated() {
    // If component is kept alive, check if we need to reload messages
    // IMPORTANT: Don't reload messages if they already exist to prevent double loading
    // Only start polling if not already running, and scroll to bottom
    if (this.isLoggedIn && this.messages.length > 0) {
      // Messages already exist, just ensure polling is running and scroll to bottom
      // Don't reload messages to prevent duplicates
      if (!this.messagePollingInterval && !this.isPolling) {
        // Only start polling if not already running
        this.startMessagePolling()
      }
      
      // Just scroll to bottom if messages already exist
      this.$nextTick(() => {
        setTimeout(() => {
          if (this.messages.length > 0) {
            this.scrollToBottom(true, true)
          }
        }, 300)
      })
    } else if (this.isLoggedIn && this.messages.length === 0 && !this.isLoadingMessages && !this.isPolling) {
      // Messages not loaded yet, load them (but only if not already loading)
      // Add a small delay to prevent race condition with mounted()
      setTimeout(() => {
        if (this.isLoggedIn && this.messages.length === 0 && !this.isLoadingMessages && !this.isPolling) {
          this.loadMessages()
        }
      }, 100)
    } else {
      // Just scroll to bottom if messages already exist
      this.$nextTick(() => {
        setTimeout(() => {
          if (this.messages.length > 0) {
            this.scrollToBottom(true, true)
          }
        }, 300)
      })
    }
    
    // Show login button after delay with animation if not logged in
    if (!this.isLoggedIn) {
      this.showLoginButton = false
      // Hide first, then show with animation after delay
      setTimeout(() => {
        this.showLoginButton = true
      }, 600) // Delay 600ms before showing
    }
    
    // Show input bar with delay animation (only if sidebar is not open)
    if (!this.sidebarMobileOpen) {
      this.showInputBar = false
      setTimeout(() => {
        this.showInputBar = true
      }, 300)
    }
  },
  mounted() {
    // Check if user is already logged in
    this.checkLoginStatus()
    
    // Initialize Speech Recognition
    this.initSpeechRecognition()
    
    // Show input bar with delay animation (300ms) - only if sidebar is not open
    if (!this.sidebarMobileOpen) {
      this.showInputBar = false
      setTimeout(() => {
        this.showInputBar = true
      }, 300)
    }
    
    // Show login button after delay with animation if not logged in
    // Use $nextTick to ensure checkLoginStatus has completed
    this.$nextTick(() => {
      // Double check login status
      const savedToken = localStorage.getItem('chatbot_token')
      const savedUserDetails = localStorage.getItem('chatbot_user_details')
      const isActuallyLoggedIn = !!(savedToken && savedUserDetails)
      
      if (!isActuallyLoggedIn) {
        this.isLoggedIn = false
        this.showLoginButton = false
        // Hide first, then show with animation after delay
        setTimeout(() => {
          this.showLoginButton = true
        }, 600) // Delay 600ms before showing
        
        // Fallback: Force show button after 1 second if still not shown
        setTimeout(() => {
          if (!this.isLoggedIn && !this.showLoginButton) {
            this.showLoginButton = true
          }
        }, 1000)
      } else {
        // User is logged in, hide button
        this.showLoginButton = false
      }
    })
    
    // Scroll to bottom when component is mounted (returning to page)
    this.$nextTick(() => {
      setTimeout(() => {
        if (this.messages.length > 0) {
          this.scrollToBottom(true, true)
        }
      }, 300) // Small delay to ensure DOM is ready
    })
    
    // Listen for page visibility changes (when user returns to tab)
    this.handleVisibilityChange = () => {
      if (!document.hidden && this.messages.length > 0) {
        // User returned to tab, scroll to bottom
        this.$nextTick(() => {
          setTimeout(() => {
            this.scrollToBottom(true, true)
          }, 300)
        })
      }
    }
    document.addEventListener('visibilitychange', this.handleVisibilityChange)
    
    // Listen for window focus (when user returns to window)
    this.handleWindowFocus = () => {
      if (this.messages.length > 0) {
        // User returned to window, scroll to bottom
        this.$nextTick(() => {
          setTimeout(() => {
            this.scrollToBottom(true, true)
          }, 300)
        })
      }
    }
    window.addEventListener('focus', this.handleWindowFocus)
    
    // Listen for login-success event (from login modal)
    this.handleLoginSuccess = (event) => {
      console.log('ChatbotPage: Login success event received')
      // Check login status first to ensure userDetails is loaded
      this.checkLoginStatus()
      
      // When login happens, set new login timestamp and clear old messages
      // Use setTimeout to ensure userDetails is set after checkLoginStatus
      this.$nextTick(() => {
        const sessionId = this.getSessionId()
        if (sessionId && this.isLoggedIn) {
          const loginTimestamp = Date.now()
          localStorage.setItem(`chatbot_login_timestamp_${sessionId}`, loginTimestamp.toString())
          // Clear old messages (messages before login timestamp)
          this.messages = []
          localStorage.removeItem(`chatbot_messages_${sessionId}`)
          // Reload messages with new login timestamp
          this.loadMessages()
        }
      })
    }
    window.addEventListener('login-success', this.handleLoginSuccess)
    
    // Listen for logout event (from header or other components)
    this.handleLogout = (event) => {
      console.log('ChatbotPage: Logout event received')
      this.logout()
    }
    window.addEventListener('chatbot-logout', this.handleLogout)
    window.addEventListener('user-logout', this.handleLogout)
    
    // Listen for storage changes (when login/logout happens in another tab/modal)
    this.handleStorageChange = (e) => {
      if (e.key === 'chatbot_token' || e.key === 'chatbot_user_details' || e.key === null) {
        this.checkLoginStatus()
        // If token was removed, clear chat and login timestamp
        if (!localStorage.getItem('chatbot_token')) {
          this.messages = []
          const oldSessionId = localStorage.getItem('chatbot_session_id')
          if (oldSessionId) {
            localStorage.removeItem(`chatbot_messages_${oldSessionId}`)
            localStorage.removeItem(`chatbot_login_timestamp_${oldSessionId}`)
            localStorage.removeItem('chatbot_session_id')
          }
        } else if (e.key === 'chatbot_token' && e.newValue) {
          // If token was added (login), set new login timestamp
          this.$nextTick(() => {
            const sessionId = this.getSessionId()
            if (sessionId && this.isLoggedIn) {
              const loginTimestamp = Date.now()
              localStorage.setItem(`chatbot_login_timestamp_${sessionId}`, loginTimestamp.toString())
              // Clear old messages
              this.messages = []
              localStorage.removeItem(`chatbot_messages_${sessionId}`)
              // Reload messages only if not already loading
              if (!this.isLoadingMessages) {
                this.loadMessages()
              }
            }
          })
        }
      }
    }
    window.addEventListener('storage', this.handleStorageChange)
  },
  beforeUnmount() {
    this.stopMessagePolling()
    this.stopVoiceInput()
    // Hide input bar before unmount
    this.showInputBar = false
    // Clear sidebar timeout
    if (this.sidebarTimeout) {
      clearTimeout(this.sidebarTimeout)
      this.sidebarTimeout = null
    }
    if (this.handleLoginSuccess) {
      window.removeEventListener('login-success', this.handleLoginSuccess)
    }
    if (this.handleLogout) {
      window.removeEventListener('chatbot-logout', this.handleLogout)
      window.removeEventListener('user-logout', this.handleLogout)
    }
    if (this.handleStorageChange) {
      window.removeEventListener('storage', this.handleStorageChange)
    }
    if (this.handleVisibilityChange) {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange)
    }
    if (this.handleWindowFocus) {
      window.removeEventListener('focus', this.handleWindowFocus)
    }
  },
  methods: {
    checkLoginStatus() {
      const savedToken = localStorage.getItem('chatbot_token')
      const savedUserDetails = localStorage.getItem('chatbot_user_details')
      
      if (savedToken && savedUserDetails) {
        try {
          this.customToken = savedToken
          this.userDetails = JSON.parse(savedUserDetails)
          this.isLoggedIn = true
          this.showLoginButton = false // Hide login button when logged in
          
          // Check if login timestamp exists, if not create one (first time login)
          const sessionId = this.getSessionId()
          const loginTimestampKey = `chatbot_login_timestamp_${sessionId}`
          if (!localStorage.getItem(loginTimestampKey)) {
            // First time login, set login timestamp
            const loginTimestamp = Date.now()
            localStorage.setItem(loginTimestampKey, loginTimestamp.toString())
          }
          
          // Only load messages if not already loading
          if (!this.isLoadingMessages) {
            this.loadMessages()
          }
        } catch (e) {
          console.error('Error loading saved login:', e)
          localStorage.removeItem('chatbot_token')
          localStorage.removeItem('chatbot_user_details')
          this.isLoggedIn = false
          this.isLoadingMessages = false
          // Show login button if login failed
          this.showLoginButton = false
          setTimeout(() => {
            this.showLoginButton = true
          }, 600)
        }
      } else {
        this.isLoggedIn = false
        this.customToken = null
        this.userDetails = null
        // Clear messages when not logged in
        this.messages = []
        this.stopMessagePolling()
        this.isLoadingMessages = false
        // Show login button when not logged in
        this.showLoginButton = false
        setTimeout(() => {
          this.showLoginButton = true
        }, 600)
      }
    },
    handleShowLogin() {
      // Emit event to parent (HomePage) to show login modal
      this.$emit('show-login')
    },
    getApiUrl() {
      let apiUrl = import.meta.env.VITE_CHAT_API_URL || import.meta.env.VITE_API_URL
      if (!apiUrl) {
        const hostname = window.location.hostname
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
          apiUrl = 'http://localhost:2800'
        } else {
          apiUrl = 'https://backend.4yuu.xyz'
        }
      }
      return apiUrl
    },
    logout() {
      // IMPORTANT: This function only clears messages from frontend state and localStorage
      // Messages in the database are NOT deleted and will be available on next login
      
      // Stop message polling first
      this.stopMessagePolling()
      
      // Clear all session data from localStorage (frontend only, NOT from database)
      const sessionId = this.getSessionId()
      
      // Remove all session-related localStorage items (frontend cache only)
      localStorage.removeItem('chatbot_session_id')
      if (sessionId) {
        localStorage.removeItem(`chatbot_messages_${sessionId}`)
        localStorage.removeItem(`chatbot_login_timestamp_${sessionId}`)
      }
      
      // Remove all possible session IDs from localStorage (frontend cache only)
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && (key.startsWith('chatbot_messages_') || key.startsWith('chatbot_login_timestamp_'))) {
          localStorage.removeItem(key)
        }
      }
      
      // Clear authentication data from localStorage (frontend only)
      localStorage.removeItem('chatbot_token')
      localStorage.removeItem('chatbot_user_details')
      
      // Clear component state (frontend only, database messages remain intact)
      this.isLoggedIn = false
      this.customToken = null
      this.userDetails = null
      this.messages = [] // Clear messages from frontend state only
      this.currentSessionId = null
      this.lastMessageTimestamp = 0
      this.isInitializing = false
      
      // Note: We do NOT call any API to delete messages from database
      // Messages remain in database and will be available when user logs in again
      
      // Emit logout events
      this.$emit('logout')
      window.dispatchEvent(new CustomEvent('chatbot-logout'))
    },
    async loadMessages() {
      // Don't load messages if user is not logged in
      if (!this.isLoggedIn) {
        this.messages = []
        this.isInitializing = false
        this.isLoadingMessages = false
        return
      }
      
      // Prevent multiple concurrent loads
      if (this.isLoadingMessages) {
        return
      }
      
      this.isLoadingMessages = true
      this.isInitializing = true
      try {
        // Get session ID using current session method (AI chat)
        const sessionId = this.getSessionId()
        
        // Ensure currentSessionId is set
        this.currentSessionId = sessionId
        
        // Save sessionId to localStorage for consistency
        localStorage.setItem('chatbot_session_id', sessionId)
        
        // Get login timestamp to filter messages (only show messages from this login session)
        const loginTimestampKey = `chatbot_login_timestamp_${sessionId}`
        let loginTimestamp = parseInt(localStorage.getItem(loginTimestampKey) || '0')
        
        // If no login timestamp exists, create one for fresh session
        if (!loginTimestamp) {
          loginTimestamp = Date.now()
          localStorage.setItem(loginTimestampKey, loginTimestamp.toString())
        }
        
        // Load messages from localStorage cache first (primary source)
        const savedMessages = localStorage.getItem(`chatbot_messages_${sessionId}`)
        if (savedMessages) {
          try {
            const parsedMessages = JSON.parse(savedMessages)
            // Filter messages that are after login timestamp (only show messages from this login session)
            const filteredMessages = (parsedMessages || []).filter(msg => {
              return (msg.timestamp || 0) >= loginTimestamp
            })
            
            // Reset typing states when loading from localStorage (don't show typing animation on reload)
            this.messages = filteredMessages.map(msg => {
              if (msg.sender === 'bot') {
                msg.displayText = msg.text || '' // Set displayText to full text (typing is complete)
                msg.isTyping = false // Disable typing animation
                // Show YouTube video immediately when loading from cache (no animation needed)
                if (msg.youtubeVideo) {
                  msg.showYoutubeVideo = true
                }
              }
              return msg
            })
            if (this.messages.length > 0) {
              this.lastMessageTimestamp = Math.max(...this.messages.map(m => m.timestamp || 0))
            }
            
            // Use cache as primary source - only fetch new messages from backend
            console.log(`✓ Loaded ${this.messages.length} messages from cache`)
            
            // Start polling for new messages only (using since parameter)
            if (this.messages.length > 0 && !this.messagePollingInterval && !this.isPolling) {
              this.startMessagePolling()
            }
          } catch (e) {
            console.error('Error loading saved messages:', e)
            this.messages = []
            // If cache is corrupted, fetch from backend
            await this.fetchMessagesFromBackend(loginTimestamp)
          }
        } else {
          // No cache exists, fetch from backend (first time load)
          console.log('No cache found, fetching from backend...')
          await this.fetchMessagesFromBackend(loginTimestamp)
        }
      } catch (error) {
        console.error('Error loading messages:', error)
      } finally {
        this.isInitializing = false
        this.isLoadingMessages = false
        this.$nextTick(() => {
          // Scroll to bottom with smooth animation when messages are loaded
          setTimeout(() => {
            if (this.messages.length > 0) {
              this.scrollToBottom(true, true)
            }
          }, 300)
        })
      }
    },
    async fetchMessagesFromBackend(loginTimestamp = null) {
      // Don't fetch messages if user is not logged in
      if (!this.isLoggedIn) {
        return
      }
      
      // Prevent concurrent fetch requests
      if (this.isPolling) {
        console.log('fetchMessagesFromBackend: Skipping - already polling')
        return
      }
      
      // Prevent fetching if messages already loaded recently (within 1 second)
      const now = Date.now()
      if (this.lastFetchTime && (now - this.lastFetchTime) < 1000) {
        console.log('fetchMessagesFromBackend: Skipping - recently fetched')
        return
      }
      
      this.lastFetchTime = now
      
      try {
        const apiUrl = this.getApiUrl()
        const sessionId = this.getSessionId()
        
        // Get login timestamp if not provided
        if (!loginTimestamp) {
          const loginTimestampKey = `chatbot_login_timestamp_${sessionId}`
          loginTimestamp = parseInt(localStorage.getItem(loginTimestampKey) || '0')
        }
        
        // Check session status first
        const statusResponse = await axios.get(`${apiUrl}/chat/${sessionId}/status`, {
          headers: {
            'Authorization': `Bearer ${this.customToken}`
          }
        })
        
        if (statusResponse.data && statusResponse.data.success) {
          // Only fetch new messages using 'since' parameter if we have cached messages
          // If no cache, fetch all messages (since=0)
          const sinceTimestamp = (this.messages.length > 0 && this.lastMessageTimestamp) ? this.lastMessageTimestamp : (loginTimestamp || 0)
          const messagesResponse = await axios.get(`${apiUrl}/chat/${sessionId}/messages?since=${sinceTimestamp}`, {
            headers: {
              'Authorization': `Bearer ${this.customToken}`
            }
          })
          
          if (messagesResponse.data && messagesResponse.data.success) {
            let backendMessages = messagesResponse.data.messages || []
            
            // Filter messages that are after login timestamp (only show messages from this login session)
            if (loginTimestamp > 0) {
              backendMessages = backendMessages.filter(msg => {
                return (msg.timestamp || 0) >= loginTimestamp
              })
            }
            
            // Filter to only show user and bot messages
            backendMessages = backendMessages.filter(msg => {
              return msg.sender === 'user' || msg.sender === 'bot'
            })
            
            // Merge with existing messages (avoid duplicates)
            // Use multiple criteria to check for duplicates
            const existingIds = new Set(this.messages.map(m => m.id).filter(Boolean))
            const existingMessagesMap = new Map()
            const existingContentMap = new Map() // Additional map for content-based deduplication
            
            this.messages.forEach(m => {
              if (m.id) {
                existingMessagesMap.set(m.id, m)
              } else {
                // Create unique key from timestamp + sender + text
                const key = `${m.timestamp}_${m.sender}_${(m.text || '').substring(0, 50)}`
                existingMessagesMap.set(key, m)
              }
              // Also create content-based key for stricter deduplication
              const contentKey = `${m.timestamp}_${m.sender}_${(m.text || '').trim()}`
              existingContentMap.set(contentKey, m)
            })
            
            // Only add messages that don't exist
            const newMessagesToAdd = []
            
            backendMessages.forEach(msg => {
              const msgId = msg.id || `${msg.timestamp}_${msg.sender}_${(msg.text || '').substring(0, 50)}`
              const contentKey = `${msg.timestamp}_${msg.sender}_${(msg.text || '').trim()}`
              
              // Check if message already exists using multiple criteria
              const existsById = msg.id && existingIds.has(msg.id)
              const existsByKey = existingMessagesMap.has(msgId)
              const existsByContent = existingContentMap.has(contentKey)
              
              // More strict check: exact match on timestamp, sender, and text
              const exactMatch = this.messages.find(m => 
                m.timestamp === msg.timestamp && 
                m.sender === msg.sender &&
                (m.text || '').trim() === (msg.text || '').trim()
              )
              
              if (!existsById && !existsByKey && !existsByContent && !exactMatch) {
                newMessagesToAdd.push(msg)
                if (msg.id) {
                  existingIds.add(msg.id)
                }
                existingMessagesMap.set(msgId, msg)
                existingContentMap.set(contentKey, msg)
              } else if (msg.id && existingIds.has(msg.id)) {
                // Update existing message if needed (only if ID matches)
                const index = this.messages.findIndex(m => m.id === msg.id)
                if (index !== -1) {
                  this.messages[index] = msg
                }
              }
            })
            
            // Add all new messages at once
            if (newMessagesToAdd.length > 0) {
              this.messages.push(...newMessagesToAdd)
            }
            
            // Sort by timestamp
            this.messages.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0))
            
            if (this.messages.length > 0) {
              this.lastMessageTimestamp = Math.max(...this.messages.map(m => m.timestamp || 0))
              // Save to localStorage
              this.saveMessagesToLocalStorage()
              // Start polling for new messages only if not already polling
              if (!this.messagePollingInterval && !this.isPolling) {
                this.startMessagePolling()
              }
            }
          }
        }
      } catch (error) {
          // If status check fails, try to load messages anyway
          try {
            const apiUrl = this.getApiUrl()
            const sessionId = this.getSessionId()
            
            // Ensure currentSessionId is set
            this.currentSessionId = sessionId
            
            // Get login timestamp (only show messages from this login session)
            const loginTimestampKey = `chatbot_login_timestamp_${sessionId}`
            const loginTimestamp = parseInt(localStorage.getItem(loginTimestampKey) || '0')
            
            const messagesResponse = await axios.get(`${apiUrl}/chat/${sessionId}/messages`, {
              headers: {
                'Authorization': `Bearer ${this.customToken}`
              }
            })
            
            if (messagesResponse.data && messagesResponse.data.success) {
              let backendMessages = messagesResponse.data.messages || []
              
              // Filter messages that are after login timestamp (only show messages from this login session)
              if (loginTimestamp > 0) {
                backendMessages = backendMessages.filter(msg => {
                  return (msg.timestamp || 0) >= loginTimestamp
                })
              }
              
              // Filter to only show user and bot messages
              backendMessages = backendMessages.filter(msg => {
                return msg.sender === 'user' || msg.sender === 'bot'
              })
              
              this.messages = backendMessages
              if (this.messages.length > 0) {
                this.lastMessageTimestamp = Math.max(...this.messages.map(m => m.timestamp || 0))
                this.saveMessagesToLocalStorage()
                // Start polling for new messages only if not already polling
                if (!this.messagePollingInterval && !this.isPolling) {
                  this.startMessagePolling()
                }
              }
            }
          } catch (fetchError) {
            console.log('No active session or failed to fetch messages:', fetchError)
          }
        }
    },
    saveMessagesToLocalStorage() {
      const sessionId = this.getSessionId()
      try {
        localStorage.setItem(`chatbot_messages_${sessionId}`, JSON.stringify(this.messages))
      } catch (e) {
        console.error('Error saving messages to localStorage:', e)
      }
    },
    getSessionId() {
      // Get session ID from user details (current session method for AI chat)
      // Format: session_<sanitized_user_name>
      // This ensures each user has their own session for AI chat
      const userName = this.userDetails?.NamaLengkap || this.userDetails?.Name || 'guest'
      const sanitizedUserName = userName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()
      const sessionId = `session_${sanitizedUserName}`
      
      // Set currentSessionId if not already set
      if (!this.currentSessionId) {
        this.currentSessionId = sessionId
      }
      
      return sessionId
    },
    async send() {
      // Prevent duplicate sends: check if already sending or if input is empty
      if ((!this.input.trim() && !this.selectedImage) || this.sending) {
        console.log('send() blocked: input empty or already sending', { 
          hasInput: !!this.input.trim(), 
          hasImage: !!this.selectedImage, 
          sending: this.sending 
        })
        return
      }
      
      // Set sending flag immediately to prevent duplicate requests
      this.sending = true
      
      const timestamp = Date.now()
      const userText = this.input || ''
      const imageData = this.selectedImage
      
      // Save image file before clearing
      const imageFileToSend = this.selectedImageFile
      
      // Check if message contains "double scan" and has image
      const isDoubleScan = imageFileToSend && userText.toLowerCase().includes('double scan')
      
      // Add user message to chat with animation flag
      const userMessage = { 
        id: timestamp, 
        sender: "user", 
        text: userText,
        image: imageData,
        timestamp,
        isNew: true
      }
      this.messages.push(userMessage)
      
      // Auto scroll to bottom for new user message
      this.$nextTick(() => this.scrollToBottom(true, true))
      
      // Save messages to localStorage after adding user message
      this.saveMessagesToLocalStorage()
      
      // Remove animation flag after animation completes
      setTimeout(() => {
        const msg = this.messages.find(m => m.id === timestamp)
        if (msg) msg.isNew = false
      }, 500)
      
      // Update lastMessageTimestamp immediately after adding user message
      this.lastMessageTimestamp = Math.max(this.lastMessageTimestamp || 0, timestamp)
      
      // Clear input and image
      this.input = ""
      this.removeImage()
      
      // sending flag already set above to prevent duplicates
      this.$nextTick(this.scrollToBottom)
      
      try {
        // Delay 2 seconds if double scan with image
        if (isDoubleScan) {
          await new Promise(resolve => setTimeout(resolve, 2000))
        }
        
        // Prepare form data for sending image
        const formData = new FormData()
        // Always append message, even if empty (backend will accept empty message if image exists)
        formData.append('message', userText || '')
        if (imageFileToSend) {
          formData.append('image', imageFileToSend)
        }
        
        // Get final session ID (current session method for AI chat)
        const sessionId = this.getSessionId()
        const userName = this.userDetails?.NamaLengkap || this.userDetails?.Name || 'guest'
        const apiUrl = this.getApiUrl()
        
        // Ensure currentSessionId is set
        this.currentSessionId = sessionId
        
        formData.append('session_id', sessionId)
        formData.append('user_name', userName)
        formData.append('website_domain', window.location.origin)
        formData.append('chat_mode', 'ai') // Force AI chat mode, ignore admin chat flag
        
        // Send message to AI chat endpoint
        const res = await axios.post(`${apiUrl}/chat`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        
        const reply = res?.data?.reply
        const imageDataRes = res?.data?.image
        const youtubeVideo = res?.data?.youtubeVideo
        const pinterestImage = res?.data?.pinterestImage
        const botTimestamp = Date.now()
        
        // Add bot response to chat with typing effect (AI response only)
        if (reply && reply.trim()) {
          const botMessage = {
            id: botTimestamp,
            sender: 'bot',
            text: reply,
            displayText: '', // Start empty for typing animation
            isTyping: true,
            showYoutubeVideo: false, // Hide YouTube video initially
            timestamp: botTimestamp,
            liked: false,
            disliked: false
          }
          
          // Check if this message already exists (prevent duplicate)
          const existingMessage = this.messages.find(m => 
            m.sender === 'bot' && 
            m.text === reply &&
            Math.abs((m.timestamp || 0) - botTimestamp) < 5000 // Within 5 seconds
          )
          
          if (!existingMessage) {
            // Add image if provided
            if (imageDataRes && imageDataRes.data) {
              botMessage.image = `data:${imageDataRes.mime_type};base64,${imageDataRes.data}`
            }
            
            // Add YouTube video if provided
            if (youtubeVideo) {
              botMessage.youtubeVideo = youtubeVideo
            }
            
            // Add Pinterest image if provided
            if (pinterestImage) {
              botMessage.pinterestImage = pinterestImage
              console.log('Pinterest image data:', pinterestImage)
            }
            
            this.messages.push(botMessage)
            
            // Update lastMessageTimestamp immediately to prevent polling from getting this message again
            this.lastMessageTimestamp = Math.max(this.lastMessageTimestamp || 0, botTimestamp)
            
            // Save messages to localStorage after adding new message
            this.saveMessagesToLocalStorage()
            
            // Start typing animation
            this.typeBotMessage(botTimestamp, reply)
            
            // Auto scroll to bottom for new bot message
            this.$nextTick(() => this.scrollToBottom(true, true))
          }
        }
        
        // currentSessionId already set above, ensure it's consistent
        // Start polling for new messages (AI chat only) - but wait a bit to avoid duplicate
        setTimeout(() => {
          this.startMessagePolling()
        }, 1000) // Wait 1 second before starting polling to avoid race condition
      } catch (error) {
        console.error('Error sending message:', error)
        this.messages.push({
          id: Date.now() + 1,
          sender: 'bot',
          text: 'Maaf, terjadi kesalahan. Silakan coba lagi.',
          timestamp: Date.now()
        })
      } finally {
        this.sending = false
        this.$nextTick(() => {
          this.scrollToBottom()
        })
      }
    },
    sendQuickMessage(message) {
      this.input = message
      this.send()
    },
    initSpeechRecognition() {
      // Check if browser supports Speech Recognition
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      
      if (!SpeechRecognition) {
        console.warn('Speech Recognition tidak didukung di browser ini')
        return
      }
      
      this.SpeechRecognition = SpeechRecognition
      this.recognition = new SpeechRecognition()
      
      // Configure recognition
      this.recognition.continuous = false
      this.recognition.interimResults = false
      this.recognition.lang = 'id-ID' // Indonesian language
      
      // Handle results
      this.recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        this.input = transcript
        this.isListening = false
        
        // Auto send after recognition
        this.$nextTick(() => {
          this.send()
        })
      }
      
      // Handle errors
      this.recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        this.isListening = false
        
        let errorMessage = 'Terjadi kesalahan saat mengenali suara'
        if (event.error === 'no-speech') {
          errorMessage = 'Tidak ada suara yang terdeteksi'
        } else if (event.error === 'audio-capture') {
          errorMessage = 'Tidak dapat mengakses mikrofon'
        } else if (event.error === 'not-allowed') {
          errorMessage = 'Izin mikrofon ditolak'
        }
        
        alert(errorMessage)
      }
      
      // Handle end
      this.recognition.onend = () => {
        this.isListening = false
      }
    },
    toggleVoiceInput() {
      if (!this.recognition) {
        alert('Fitur suara tidak didukung di browser ini')
        return
      }
      
      if (this.isListening) {
        this.stopVoiceInput()
      } else {
        this.startVoiceInput()
      }
    },
    startVoiceInput() {
      try {
        this.isListening = true
        this.recognition.start()
      } catch (error) {
        console.error('Error starting voice input:', error)
        this.isListening = false
        alert('Gagal memulai rekaman suara')
      }
    },
    stopVoiceInput() {
      if (this.recognition && this.isListening) {
        this.recognition.stop()
        this.isListening = false
      }
    },
    startMessagePolling() {
      // Don't start polling if user is not logged in
      if (!this.isLoggedIn) {
        return
      }
      
      // Stop existing polling first
      this.stopMessagePolling()
      
      // Add initial delay before starting polling to avoid race condition with send
      setTimeout(() => {
        if (!this.isLoggedIn) {
          return
        }
        
        this.messagePollingInterval = setInterval(async () => {
          // Check again if user is still logged in
          if (!this.isLoggedIn) {
            this.stopMessagePolling()
            return
          }
          
          // Prevent overlapping polling requests
          if (this.isPolling) {
            return
          }
          
          this.isPolling = true
          
          try {
            // Add delay before each polling request to ensure backend has processed messages
            await new Promise(resolve => setTimeout(resolve, 800))
            
            const apiUrl = this.getApiUrl()
            // Use currentSessionId if set, otherwise get fresh session ID (current session method)
            const sessionId = this.currentSessionId || this.getSessionId()
            
            // Ensure currentSessionId is set
            if (!this.currentSessionId) {
              this.currentSessionId = sessionId
            }
            
            // Get login timestamp to filter messages (only show messages from this login session)
            const loginTimestampKey = `chatbot_login_timestamp_${sessionId}`
            const loginTimestamp = parseInt(localStorage.getItem(loginTimestampKey) || '0')
            
            // Poll for new messages from AI chat
            const response = await axios.get(`${apiUrl}/chat/${sessionId}/messages?since=${this.lastMessageTimestamp}`, {
              headers: {
                'Authorization': `Bearer ${this.customToken}`
              }
            })
            
            if (response.data && response.data.success) {
              let newMessages = response.data.messages || []
              
              // Filter messages that are after login timestamp (only show messages from this login session)
              if (loginTimestamp > 0) {
                newMessages = newMessages.filter(msg => {
                  return (msg.timestamp || 0) >= loginTimestamp
                })
              }
              
              // Filter to only show user and bot messages
              newMessages = newMessages.filter(msg => {
                return msg.sender === 'user' || msg.sender === 'bot'
              })
              
              if (newMessages.length > 0) {
                // Create a Set of existing message identifiers for faster lookup
                const existingMessageIds = new Set(this.messages.map(m => {
                  // Use id if available, otherwise create unique identifier from timestamp + sender + text
                  return m.id || `${m.timestamp}_${m.sender}_${(m.text || '').substring(0, 50)}`
                }))
                
                const messagesToAdd = []
                
                newMessages.forEach(msg => {
                  // Create unique identifier for this message
                  const msgId = msg.id || `${msg.timestamp}_${msg.sender}_${(msg.text || '').substring(0, 50)}`
                  
                  // Check if message already exists using multiple criteria
                  const existsById = msg.id && this.messages.find(m => m.id === msg.id)
                  const existsByTimestampAndSender = this.messages.find(m => 
                    m.timestamp === msg.timestamp && 
                    m.sender === msg.sender &&
                    (m.text || '') === (msg.text || '')
                  )
                  const existsByKey = existingMessageIds.has(msgId)
                  
                  if (!existsById && !existsByTimestampAndSender && !existsByKey) {
                    // Add typing effect for bot messages
                    if (msg.sender === 'bot' && msg.text) {
                      msg.displayText = '' // Start empty for typing animation
                      msg.isTyping = true
                      msg.showYoutubeVideo = false // Hide YouTube video initially
                    }
                    
                    messagesToAdd.push(msg)
                    existingMessageIds.add(msgId)
                  }
                })
                
                // Add all new messages at once
                if (messagesToAdd.length > 0) {
                  messagesToAdd.forEach(msg => {
                    this.messages.push(msg)
                    this.lastMessageTimestamp = Math.max(this.lastMessageTimestamp, msg.timestamp || 0)
                    
                    // Start typing animation for bot messages
                    if (msg.sender === 'bot' && msg.text) {
                      // Ensure showYoutubeVideo is set
                      if (msg.youtubeVideo && !msg.showYoutubeVideo) {
                        msg.showYoutubeVideo = false
                      }
                      this.typeBotMessage(msg.id || msg.timestamp, msg.text)
                    } else if (msg.sender === 'bot' && msg.youtubeVideo) {
                      // If no typing animation, show video immediately after delay
                      msg.showYoutubeVideo = false
                      this.$nextTick(() => {
                        setTimeout(() => {
                          msg.showYoutubeVideo = true
                        }, 200)
                      })
                    }
                    
                    // Auto scroll to bottom for new messages from polling
                    this.$nextTick(() => this.scrollToBottom(true, false))
                  })
                  
                  // Save messages to localStorage after polling new messages
                  this.saveMessagesToLocalStorage()
                }
              }
            }
          } catch (error) {
            console.error('Error polling messages:', error)
          } finally {
            this.isPolling = false
          }
        }, 4000) // Increased polling interval to 4 seconds
      }, 2500) // Initial delay of 2.5 seconds before starting polling
    },
    stopMessagePolling() {
      if (this.messagePollingInterval) {
        clearInterval(this.messagePollingInterval)
        this.messagePollingInterval = null
      }
      this.isPolling = false
    },
    handleImageSelect(event) {
      const file = event.target.files[0]
      if (file && file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (e) => {
          this.selectedImage = e.target.result
          this.selectedImageFile = file
        }
        reader.readAsDataURL(file)
      }
    },
    removeImage() {
      this.selectedImage = null
      this.selectedImageFile = null
      if (this.$refs.fileInput) {
        this.$refs.fileInput.value = ''
      }
    },
    handlePaste(event) {
      const items = event.clipboardData?.items
      if (!items) return
      
      for (let item of items) {
        if (item.type.startsWith('image/')) {
          event.preventDefault()
          const file = item.getAsFile()
          const reader = new FileReader()
          reader.onload = (e) => {
            this.selectedImage = e.target.result
            this.selectedImageFile = file
          }
          reader.readAsDataURL(file)
          break
        }
      }
    },
    scrollToBottom(force = false, smooth = false) {
      this.$nextTick(() => {
        if (this.$refs.messagesEl) {
          const messagesEl = this.$refs.messagesEl
          
          // If force is true, always scroll (for new messages)
          if (force) {
            if (smooth) {
              messagesEl.scrollTo({
                top: messagesEl.scrollHeight,
                behavior: 'smooth'
              })
            } else {
              messagesEl.scrollTop = messagesEl.scrollHeight
            }
            return
          }
          
          // Check if user is already near the bottom (within 150px)
          const scrollBottom = messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight
          const isNearBottom = scrollBottom < 150
          
          // Only auto-scroll if user is already near the bottom
          if (isNearBottom) {
            messagesEl.scrollTop = messagesEl.scrollHeight
          }
        }
      })
    },
    formatTime(timestamp) {
      if (!timestamp) return ''
      const date = new Date(timestamp)
      const hours = date.getHours().toString().padStart(2, '0')
      const minutes = date.getMinutes().toString().padStart(2, '0')
      return `${hours}:${minutes}`
    },
    handleLike(msg) {
      msg.liked = !msg.liked
      if (msg.liked) msg.disliked = false
    },
    handleDislike(msg) {
      msg.disliked = !msg.disliked
      if (msg.disliked) msg.liked = false
    },
    handleCopy(msg) {
      if (msg.text) {
        navigator.clipboard.writeText(msg.text)
      }
    },
    async downloadImage(imageUrl) {
      try {
        // Use proxy endpoint to avoid CORS issues
        // Use chat backend (port 2800) because download-image endpoint is in backendAI
        const apiUrl = getChatApiUrl()
        const proxyUrl = `${apiUrl}/api/download-image?url=${encodeURIComponent(imageUrl)}`
        
        // Fetch image through proxy as blob
        const response = await fetch(proxyUrl, {
          method: 'GET',
          headers: {
            'Accept': 'image/*,*/*;q=0.8'
          }
        })
        
        if (!response.ok) {
          throw new Error(`Failed to download: ${response.status} ${response.statusText}`)
        }
        
        // Get blob from response
        const blob = await response.blob()
        
        // Get filename from Content-Disposition header or use default
        const contentDisposition = response.headers.get('content-disposition')
        let filename = 'BramArchiver.jpg' // Default filename
        
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
          if (filenameMatch && filenameMatch[1]) {
            filename = filenameMatch[1].replace(/['"]/g, '')
          }
        }
        
        // Create blob URL and trigger download
        const blobUrl = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = blobUrl
        link.download = filename
        link.style.display = 'none'
        
        // Append to body, click, and remove
        document.body.appendChild(link)
        link.click()
        
        // Clean up
        setTimeout(() => {
          document.body.removeChild(link)
          window.URL.revokeObjectURL(blobUrl)
        }, 100)
      } catch (error) {
        console.error('Error downloading image:', error)
        alert('Gagal mengunduh gambar. Silakan coba lagi.')
      }
    },
    getYouTubeEmbedUrl(videoId) {
      if (!videoId) return ''
      return `https://www.youtube.com/embed/${videoId}`
    },
    formatBotMessage(text) {
      if (!text) return ''
      
      // Escape HTML untuk keamanan
      let formatted = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
      
      // Convert markdown bold (**text**) to <strong>
      formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      
      // Convert bullet point (* text) to dash (- text)
      // Match * at start of line followed by space
      formatted = formatted.replace(/^\*\s+/gm, '- ')
      
      // Convert line breaks to <br>
      formatted = formatted.replace(/\n/g, '<br>')
      
      return formatted
    },
    typeBotMessage(messageId, fullText) {
      const message = this.messages.find(m => m.id === messageId)
      if (!message) return
      
      // Start with empty text to ensure buttons are positioned correctly
      message.displayText = ''
      
      // Force DOM update to render buttons in correct position before typing starts
      this.$nextTick(() => {
        // Wait a bit longer to ensure buttons are fully rendered and positioned
        setTimeout(() => {
          let currentIndex = 0
          
          // Variable speed for smoother typing effect
          const getTypingSpeed = (char, nextChar) => {
            // Very fast for spaces
            if (char === ' ' || char === '\n') return 3
            // Slower for punctuation
            if (/[.,!?;:]/.test(char)) return 50
            // Fast for letters/numbers
            if (/[a-zA-Z0-9]/.test(char)) return 12
            // Default speed
            return 15
          }
          
          const typeNextChar = () => {
            if (currentIndex < fullText.length) {
              const char = fullText[currentIndex]
              const nextChar = currentIndex + 1 < fullText.length ? fullText[currentIndex + 1] : null
              
              // Add character smoothly
              message.displayText = fullText.substring(0, currentIndex + 1)
              currentIndex++
              
              // Auto scroll during typing (only if near bottom)
              this.$nextTick(() => {
                this.scrollToBottom(false, false)
              })
              
              // Schedule next character with variable speed
              const speed = getTypingSpeed(char, nextChar)
              setTimeout(typeNextChar, speed)
            } else {
              // Typing complete
              message.displayText = fullText
              message.isTyping = false
              
              // Show YouTube video after typing completes with delay (like input search effect)
              if (message.youtubeVideo) {
                message.showYoutubeVideo = false
                this.$nextTick(() => {
                  setTimeout(() => {
                    message.showYoutubeVideo = true
                  }, 200) // Hide delay before showing video
                })
              } else {
                message.showYoutubeVideo = true
              }
              
              // Save messages to localStorage after typing completes
              this.saveMessagesToLocalStorage()
              // Auto scroll to bottom after typing completes
              this.$nextTick(() => this.scrollToBottom(true, false))
            }
          }
          
          // Start typing
          typeNextChar()
        }, 250) // Increased delay to ensure buttons are positioned correctly
      })
      
      // Auto scroll immediately
      this.$nextTick(() => {
        this.scrollToBottom(true, true)
      })
    },
    handleImageError(event, image) {
      console.error('Failed to load Pinterest image:', {
        image,
        src: event.target.src
      })
      const imgElement = event.target
      if (imgElement) {
        imgElement.style.display = 'none'
        const placeholder = imgElement.nextElementSibling
        if (placeholder && placeholder.classList.contains('pinterest-image-placeholder')) {
          placeholder.style.display = 'flex'
        }
      }
    },
    handleImageLoad(event) {
      console.log('Pinterest image loaded successfully:', event.target.src)
    },
    getPinterestImageUrl(image) {
      if (!image) return ''
      
      const possibleFields = [
        'imageUrl', 'image_url', 'image', 'thumbnail', 'thumbnailUrl', 'thumbnail_url',
        'url', 'mediaUrl', 'media_url', 'originalUrl', 'original_url', 'src'
      ]
      
      for (const field of possibleFields) {
        if (image[field] && typeof image[field] === 'string' && image[field].startsWith('http')) {
          return image[field]
        }
      }
      
      return ''
    },
    getPinterestImagesArray(pinterestImage) {
      if (!pinterestImage) return []
      if (Array.isArray(pinterestImage)) {
        return pinterestImage
      }
      return [pinterestImage]
    }
  }
}
</script>

<style scoped>
.chatbot-page {
  width: 100%;
  height: calc(100vh - 70px);
  display: flex;
  flex-direction: column;
  background: transparent;
  padding: 0;
  margin: 0;
  position: relative;
  overflow: hidden;
}

.chatbot-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: transparent;
  overflow: hidden;
  margin: 0;
  position: relative;
}

/* Login View */
.login-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  height: 100%;
  overflow: hidden;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  box-sizing: border-box;
  z-index: 9999;
  pointer-events: auto;
}

.login-content-simple {
  position: fixed;
  top: 50%;
  left: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24px;
  text-align: center;
  z-index: 10000;
  /* Transform akan di-handle oleh transition animation */
  transform: translate(-50%, -50%);
  pointer-events: auto;
}

.login-text {
  font-size: 16px;
  color: #64748b;
  margin: 0;
}

.login-btn-simple {
  padding: 12px 32px;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  min-width: 120px;
}

.login-btn-simple:hover:not(:disabled) {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.login-btn-simple:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Login Button Slide Up Animation */
.login-slide-up-enter-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.login-slide-up-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.login-slide-up-enter-from {
  opacity: 0;
  transform: translate(-50%, calc(-50% + 50px)) scale(0.95);
}

.login-slide-up-leave-to {
  opacity: 0;
  transform: translate(-50%, calc(-50% - 20px)) scale(0.95);
}

.login-slide-up-enter-to,
.login-slide-up-leave-from {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1);
}

.login-form-minimal {
  width: 100%;
  max-width: 400px;
  margin-top: 16px;
}

.login-form-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.login-form-actions .login-btn {
  flex: 1;
}

.cancel-btn {
  padding: 12px 24px;
  background: #f3f4f6;
  color: #374151;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-btn:hover:not(:disabled) {
  background: #e5e7eb;
}

.cancel-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 8px;
}

.login-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 15px;
  outline: none;
  transition: all 0.2s;
}

.login-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.login-btn {
  width: 100%;
  padding: 12px 24px;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.login-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-message {
  background: #fee2e2;
  color: #991b1b;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 14px;
}

.login-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

/* Chat View */
.chat-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  position: relative;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 200px 0 120px 0;
  background: transparent;
  width: 100%;
  box-sizing: border-box;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: #64748b;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 16px;
}

.empty-state {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 40px;
  text-align: center;
  color: #64748b;
  background: transparent;
  border-radius: 16px;
  box-shadow: none;
  z-index: 100;
  max-width: 500px;
  width: calc(100% - 48px);
  margin: 0 24px;
  box-sizing: border-box;
}

.empty-state svg {
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-state p {
  font-size: 18px;
  font-weight: 600;
  color: #0f172a;
  margin: 0 0 4px 0;
  text-align: center;
  width: 100%;
}

.empty-hint {
  font-size: 14px;
  color: #94a3b8;
  text-align: center;
  width: 100%;
  display: block;
}

.message-row {
  margin-bottom: 16px;
  padding: 0 16px;
  max-width: 728px;
  margin-left: auto;
  margin-right: auto;
  position: relative;
  z-index: 1; /* Ensure same layer for all messages */
}

.system-notification {
  text-align: center;
  margin: 12px 0;
}

.notification-text {
  display: inline-block;
  padding: 6px 12px;
  background: rgba(0, 0, 0, 0.05);
  color: #64748b;
  border-radius: 12px;
  font-size: 12px;
}

.bot-message-wrapper {
  max-width: 100%;
  margin-right: 0;
  margin-left: 0;
  width: 100%;
  position: relative;
  z-index: 1; /* Ensure same layer as other content */
}

.bot-message-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.bot-message-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  overflow: hidden;
  background: #f3f4f6;
}

.avatar-img-small {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.bot-message-sender {
  font-size: 13px;
  font-weight: 500;
  color: #64748b;
}

.bot-message-text {
  font-size: 15px;
  line-height: 1.5;
  color: #0f172a;
  word-wrap: break-word;
  max-width: 100%;
  margin-bottom: 8px;
}

.bot-text {
  display: inline;
  opacity: 1;
}

.bot-text.typing-animation {
  /* Smooth typing effect - text appears character by character via JavaScript */
  will-change: contents;
}

.bot-text.text-hidden {
  opacity: 0;
  visibility: hidden;
  height: 0;
  overflow: hidden;
}

.bot-text strong {
  font-weight: 600;
  color: #0f172a;
}

.typing-cursor {
  display: inline-block;
  color: #3b82f6;
  animation: blink 1s infinite;
  margin-left: 2px;
  font-weight: 300;
}

@keyframes blink {
  0%, 50% {
    opacity: 1;
  }
  51%, 100% {
    opacity: 0;
  }
}

.message-bubble {
  padding: 12px 16px;
  border-radius: 12px;
  max-width: 100%;
  word-wrap: break-word;
  position: relative;
}

.message-bubble.bot {
  background: transparent;
  border: none;
  padding: 0;
}

.user-message-wrapper {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  margin-left: auto;
  max-width: 65%;
}

.user-message-wrapper.message-enter {
  animation: messageSlideIn 0.3s ease-out;
}

@keyframes messageSlideIn {
  0% {
    opacity: 0;
    transform: translateY(10px) scale(0.95);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.message-bubble.user {
  background: #3b82f6;
  color: #ffffff;
  border-bottom-right-radius: 4px;
  margin-right: 0;
  max-width: 100%;
  width: fit-content;
  display: inline-block;
}

.message-text {
  font-size: 15px;
  line-height: 1.5;
  color: inherit;
}

.message-image-wrapper {
  position: relative;
  margin-top: 8px;
  border-radius: 8px;
  overflow: hidden;
}

.message-image {
  max-width: 100%;
  height: auto;
  display: block;
}

/* YouTube Video Slide Up Animation - Similar to input search */
.youtube-slide-up-enter-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.youtube-slide-up-leave-active {
  transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
}

.youtube-slide-up-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

.youtube-slide-up-leave-to {
  opacity: 0;
  transform: translateY(-20px) scale(0.95);
}

.youtube-slide-up-enter-to,
.youtube-slide-up-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}

.youtube-preview-wrapper {
  margin-top: 12px;
  margin-bottom: 8px;
  width: 100%;
  max-width: 560px;
}

.youtube-preview {
  position: relative;
  width: 100%;
  padding-bottom: 56.25%; /* 16:9 aspect ratio */
  height: 0;
  overflow: hidden;
  border-radius: 12px;
  background: #000;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.youtube-iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: none;
  border-radius: 12px;
}

.pinterest-preview-wrapper {
  margin-top: 12px;
  margin-bottom: 8px;
  /* Use same margin as message-row for consistent alignment */
  /* Match message-row padding: 16px left/right on desktop */
  margin-left: -16px; /* Negative margin to break out from bot-message-wrapper */
  margin-right: -16px; /* Negative margin to break out from bot-message-wrapper */
  padding-left: 16px; /* Match message-row padding */
  padding-right: 16px; /* Match message-row padding */
  width: calc(100% + 32px); /* Extend to compensate negative margins */
  position: relative;
  z-index: 1; /* Ensure same layer as other content */
}

.pinterest-images-container {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 8px;
  padding-left: 0;
  padding-right: 0;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
  -webkit-overflow-scrolling: touch;
  width: 100%;
}

.pinterest-images-container::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Opera */
}

.pinterest-preview-item {
  flex: 0 0 auto;
  width: 280px;
  min-width: 280px;
  max-width: 280px;
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  z-index: 1; /* Ensure same layer as other content */
}

.pinterest-image-wrapper {
  position: relative;
  width: 100%;
  flex-shrink: 0;
  overflow: hidden;
}

.pinterest-image {
  width: 100%;
  height: auto;
  display: block;
  max-height: 400px;
  min-height: 200px;
  object-fit: cover;
  background: #f3f4f6;
  cursor: default;
}

.pinterest-download-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 6px;
  background: rgba(0, 0, 0, 0.6);
  border: none;
  border-radius: 6px;
  color: #ffffff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  z-index: 10;
}

.pinterest-download-btn:hover:not(:disabled) {
  background: rgba(0, 0, 0, 0.8);
  transform: scale(1.05);
}

.pinterest-download-btn:active:not(:disabled) {
  transform: scale(0.95);
}

.pinterest-download-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pinterest-image-placeholder {
  width: 100%;
  min-height: 200px;
  max-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
  color: #9ca3af;
  font-size: 14px;
  flex-shrink: 0;
}

.pinterest-title {
  padding: 12px 16px;
  font-size: 14px;
  color: #374151;
  line-height: 1.5;
  border-top: 1px solid #e5e7eb;
  flex-shrink: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

.download-image-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 6px;
  background: rgba(0, 0, 0, 0.6);
  color: #ffffff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.download-image-btn:hover:not(:disabled) {
  background: rgba(0, 0, 0, 0.8);
  transform: scale(1.05);
}

.download-image-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.bot-message-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 0;
  flex-wrap: wrap;
}

.bot-message-actions .message-time {
  margin-left: 0;
}

.message-action-btn {
  padding: 4px 8px;
  background: transparent;
  border: none;
  color: #64748b;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.message-action-btn:hover:not(:disabled) {
  background: #f3f4f6;
}

.message-action-btn.active {
  color: #3b82f6;
}

.message-action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.message-time {
  font-size: 11px;
  color: #94a3b8;
  margin-left: 0;
  white-space: nowrap;
}

.user-message-time {
  font-size: 11px;
  color: #94a3b8;
  margin-top: 4px;
  margin-right: 0;
  margin-left: auto;
  display: block;
  text-align: right;
}

.typing-indicator {
  display: flex;
  gap: 4px;
  padding: 8px 0;
}

.typing-indicator span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #94a3b8;
  animation: typing 1.4s infinite;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.4s;
}

.image-preview-container {
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
  background: #ffffff;
}

.image-preview {
  position: relative;
  display: inline-block;
  max-width: 200px;
}

.image-preview img {
  max-width: 100%;
  border-radius: 8px;
}

.remove-image-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 24px;
  height: 24px;
  background: #ef4444;
  color: #ffffff;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.remove-image-btn:hover:not(:disabled) {
  background: #dc2626;
  transform: scale(1.1);
}

.remove-image-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quick-messages-container {
  position: fixed;
  bottom: 90px;
  left: 0;
  right: 0;
  padding: 12px 0 16px 0;
  background: transparent;
  z-index: 999;
  max-width: 100vw;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  align-items: center;
}

.quick-messages-scroll {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  overflow-y: hidden;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 728px;
  padding: 0 16px;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
}

.quick-messages-scroll::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Opera */
}

.quick-message-btn {
  padding: 10px 18px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  color: #1f2937;
  border: 1.5px solid rgba(229, 231, 235, 0.8);
  border-radius: 24px;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  flex-shrink: 0;
}

.quick-message-btn:hover:not(:disabled) {
  background: rgba(249, 250, 251, 0.95);
  border-color: rgba(209, 213, 219, 0.9);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transform: translateY(-1px);
}

.quick-message-btn:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.quick-message-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

/* Input Bar Slide Up Animation - Similar to search bar */
.input-slide-up-enter-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.input-slide-up-leave-active {
  transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1); /* Faster hide animation */
}

.input-slide-up-enter-from {
  opacity: 0;
  transform: translateY(100px) scale(0.9);
}

.input-slide-up-leave-to {
  opacity: 0;
  transform: translateY(100px) scale(0.9); /* Move down quickly when hiding */
}

.input-slide-up-enter-to,
.input-slide-up-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}

.input-bar-container {
  position: fixed !important;
  bottom: 0 !important;
  left: 0 !important;
  right: 0 !important;
  padding: 16px 24px 24px 24px;
  background: transparent;
  z-index: 1000;
  max-width: 100vw;
  box-sizing: border-box;
  pointer-events: auto;
  margin: 0 !important;
  width: 100% !important;
}

.input-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 728px;
  width: 100%;
  margin: 0 auto;
  padding: 10px 16px;
  background: #ffffff;
  border: 1px solid #dadce0;
  border-radius: 24px;
  box-shadow: none;
  transition: border-color 0.2s ease;
}

.input-bar:focus-within {
  border-color: #4285f4;
  background: #ffffff;
  box-shadow: none;
}

.input-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.input-icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  cursor: pointer;
  transition: color 0.2s;
  padding: 4px;
  border-radius: 50%;
  flex-shrink: 0;
}

.input-icon-btn:hover:not(:disabled) {
  color: #1a73e8;
  background: #f1f3f4;
}

.chat-input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 15px;
  color: #0f172a;
  padding: 4px 0;
  min-width: 0;
  line-height: 1.5;
}

.chat-input::placeholder {
  color: #94a3b8;
}

.send-btn {
  width: 40px;
  height: 40px;
  min-width: 40px;
  min-height: 40px;
  background: #1a73e8;
  color: #ffffff;
  border: none;
  border-radius: 50%;
  position: relative;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  flex-shrink: 0;
  box-shadow: 0 1px 2px 0 rgba(60, 64, 67, 0.3), 0 1px 3px 1px rgba(60, 64, 67, 0.15);
}

.send-btn:hover:not(:disabled) {
  background: #1557b0;
  box-shadow: 0 2px 4px 0 rgba(60, 64, 67, 0.3), 0 2px 6px 2px rgba(60, 64, 67, 0.15);
  transform: translateY(-1px);
}

.send-btn:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: 0 1px 2px 0 rgba(60, 64, 67, 0.3), 0 1px 3px 1px rgba(60, 64, 67, 0.15);
}

.send-btn:disabled {
  opacity: 0.38;
  cursor: not-allowed;
  background: #dadce0;
  box-shadow: none;
  transform: none;
}

.send-loading {
  display: flex;
  align-items: center;
  justify-content: center;
}

.voice-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  min-width: 40px;
  min-height: 40px;
  border: none;
  background: transparent;
  color: #5f6368;
  cursor: pointer;
  border-radius: 50%;
  transition: all 0.2s ease;
  position: relative;
  flex-shrink: 0;
}

.voice-btn:hover:not(:disabled) {
  background: rgba(60, 64, 67, 0.08);
  color: #1a73e8;
}

.voice-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.voice-btn.listening {
  background: #ea4335;
  color: #ffffff;
  animation: pulse 1.5s ease-in-out infinite;
}

.voice-btn.listening:hover {
  background: #d33b2c;
}

.voice-pulse {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: rgba(234, 67, 53, 0.4);
  animation: pulse-ring 1.5s ease-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

@keyframes pulse-ring {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}

/* Smooth transition for button switching */
.button-fade-enter-active,
.button-fade-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.button-fade-enter-from {
  opacity: 0;
  transform: scale(0.8) translateX(10px);
}

.button-fade-leave-to {
  opacity: 0;
  transform: scale(0.8) translateX(-10px);
}

.button-fade-enter-to,
.button-fade-leave-from {
  opacity: 1;
  transform: scale(1) translateX(0);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
    opacity: 0.7;
  }
  30% {
    transform: translateY(-8px);
    opacity: 1;
  }
}

/* Scrollbar - Transparent */
.messages {
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
}

.messages::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Opera */
}

@media (max-width: 1024px) {
  .chatbot-page {
    height: calc(100vh - 70px);
    padding: 0;
  }
  
  .chatbot-container {
    border-radius: 0;
    height: 100%;
  }
  
  .messages {
    padding: 100px 0 -24px 0;
    max-width: 100%;
  }
  
  .message-row {
    padding: 0 8px;
    max-width: 100%;
  }
  
  .input-bar-container {
    padding: 16px 8px 20px 8px !important;
  }
  
  .input-bar {
    padding: 6px 10px;
  }
  
  .quick-messages-container {
    padding: 10px 0 14px 0;
    justify-content: flex-start;
  }
  
  .quick-messages-scroll {
    padding: 0 8px;
    max-width: 100%;
    justify-content: flex-start;
  }
  
  .bot-message-wrapper {
    max-width: 100%;
    margin-right: 0;
    margin-left: 0;
    width: 100%;
  }
  
  .user-message-wrapper {
    max-width: 85%;
  }
  
  .empty-state {
    width: calc(100% - 32px);
    margin: 0 16px;
    padding: 50px 30px;
  }
  
  .pinterest-preview-wrapper {
    /* Break out from bot-message-wrapper for tablet */
    /* Match message-row padding: 8px left/right on tablet */
    margin-left: -8px; /* Negative margin to break out from bot-message-wrapper */
    margin-right: -8px; /* Negative margin to break out from bot-message-wrapper */
    padding-left: 8px; /* Match message-row padding */
    padding-right: 8px; /* Match message-row padding */
    width: calc(100% + 16px); /* Extend to compensate negative margins */
  }
  
  .pinterest-images-container {
    padding-left: 0;
    padding-right: 0;
    width: 100%;
  }
  
  .pinterest-preview-item {
    width: 240px;
    min-width: 240px;
    max-width: 240px;
  }
  
  .pinterest-image {
    max-height: 300px;
    min-height: 150px;
  }
}

@media (max-width: 768px) {
  .chatbot-page {
    height: calc(100vh - 70px);
  }
  
  .login-view {
    padding: 24px 16px;
  }
  
  .login-text {
    font-size: 14px;
  }
  
  .login-btn-simple {
    padding: 10px 24px;
    font-size: 15px;
  }
  
  .login-form-minimal {
    max-width: 100%;
  }
  
  .messages {
    padding: 290px 0 100px 0;
    max-width: 100%;
  }
  
  .message-row {
    padding: 0 8px;
    max-width: 100%;
  }
  
  .input-bar-container {
    padding: 16px 8px 24px 8px !important;
  }
  
  .quick-messages-scroll {
    padding: 0 8px;
  }
  
  .bot-message-wrapper {
    max-width: 100%;
    margin-right: 0;
    margin-left: 0;
    width: 100%;
  }
  
  .user-message-wrapper {
    max-width: 90%;
  }
  
  .message-bubble {
    padding: 10px 14px;
    font-size: 14px;
  }
  
  .input-bar-container {
    padding: 12px 16px 16px 16px;
  }
  
  .input-bar {
    padding: 6px 10px;
    border-radius: 24px;
  }
  
  .chat-input {
    font-size: 14px;
  }
  
  .send-btn {
    width: 32px;
    height: 32px;
  }
  
  .send-btn svg {
    width: 16px;
    height: 16px;
  }
  
  .quick-messages-container {
    bottom: 85px;
    padding: 10px 0 14px 0;
    justify-content: flex-start;
  }
  
  .quick-messages-scroll {
    padding: 0 8px;
    max-width: 100%;
    justify-content: flex-start;
  }
  
  .quick-message-btn {
    padding: 6px 12px;
    font-size: 13px;
  }
  
  .message-row {
    padding: 0 8px;
  }
  
  .pinterest-preview-wrapper {
    /* Break out from bot-message-wrapper for mobile */
    /* Match message-row padding: 8px left/right on mobile */
    margin-left: -8px; /* Negative margin to break out from bot-message-wrapper */
    margin-right: -8px; /* Negative margin to break out from bot-message-wrapper */
    padding-left: 8px; /* Match message-row padding */
    padding-right: 8px; /* Match message-row padding */
    width: calc(100% + 16px); /* Extend to compensate negative margins */
  }
  
  .pinterest-images-container {
    padding-left: 0;
    padding-right: 0;
    width: 100%;
  }
  
  .input-bar-container {
    padding: 16px 8px 24px 8px !important;
  }
  
  .empty-state {
    width: calc(100% - 32px);
    margin: 0 16px;
    padding: 40px 24px;
    max-width: 400px;
  }
  
  .empty-state p {
    font-size: 16px;
  }
  
  .empty-hint {
    font-size: 13px;
  }
  
  .pinterest-preview-item {
    width: 200px;
    min-width: 200px;
    max-width: 200px;
  }
  
  .pinterest-image {
    max-height: 250px;
    min-height: 120px;
  }
  
  .pinterest-title {
    padding: 8px 12px;
    font-size: 12px;
  }
  
  .pinterest-images-container {
    gap: 12px;
  }
}
</style>

