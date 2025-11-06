<template>
  <div class="admin-dashboard-container">
    <!-- Dashboard Layout -->
    <div v-if="isLoggedIn" class="dashboard-layout">
      <!-- Mobile Overlay -->
      <div 
        v-if="sidebarMobileOpen" 
        class="mobile-overlay" 
        @click="toggleSidebar"
      ></div>
      
      <AdminSidebar 
        :current-page="currentPage"
        :is-collapsed="sidebarCollapsed"
        :mobile-open="sidebarMobileOpen"
        @navigate="handleNavigate"
        @toggle-collapse="toggleSidebar"
        @logout="handleLogout"
      />
      
      <div class="dashboard-content">
        <AdminHeader 
          :page-title="pageTitle"
          :user-name="adminName"
          :user-email="adminEmail"
          :user-photo-url="adminPhotoURL"
          :user-tlp="adminTlp"
          :user-nik="adminNIK"
          :is-logged-in="isLoggedIn"
          :current-page="currentPage"
          :sidebar-collapsed="sidebarCollapsed"
          @toggle-sidebar="toggleSidebar"
          @navigate="handleNavigate"
          @logout="handleLogout"
          @photo-uploaded="handlePhotoUploaded"
        />
        
        <main class="main-content">
          <!-- Dashboard Page -->
          <DashboardPage 
            v-if="currentPage === 'dashboard'"
            :stats="dashboardStats"
            @navigate="handleNavigate"
          />
          
          <!-- Videos Page -->
          <VideosPage 
            v-else-if="currentPage === 'videos'"
            :videos="videos"
            :loading="loadingVideos"
            @add-video="handleAddVideo"
            @edit-video="handleEditVideo"
            @delete-video="handleDeleteVideo"
          />
          
          <!-- Video Upload Modal -->
          <VideoUploadModal
            v-if="showVideoModal"
            :is-edit="!!editingVideo"
            :video="editingVideo"
            @close="closeVideoModal"
            @submit="handleVideoSubmit"
            @update="handleVideoUpdate"
          />
          
          <!-- File Upload Modal -->
          <FileUploadModal
            v-if="showFileModal"
            @close="closeFileModal"
            @uploaded="handleFileUploaded"
          />
          
          <!-- Files Page -->
          <FilesPage 
            ref="filesPage"
            v-else-if="currentPage === 'files'"
            :files="files"
            :sidebar-mobile-open="sidebarMobileOpen"
            @upload-file="handleUploadFile"
            @download-file="handleDownloadFile"
            @delete-file="handleDeleteFile"
            @rename-file="handleRenameFile"
          />
          
          <!-- Chats Page -->
          <ChatsPage 
            v-else-if="currentPage === 'chats'"
            :admin-chats="adminChats"
            :active-users="activeUsers"
            :selected-chat="selectedChat"
            @select-chat="handleChatSelect"
            @close-admin-chat="closeAdminChat"
            @send-message="sendMessage"
            @handle-image-select="handleImageSelect"
            @remove-image="removeImage"
            @download-image="downloadImage"
            @open-export-modal="showExportModal = true"
            @export-session="exportSelectedSession"
          />
          
          <!-- Users Page -->
          <UsersPage 
            v-else-if="currentPage === 'users'"
            :users="users"
            :loading="loadingUsers"
            @update-role="handleUpdateRole"
          />
          
          <!-- Settings Page -->
          <SettingsPage 
            v-else-if="currentPage === 'settings'"
            @settings-saved="handleSettingsSaved"
            @change-password="handleChangePassword"
          />
        </main>
      </div>
    </div>
    
    <!-- Export Modal -->
    <div v-if="showExportModal && currentPage === 'chats'" class="export-modal-overlay" @click="showExportModal = false">
      <div class="export-modal" @click.stop>
        <div class="export-modal-header">
          <h3>Export Chat</h3>
          <button @click="showExportModal = false" class="export-modal-close">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div class="export-modal-content">
          <div class="export-search-wrapper">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
            <input
              v-model="exportSessionSearch"
              type="text"
              placeholder="Cari session..."
              class="export-search-input"
            />
          </div>
          <div class="export-session-list">
            <div v-if="filteredExportSessions.length === 0" class="empty-export-list">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
              </svg>
              <p>Tidak ada session untuk diekspor</p>
            </div>
            <div
              v-for="session in filteredExportSessions"
              :key="session.sessionId"
              class="export-session-item"
              @click="exportSelectedSession(session)"
            >
              <div class="export-session-avatar">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
              </div>
              <div class="export-session-info">
                <div class="export-session-name">{{ session.userName }}</div>
                <div class="export-session-id">{{ session.sessionId }}</div>
              </div>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="export-icon">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import AdminSidebar from './admin/AdminSidebar.vue'
import AdminHeader from './admin/AdminHeader.vue'
import DashboardPage from './admin/pages/DashboardPage.vue'
import VideosPage from './admin/pages/VideosPage.vue'
import FilesPage from './admin/pages/FilesPage.vue'
import ChatsPage from './admin/pages/ChatsPage.vue'
import SettingsPage from './admin/pages/SettingsPage.vue'
import UsersPage from './admin/pages/UsersPage.vue'
import VideoUploadModal from './admin/components/VideoUploadModal.vue'
import FileUploadModal from './admin/components/FileUploadModal.vue'
import axios from 'axios'

export default {
  name: 'AdminDashboardNew',
  components: {
    AdminSidebar,
    AdminHeader,
    DashboardPage,
    VideosPage,
    FilesPage,
    ChatsPage,
    SettingsPage,
    UsersPage,
    VideoUploadModal,
    FileUploadModal
  },
  data() {
    return {
      isLoggedIn: false,
      currentPage: (() => {
        // Load current page from URL hash or localStorage on init
        if (typeof window !== 'undefined') {
          const hash = window.location.hash
          if (hash && hash !== '#' && hash !== '') {
            const hashParts = hash.replace('#', '').split('/').filter(p => p)
            if (hashParts.length > 0 && ['dashboard', 'videos', 'files', 'chats', 'users', 'settings'].includes(hashParts[0])) {
              return hashParts[0]
            }
          }
          const savedPage = localStorage.getItem('admin_currentPage')
          if (savedPage && ['dashboard', 'videos', 'files', 'chats', 'users', 'settings'].includes(savedPage)) {
            return savedPage
          }
        }
        return 'dashboard'
      })(),
      selectedChatId: null, // Store selected chat ID for persistence
      sidebarCollapsed: false,
      sidebarMobileOpen: false,
      adminName: 'Admin',
      adminEmail: '',
      adminPhotoURL: '',
      adminTlp: '',
      adminNIK: '',
      deletingVideoId: null,
      deletingFileId: null,
      dashboardStats: {
        totalVideos: 0,
        totalFiles: 0,
        totalChats: 0,
        totalUsers: 0
      },
      videos: [],
      showVideoModal: false,
      editingVideo: null,
      loadingVideos: false,
      users: [],
      loadingUsers: false,
      files: [],
      showFileModal: false,
      loadingFiles: false,
      adminChats: [],
      activeUsers: [],
      selectedChat: null,
      pollingInterval: null,
      showExportModal: false,
      exportSessionSearch: '',
      allSessions: []
    }
  },
  computed: {
    pageTitle() {
      const titles = {
        dashboard: 'Dashboard',
        videos: 'Video Management',
        files: 'File Management',
        chats: 'Chat Management',
        users: 'User Management',
        settings: 'Profile'
      }
      return titles[this.currentPage] || 'Dashboard'
    },
    filteredExportSessions() {
      if (!this.exportSessionSearch.trim()) {
        return this.allSessions
      }
      const query = this.exportSessionSearch.toLowerCase()
      return this.allSessions.filter(session =>
        session.userName.toLowerCase().includes(query) ||
        session.sessionId.toLowerCase().includes(query)
      )
    }
  },
  mounted() {
    // Check if user is already logged in (unified - only chatbot_token)
    const chatbotToken = localStorage.getItem('chatbot_token')
    if (!chatbotToken) {
      // If no token, redirect to home (login should be done from main page)
      console.log('AdminDashboard: No token found, redirecting to home')
      window.location.href = '/'
      return
    }
    
    // Check if user has admin role
    const chatbotUserDetails = JSON.parse(localStorage.getItem('chatbot_user_details') || '{}')
    const role = chatbotUserDetails?.Role || chatbotUserDetails?.role || 'user'
    const isAdmin = role.toLowerCase() === 'admin'
    
    if (!isAdmin) {
      // If user is not admin, redirect to home
      console.log('AdminDashboard: User is not admin, redirecting to home')
      window.location.href = '/'
      return
    }
    
    // User is logged in and is admin, initialize dashboard
    const userProfile = JSON.parse(localStorage.getItem('user_profile') || '{}')
    
    // Use chatbot_user_details for profile data
    const userDetails = chatbotUserDetails
    
    this.isLoggedIn = true
    this.adminName = userDetails?.NamaLengkap || userDetails?.Name || 'Admin'
    this.adminEmail = userDetails?.Email || ''
    this.adminPhotoURL = userDetails?.PhotoURL || userProfile?.photoURL || ''
    this.adminTlp = userDetails?.Tlp || ''
    this.adminNIK = userDetails?.NIK || userDetails?.Nik || ''
    this.startPolling()
    this.loadDashboardData()
    this.loadVideos()
    this.loadFiles()
    this.loadUsers()
    
    // Load page state from URL hash or localStorage
    this.loadPageStateFromURL()
    
    // Load selected chat if exists
    const savedChatId = localStorage.getItem('admin_selectedChatId')
    if (savedChatId && this.currentPage === 'chats') {
      // Will be loaded after chats are fetched
      this.selectedChatId = savedChatId
    }
    
    // Handle window resize for mobile sidebar
    this.handleResize = () => {
      if (window.innerWidth > 1024) {
        // On desktop, close mobile sidebar if open
        this.sidebarMobileOpen = false
      }
    }
    window.addEventListener('resize', this.handleResize)
    
    // Listen for hash changes to restore state on refresh
    window.addEventListener('hashchange', this.loadPageStateFromURL)
    
    // Listen for global logout event (synchronized logout from home page)
    window.addEventListener('logout-all', this.handleGlobalLogout)
  },
  beforeUnmount() {
    this.stopPolling()
    if (this.handleResize) {
      window.removeEventListener('resize', this.handleResize)
    }
    window.removeEventListener('hashchange', this.loadPageStateFromURL)
    window.removeEventListener('logout-all', this.handleGlobalLogout)
  },
  methods: {
    handleGlobalLogout(event) {
      // Handle logout event from other components (e.g., home page)
      // This ensures synchronized logout even if called from different page
      if (event && event.detail && event.detail.source === 'home') {
        console.log('AdminDashboard: Received logout event from home page')
        // Clear all data (unified - only chatbot_token)
        localStorage.removeItem('chatbot_token')
        localStorage.removeItem('chatbot_user_details')
        localStorage.removeItem('admin_currentPage')
        localStorage.removeItem('admin_selectedChatId')
        
        // Reset component state
        this.isLoggedIn = false
        this.selectedChat = null
        this.stopPolling()
        
        // Redirect to home
        window.location.href = '/'
      }
    },
    handleLogout() {
      // UNIVERSAL LOGOUT: Clear ALL authentication data (unified - only chatbot_token)
      localStorage.removeItem('chatbot_token')
      localStorage.removeItem('chatbot_user_details')
      localStorage.removeItem('user_profile')
      
      // Clear admin page state
      localStorage.removeItem('admin_currentPage')
      localStorage.removeItem('admin_selectedChatId')
      
      // Reset component state
      this.isLoggedIn = false
      this.selectedChat = null
      this.stopPolling()
      
      // Dispatch global logout event for other components
      window.dispatchEvent(new CustomEvent('logout-all', {
        detail: { source: 'admin' }
      }))
      
      // Redirect to home
      window.location.href = '/'
    },
    toggleSidebar() {
      // Check if mobile view
      const isMobile = window.innerWidth <= 1024
      
      if (isMobile) {
        // On mobile, toggle mobile open state
        if (!this.sidebarMobileOpen) {
          // Opening sidebar: hide search bar first, then open sidebar after animation
          if (this.currentPage === 'files' && this.$refs.filesPage?.showSearchBar) {
            // Hide search bar first
            this.$refs.filesPage.showSearchBar = false
            // Wait for hide animation (150ms) before opening sidebar
            setTimeout(() => {
              this.sidebarMobileOpen = true
              document.body.style.overflow = 'hidden'
            }, 150)
          } else {
            // No search bar visible, open sidebar immediately
            this.sidebarMobileOpen = true
            document.body.style.overflow = 'hidden'
          }
        } else {
          // Closing sidebar: close immediately
          this.sidebarMobileOpen = false
          document.body.style.overflow = ''
        }
      } else {
        // On desktop, toggle collapsed state
        this.sidebarCollapsed = !this.sidebarCollapsed
      }
    },
    handleUserMenuClick() {
      // Handle user menu click (could show dropdown or navigate to settings)
      this.currentPage = 'settings'
      if (window.innerWidth <= 1024) {
        this.sidebarMobileOpen = false
      }
    },
    handleNavigate(page) {
      // If navigating from Files page, hide search bar first, then navigate after 120ms
      if (this.currentPage === 'files' && this.$refs.filesPage) {
        // Trigger hide animation first
        this.$refs.filesPage.showSearchBar = false
        // Navigate after 120ms
        setTimeout(() => {
          this.currentPage = page
          this.selectedChat = null
          this.selectedChatId = null
          
          // Save page state to URL hash and localStorage
          this.savePageStateToURL(page)
          
          // Close mobile sidebar when navigating
          if (window.innerWidth <= 1024) {
            this.sidebarMobileOpen = false
          }
          
          if (page === 'chats') {
            this.fetchChats()
          } else if (page === 'videos') {
            this.loadVideos()
          } else if (page === 'users') {
            this.loadUsers()
          }
        }, 120)
      } else {
        // For other pages, navigate immediately
        this.currentPage = page
        this.selectedChat = null
        this.selectedChatId = null
        
        // Save page state to URL hash and localStorage
        this.savePageStateToURL(page)
        
        // Close mobile sidebar when navigating
        if (window.innerWidth <= 1024) {
          this.sidebarMobileOpen = false
        }
        
        if (page === 'chats') {
          this.fetchChats()
        } else if (page === 'videos') {
          this.loadVideos()
        } else if (page === 'users') {
          this.loadUsers()
        }
      }
    },
    savePageStateToURL(page) {
      // Save current page to URL hash and localStorage
      const hash = `#/${page}`
      window.history.replaceState(null, '', hash)
      localStorage.setItem('admin_currentPage', page)
      
      // Clear selected chat if navigating away from chats
      if (page !== 'chats') {
        localStorage.removeItem('admin_selectedChatId')
        this.selectedChatId = null
      }
    },
      saveChatStateToURL(chatId) {
      // Save selected chat ID to URL hash and localStorage
      if (this.currentPage === 'chats' && chatId) {
        const hash = `#/chats/${chatId}`
        window.history.replaceState(null, '', hash)
        localStorage.setItem('admin_selectedChatId', chatId)
        this.selectedChatId = chatId
      }
    },
    loadPageStateFromURL() {
      // Load page state from URL hash or localStorage
      const hash = window.location.hash
      
      if (hash && hash !== '#' && hash !== '') {
        const hashParts = hash.replace('#', '').split('/').filter(p => p)
        if (hashParts.length > 0) {
          const page = hashParts[0]
          if (['dashboard', 'videos', 'files', 'chats', 'users', 'settings'].includes(page)) {
            this.currentPage = page
            localStorage.setItem('admin_currentPage', page)
            
            // If on chats page, try to load selected chat
            if (page === 'chats' && hashParts.length > 1) {
              this.selectedChatId = hashParts[1]
              localStorage.setItem('admin_selectedChatId', hashParts[1])
              // Trigger fetchChats to load the chat
              this.fetchChats()
            }
          }
        }
      } else {
        // No hash, load from localStorage
        const savedPage = localStorage.getItem('admin_currentPage')
        if (savedPage && ['dashboard', 'videos', 'files', 'chats', 'users', 'settings'].includes(savedPage)) {
          this.currentPage = savedPage
          
          // Load selected chat if exists
          if (savedPage === 'chats') {
            const savedChatId = localStorage.getItem('admin_selectedChatId')
            if (savedChatId) {
              this.selectedChatId = savedChatId
              // Update URL hash with chat ID
              window.history.replaceState(null, '', `#/chats/${savedChatId}`)
            } else {
              // Update URL hash without chat ID
              window.history.replaceState(null, '', `#/${savedPage}`)
            }
          } else {
            // Update URL hash
            window.history.replaceState(null, '', `#/${savedPage}`)
          }
        }
      }
    },
    async startPolling() {
      await this.fetchChats()
      this.pollingInterval = setInterval(() => {
        if (this.currentPage === 'chats') {
          this.fetchChats()
        }
      }, 3000)
    },
    stopPolling() {
      if (this.pollingInterval) {
        clearInterval(this.pollingInterval)
      }
    },
    // Chat backend URL - untuk chat functionality
    // Use regular chat backend (port 2800) for admin endpoints
    getChatApiUrl() {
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
    // Website backend URL - untuk videos dan YouTube API
    getWebsiteApiUrl() {
      let apiUrl = import.meta.env.VITE_WEBSITE_API_URL || import.meta.env.VITE_API_URL
      if (!apiUrl) {
        const hostname = window.location.hostname
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
        apiUrl = 'http://localhost:2700'
        } else {
          apiUrl = 'https://archive.4yuu.xyz'
        }
      }
      return apiUrl
    },
    async fetchChats() {
      try {
        const response = await axios.get(`${this.getChatApiUrl()}/admin/all-chats`)
        const data = response.data
        
        const adminChatsList = data.adminChats || []
        const activeUsersList = data.activeUsers || []
        
        // Update admin chats
        this.adminChats = adminChatsList.map(chat => {
          const existing = this.adminChats.find(c => c.sessionId === chat.sessionId)
          return {
            sessionId: chat.sessionId,
            userName: chat.userName || 'Guest',
            lastMessage: chat.lastMessage || '',
            lastMessageTime: chat.lastMessageTime || 0,
            unreadCount: chat.unreadCount || 0,
            messages: existing?.messages || [],
            inputText: existing?.inputText || '',
            sending: existing?.sending || false,
            selectedImage: existing?.selectedImage || null,
            selectedImageFile: existing?.selectedImageFile || null,
            isAdminChat: true
          }
        })
        
        // Update active users
        this.activeUsers = activeUsersList.map(user => {
          const existing = this.activeUsers.find(u => u.sessionId === user.sessionId)
          return {
            sessionId: user.sessionId,
            userName: user.userName || 'Guest',
            lastMessage: user.lastMessage || '',
            lastMessageTime: user.lastMessageTime || 0,
            messages: existing?.messages || [],
            inputText: existing?.inputText || '',
            sending: existing?.sending || false,
            selectedImage: existing?.selectedImage || null,
            selectedImageFile: existing?.selectedImageFile || null,
            isAdminChat: false
          }
        })
        
        // Combine for export
        this.allSessions = [...adminChatsList, ...activeUsersList]
        
        // Update stats
        this.dashboardStats.totalChats = adminChatsList.length + activeUsersList.length
        
        // Load selected chat if exists (from URL hash or localStorage)
        // Preserve inputText and other input state during polling
        if (this.selectedChatId) {
          const chatToSelect = [...this.adminChats, ...this.activeUsers]
            .find(c => c.sessionId === this.selectedChatId)
          if (chatToSelect) {
            await this.loadChatHistory(chatToSelect.sessionId)
            const fullChat = [...this.adminChats, ...this.activeUsers]
              .find(c => c.sessionId === this.selectedChatId)
            if (fullChat) {
              // Preserve inputText and input state if selectedChat already exists
              const currentSelectedChat = this.selectedChat?.sessionId === this.selectedChatId ? this.selectedChat : null
              const preservedInputText = currentSelectedChat?.inputText || ''
              const preservedSending = currentSelectedChat?.sending || false
              const preservedImage = currentSelectedChat?.selectedImage || null
              const preservedImageFile = currentSelectedChat?.selectedImageFile || null
              
              // Update properties directly to preserve reactivity
              if (this.selectedChat && this.selectedChat.sessionId === this.selectedChatId) {
                // Update existing object to preserve input state
                Object.assign(this.selectedChat, {
                  ...fullChat,
                  messages: fullChat.messages || [],
                  inputText: preservedInputText,
                  sending: preservedSending,
                  selectedImage: preservedImage,
                  selectedImageFile: preservedImageFile
                })
              } else {
                // Create new object if selectedChat doesn't exist or is different
                this.selectedChat = {
                  ...fullChat,
                  messages: fullChat.messages || [],
                  inputText: preservedInputText,
                  sending: preservedSending,
                  selectedImage: preservedImage,
                  selectedImageFile: preservedImageFile
                }
              }
            }
          }
        } else if (this.selectedChat) {
          // Update existing selected chat if it exists
          const updatedChat = [...this.adminChats, ...this.activeUsers]
            .find(c => c.sessionId === this.selectedChat.sessionId)
          if (updatedChat) {
            await this.loadChatHistory(updatedChat.sessionId)
            // Update properties directly to preserve reactivity and input state
            Object.assign(this.selectedChat, {
              ...updatedChat,
              messages: updatedChat.messages || this.selectedChat.messages || [],
              // Keep existing inputText - don't reset it
              inputText: this.selectedChat.inputText || '',
              sending: this.selectedChat.sending || false,
              selectedImage: this.selectedChat.selectedImage || null,
              selectedImageFile: this.selectedChat.selectedImageFile || null
            })
          }
        }
      } catch (error) {
        console.error('Error fetching chats:', error)
      }
    },
    handleChatSelect(chat) {
      // Handle chat selection (can be null to close on mobile)
      if (!chat) {
        // Close chat (mobile back button)
        this.selectedChat = null
        this.selectedChatId = null
        localStorage.removeItem('admin_selectedChatId')
        // Update URL hash to just /chats
        if (this.currentPage === 'chats') {
          window.history.replaceState(null, '', '#/chats')
        }
      } else {
        // Select chat
        this.selectChat(chat)
      }
    },
    async selectChat(chat) {
      // Save selected chat ID to URL hash and localStorage
      this.selectedChatId = chat.sessionId
      this.saveChatStateToURL(chat.sessionId)
      
      await this.loadChatHistory(chat.sessionId)
      const fullChat = [...this.adminChats, ...this.activeUsers]
        .find(c => c.sessionId === chat.sessionId)
      if (fullChat) {
        // Preserve inputText only if selecting the same chat (not switching)
        const preserveInput = this.selectedChat?.sessionId === chat.sessionId
        const preservedInputText = preserveInput ? (this.selectedChat.inputText || '') : ''
        const preservedSending = preserveInput ? (this.selectedChat.sending || false) : false
        const preservedImage = preserveInput ? (this.selectedChat.selectedImage || null) : null
        const preservedImageFile = preserveInput ? (this.selectedChat.selectedImageFile || null) : null
        
        // Update existing object if same chat, otherwise create new
        if (preserveInput && this.selectedChat) {
          Object.assign(this.selectedChat, {
            ...fullChat,
            messages: fullChat.messages || [],
            inputText: preservedInputText,
            sending: preservedSending,
            selectedImage: preservedImage,
            selectedImageFile: preservedImageFile
          })
        } else {
          this.selectedChat = {
            ...fullChat,
            messages: fullChat.messages || [],
            inputText: preservedInputText,
            sending: preservedSending,
            selectedImage: preservedImage,
            selectedImageFile: preservedImageFile
          }
        }
      }
    },
    async loadChatHistory(sessionId) {
      try {
        const response = await axios.get(`${this.getChatApiUrl()}/admin/chat-history/${sessionId}`)
        const messages = response.data.messages || []
        const sortedMessages = messages.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0))
        
        // Update messages in adminChats and activeUsers
        const adminChat = this.adminChats.find(c => c.sessionId === sessionId)
        if (adminChat) {
          adminChat.messages = sortedMessages
        }
        
        const activeUser = this.activeUsers.find(u => u.sessionId === sessionId)
        if (activeUser) {
          activeUser.messages = sortedMessages
        }
        
        return sortedMessages
      } catch (error) {
        console.error('Error loading chat history:', error)
        return []
      }
    },
    async sendMessage(chat) {
      if ((!chat.inputText || !chat.inputText.trim()) && !chat.selectedImage) return
      if (chat.sending || !chat.isAdminChat) return

      const message = chat.inputText ? chat.inputText.trim() : ''
      chat.sending = true

      try {
        const formData = new FormData()
        formData.append('sessionId', chat.sessionId)
        formData.append('message', message || '')
        
        if (chat.selectedImageFile) {
          formData.append('image', chat.selectedImageFile)
        }

        const response = await axios.post(`${this.getChatApiUrl()}/admin/send-message`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })

        if (response.data && response.data.success) {
          // Clear input
          chat.inputText = ''
          chat.selectedImage = null
          chat.selectedImageFile = null
          
          // Reload chat history
          await this.loadChatHistory(chat.sessionId)
          await this.fetchChats()
        }
      } catch (error) {
        console.error('Error sending message:', error)
      } finally {
        chat.sending = false
      }
    },
    handleImageSelect(event, chat) {
      const file = event.target.files[0]
      if (file && file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (e) => {
          chat.selectedImage = e.target.result
          chat.selectedImageFile = file
        }
        reader.readAsDataURL(file)
      }
      event.target.value = ''
    },
    removeImage(chat) {
      chat.selectedImage = null
      chat.selectedImageFile = null
    },
    downloadImage(imageData) {
      const link = document.createElement('a')
      link.href = imageData
      link.download = `image-${Date.now()}.png`
      link.click()
    },
    async closeAdminChat(chat) {
      // Clear selected chat and remove from URL
      this.selectedChat = null
      this.selectedChatId = null
      localStorage.removeItem('admin_selectedChatId')
      
      // Update URL hash to just /chats (without chat ID)
      if (this.currentPage === 'chats') {
        window.history.replaceState(null, '', '#/chats')
      }
      try {
        const response = await axios.post(`${this.getChatApiUrl()}/admin/close-session`, {
          sessionId: chat.sessionId
        }, {
          timeout: 5000
        })
        
        if (response.data && response.data.success) {
        this.selectedChat = null
        await this.fetchChats()
        } else {
          // If endpoint doesn't exist or returns error, just close locally
          this.selectedChat = null
          await this.fetchChats()
        }
      } catch (error) {
        // If 404 or endpoint not available, just close locally silently
        if (error.response?.status === 404 || error.code === 'ERR_BAD_REQUEST') {
          // Endpoint doesn't exist, close locally without error
          this.selectedChat = null
          await this.fetchChats()
        } else {
          // Only log non-404 errors in development
          if (import.meta.env.DEV) {
        console.error('Error closing chat:', error)
          }
          // Still close locally even on error
          this.selectedChat = null
          await this.fetchChats()
        }
      }
    },
    async exportSelectedSession(session) {
      try {
        const response = await axios.get(`${this.getChatApiUrl()}/admin/chat-history/${session.sessionId}`)
        const messages = response.data.messages || []
        
        let exportText = `Chat Export - ${session.userName}\n`
        exportText += `Session ID: ${session.sessionId}\n`
        exportText += `Export Date: ${new Date().toLocaleString('id-ID')}\n`
        exportText += `${'='.repeat(50)}\n\n`
        
        messages.forEach((msg, index) => {
          const date = new Date(msg.timestamp).toLocaleString('id-ID')
          const sender = msg.sender === 'admin' ? 'Admin' : msg.sender === 'user' ? 'User' : 'Bot'
          exportText += `[${date}] ${sender}:\n`
          if (msg.message || msg.question || msg.answer) {
            exportText += `${msg.message || msg.question || msg.answer}\n`
          }
          if (msg.image) {
            exportText += `[Image attached]\n`
          }
          exportText += '\n'
        })
        
        const blob = new Blob([exportText], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `chat-${session.sessionId}-${Date.now()}.txt`
        link.click()
        URL.revokeObjectURL(url)
        
        this.showExportModal = false
      } catch (error) {
        console.error('Error exporting session:', error)
        alert('Error exporting chat session')
      }
    },
    async loadDashboardData() {
      // Load dashboard statistics
      this.dashboardStats = {
        totalVideos: this.videos.length,
        totalFiles: this.files.length,
        totalChats: this.adminChats.length + this.activeUsers.length,
        totalUsers: 0
      }
    },
    async loadVideos() {
      this.loadingVideos = true
      try {
        const response = await axios.get(`${this.getWebsiteApiUrl()}/admin/videos`)
        if (response.data && response.data.success) {
          this.videos = response.data.videos || []
          this.dashboardStats.totalVideos = this.videos.length
        }
      } catch (error) {
        console.error('Error loading videos:', error)
        this.videos = []
      } finally {
        this.loadingVideos = false
      }
    },
    handleAddVideo() {
      this.editingVideo = null
      this.showVideoModal = true
    },
    handleEditVideo(video) {
      this.editingVideo = video
      this.showVideoModal = true
    },
    async handleVideoSubmit(videoData) {
      try {
        // Check if received data is actually an event object (wrong binding)
        if (videoData && (videoData.type === 'submit' || videoData.target || videoData.preventDefault)) {
          console.error('ERROR: Received SubmitEvent instead of videoData. Check event binding.')
          alert('Error: Terjadi kesalahan pada form submit. Silakan coba lagi.')
          return
        }
        
        // Log received data for debugging
        console.log('Received videoData:', videoData)
        
        // Check if videoData is valid object
        if (!videoData || typeof videoData !== 'object' || Array.isArray(videoData)) {
          console.error('ERROR: Invalid videoData received:', videoData)
          alert('Error: Data video tidak valid. Silakan coba lagi.')
          return
        }
        
        // Ensure all required fields are present with fallbacks
        const payload = {
          title: String(videoData.title || '').trim(),
          videoUrl: String(videoData.videoUrl || '').trim(),
          thumbnail: String(videoData.thumbnail || '').trim(),
          channelName: String(videoData.channelName || 'Bram Archive').trim(),
          channelAvatar: String(videoData.channelAvatar || '/src/assets/bram.png'),
          duration: String(videoData.duration || '').trim()
        }
        
        // Validate required fields after processing
        if (!payload.title || payload.title === '') {
          console.error('Missing title - payload:', payload, 'original:', videoData)
          alert('Error: Title harus diisi. Pastikan field Title sudah terisi.')
          return
        }
        
        if (!payload.videoUrl || payload.videoUrl === '') {
          console.error('Missing videoUrl - payload:', payload, 'original:', videoData)
          alert('Error: Video URL harus diisi. Pastikan field Video URL sudah terisi.')
          return
        }
        
        // channelName should always be 'Bram Archive' - enforce it
        if (!payload.channelName || payload.channelName === '') {
          payload.channelName = 'Bram Archive'
        }
        
        // Final validation - all required fields must be present
        if (!payload.title || !payload.videoUrl || !payload.channelName) {
          console.error('Final validation failed:', payload)
          alert('Error: Data tidak lengkap. Pastikan Title dan Video URL sudah diisi.')
          return
        }
        
        console.log('Sending video data to backend:', payload)
        
        const response = await axios.post(`${this.getWebsiteApiUrl()}/admin/videos`, payload)
        if (response.data && response.data.success) {
          await this.loadVideos()
          alert('Video berhasil ditambahkan!')
        } else {
          alert('Gagal menambahkan video: ' + (response.data.message || 'Unknown error'))
        }
      } catch (error) {
        console.error('Error adding video:', error)
        const errorMessage = error.response?.data?.message || error.message || 'Gagal menambahkan video'
        alert('Error: ' + errorMessage)
      }
    },
    async handleVideoUpdate(videoData) {
      try {
        const response = await axios.put(`${this.getWebsiteApiUrl()}/admin/videos/${videoData.id}`, videoData)
        if (response.data && response.data.success) {
          await this.loadVideos()
          alert('Video berhasil diupdate!')
        } else {
          alert('Gagal mengupdate video: ' + (response.data.message || 'Unknown error'))
        }
      } catch (error) {
        console.error('Error updating video:', error)
        alert('Error: ' + (error.response?.data?.message || error.message || 'Gagal mengupdate video'))
      }
    },
    async handleDeleteVideo(video) {
      // Check if already processing
      if (this.deletingVideoId === video.id) {
        console.warn('Delete already in progress for video:', video.id)
        return
      }
      
      if (!confirm(`Apakah Anda yakin ingin menghapus video "${video.title}"?`)) {
        return
      }
      
      // Set deleting flag
      this.deletingVideoId = video.id
      
      try {
        const response = await axios.delete(`${this.getWebsiteApiUrl()}/admin/videos/${video.id}`)
        if (response.data && response.data.success) {
          await this.loadVideos()
          alert('Video berhasil dihapus!')
        } else {
          alert('Gagal menghapus video: ' + (response.data.message || 'Unknown error'))
        }
      } catch (error) {
        console.error('Error deleting video:', error)
        alert('Error: ' + (error.response?.data?.message || error.message || 'Gagal menghapus video'))
      } finally {
        // Reset deleting flag
        this.deletingVideoId = null
      }
    },
    closeVideoModal() {
      this.showVideoModal = false
      this.editingVideo = null
    },
    async loadFiles() {
      try {
        this.loadingFiles = true
        const response = await axios.get(`${this.getWebsiteApiUrl()}/admin/files`)
        if (response.data && response.data.success) {
          this.files = response.data.files || []
          this.dashboardStats.totalFiles = this.files.length
        }
      } catch (error) {
        console.error('Error loading files:', error)
      } finally {
        this.loadingFiles = false
      }
    },
    handleUploadFile() {
      this.showFileModal = true
    },
    closeFileModal() {
      this.showFileModal = false
    },
    async handleFileUploaded(file) {
      // Reload files after upload
      await this.loadFiles()
      alert('File berhasil diupload!')
    },
    async handleDownloadFile(file) {
      try {
        const url = `${this.getWebsiteApiUrl()}/files/${file.id}/download`
        // Create a temporary link and trigger download
        const link = document.createElement('a')
        link.href = url
        link.download = `${file.name}.zip`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      } catch (error) {
        console.error('Error downloading file:', error)
        alert('Gagal mendownload file')
      }
    },
    async handleRenameFile(file) {
      const newName = prompt(`Ubah nama file "${file.name}":`, file.name)
      
      if (!newName || newName.trim() === '' || newName.trim() === file.name) {
        return
      }
      
      try {
        const response = await axios.put(`${this.getWebsiteApiUrl()}/admin/files/${file.id}`, {
          name: newName.trim()
        })
        
        if (response.data && response.data.success) {
          await this.loadFiles()
          alert('Nama file berhasil diubah!')
        } else {
          alert('Gagal mengubah nama file: ' + (response.data.message || 'Unknown error'))
        }
      } catch (error) {
        console.error('Error renaming file:', error)
        alert('Gagal mengubah nama file: ' + (error.response?.data?.message || error.message || 'Unknown error'))
      }
    },
    async handleDeleteFile(file) {
      // Check if already processing
      if (this.deletingFileId === file.id) {
        console.warn('Delete already in progress for file:', file.id)
        return
      }
      
      if (!confirm(`Apakah Anda yakin ingin menghapus file "${file.name}"?`)) {
        return
      }
      
      // Set deleting flag
      this.deletingFileId = file.id
      
      try {
        const response = await axios.delete(`${this.getWebsiteApiUrl()}/admin/files/${file.id}`)
        if (response.data && response.data.success) {
          await this.loadFiles()
          alert('File berhasil dihapus!')
        } else {
          alert('Gagal menghapus file: ' + (response.data.message || 'Unknown error'))
        }
      } catch (error) {
        console.error('Error deleting file:', error)
        alert('Error: ' + (error.response?.data?.message || error.message || 'Gagal menghapus file'))
      } finally {
        // Reset deleting flag
        this.deletingFileId = null
      }
    },
    async loadUsers() {
      this.loadingUsers = true
      const apiUrl = `${this.getWebsiteApiUrl()}/admin/users`
      console.log('🔍 Loading users from:', apiUrl)
      
      try {
        const response = await axios.get(apiUrl)
        console.log('✅ Users API response:', response)
        console.log('   Response data:', response.data)
        console.log('   Response status:', response.status)
        
        if (response.data) {
          // Handle both response formats: { success: true, users: [] } or direct { users: [] }
          if (response.data.success !== undefined) {
            // Standard format: { success: true, users: [] }
            if (response.data.success) {
              this.users = response.data.users || []
              this.dashboardStats.totalUsers = this.users.length
              console.log(`✅ Loaded ${this.users.length} users`)
            } else {
              console.warn('⚠️ API returned success: false', response.data)
              this.users = []
            }
          } else if (Array.isArray(response.data.users)) {
            // Alternative format: { users: [] }
            this.users = response.data.users
            this.dashboardStats.totalUsers = this.users.length
            console.log(`✅ Loaded ${this.users.length} users (alternative format)`)
          } else if (Array.isArray(response.data)) {
            // Direct array format: []
            this.users = response.data
            this.dashboardStats.totalUsers = this.users.length
            console.log(`✅ Loaded ${this.users.length} users (direct array)`)
          } else {
            console.warn('⚠️ Unexpected response format:', response.data)
            this.users = []
          }
        } else {
          console.warn('⚠️ No data in response')
          this.users = []
        }
      } catch (error) {
        console.error('❌ Error loading users:', error)
        console.error('   Error message:', error.message)
        console.error('   Error response:', error.response)
        console.error('   Error status:', error.response?.status)
        console.error('   Error data:', error.response?.data)
        
        // Show user-friendly error message
        if (error.response) {
          // Server responded with error status
          console.error(`❌ Server error: ${error.response.status} - ${error.response.statusText}`)
          if (error.response.status === 404) {
            console.error('   Route not found - check backend route configuration')
          }
        } else if (error.request) {
          // Request was made but no response received
          console.error('❌ No response from server - check if backend is running')
        } else {
          // Error in request setup
          console.error('❌ Error setting up request:', error.message)
        }
        
        this.users = []
      } finally {
        this.loadingUsers = false
        console.log('🏁 Finished loading users')
      }
    },
    async handleUpdateRole({ userId, role, user }) {
      const apiUrl = `${this.getWebsiteApiUrl()}/admin/users/${userId}/role`
      console.log('🔍 Updating user role:', { userId, role, apiUrl })
      
      try {
        const response = await axios.put(apiUrl, {
          role: role
        })
        console.log('✅ Update role API response:', response)
        console.log('   Response data:', response.data)
        
        if (response.data) {
          // Handle both response formats: { success: true, user: {...} } or direct { user: {...} }
          const isSuccess = response.data.success !== undefined 
            ? response.data.success 
            : response.data.user !== undefined || response.status === 200
            
          if (isSuccess) {
            // Update user in local array
            const userIndex = this.users.findIndex(u => (u.NIK || u.nik) === userId)
            if (userIndex !== -1) {
              this.users[userIndex] = {
                ...this.users[userIndex],
                Role: role,
                role: role
              }
              console.log('✅ User role updated in local array')
            }
            
            alert('Role berhasil diperbarui')
            this.loadUsers() // Reload to get fresh data
          } else {
            console.warn('⚠️ API returned success: false', response.data)
            alert('Gagal memperbarui role user: ' + (response.data.message || 'Unknown error'))
          }
        } else {
          console.warn('⚠️ No data in response')
          alert('Gagal memperbarui role user: No response data')
        }
      } catch (error) {
        console.error('❌ Error updating role:', error)
        console.error('   Error message:', error.message)
        console.error('   Error response:', error.response)
        console.error('   Error status:', error.response?.status)
        console.error('   Error data:', error.response?.data)
        
        let errorMessage = 'Gagal memperbarui role user'
        if (error.response) {
          errorMessage += `: ${error.response.status} - ${error.response.data?.message || error.response.statusText}`
        } else if (error.request) {
          errorMessage += ': Tidak ada response dari server'
        } else {
          errorMessage += `: ${error.message}`
        }
        
        alert(errorMessage)
      }
    },
            handleSettingsSaved(settings) {
              // Handle settings saved
              console.log('Settings saved:', settings)
            },
            handleChangePassword() {
              // Implement change password
              const newPassword = prompt('Enter new password:')
              if (newPassword) {
                alert('Password change functionality to be implemented')
              }
            },
            handlePhotoUploaded(profile) {
              // Update admin profile photo when uploaded
              console.log('AdminDashboard: Photo uploaded event received:', profile)
              if (profile && profile.photoURL) {
                this.adminPhotoURL = profile.photoURL
                
                // Update localStorage (unified - only chatbot_user_details)
                const chatbotUserDetails = JSON.parse(localStorage.getItem('chatbot_user_details') || '{}')
                chatbotUserDetails.PhotoURL = profile.photoURL
                localStorage.setItem('chatbot_user_details', JSON.stringify(chatbotUserDetails))
                
                // Also update user_profile if exists
                const userProfileStr = localStorage.getItem('user_profile')
                if (userProfileStr) {
                  try {
                    const userProfile = JSON.parse(userProfileStr)
                    userProfile.photoURL = profile.photoURL
                    localStorage.setItem('user_profile', JSON.stringify(userProfile))
                  } catch (e) {
                    console.error('Error updating chatbot_user_details:', e)
                  }
                }
              }
            }
  }
}
</script>

<style scoped>
.admin-dashboard-container {
  min-height: 100vh;
  background: transparent;
}

.dashboard-layout {
  display: flex;
  min-height: 100vh;
}

.dashboard-content {
  margin-left: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  transition: margin-left 0.3s ease;
}

.dashboard-content.sidebar-collapsed {
  margin-left: 0;
}

.mobile-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  backdrop-filter: blur(2px);
}

@media (min-width: 1025px) {
  .dashboard-content {
    margin-left: 0;
  }
  
  .dashboard-content.sidebar-collapsed {
    margin-left: 0;
  }
}

.main-content {
  flex: 1;
  margin-top: 70px;
  overflow-y: auto;
  background: transparent;
  padding: 24px;
  min-height: calc(100vh - 70px);
}

@media (max-width: 1024px) {
  .dashboard-content {
    width: 100%;
    margin-left: 0;
  }
  
  .main-content {
    padding: 16px;
    margin-top: 60px;
    min-height: calc(100vh - 60px);
  }
}

@media (max-width: 768px) {
  .main-content {
    padding: 12px;
    margin-top: 56px;
    min-height: calc(100vh - 56px);
  }
}

/* Export Modal */
.export-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  backdrop-filter: blur(4px);
}

.export-modal {
  background: #fff;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.export-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.export-modal-header h3 {
  font-size: 20px;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
}

.export-modal-close {
  background: none;
  border: none;
  cursor: pointer;
  color: #64748b;
  padding: 8px;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.export-modal-close:hover {
  background: #f1f5f9;
}

.export-modal-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.export-search-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 20px;
}

.export-search-wrapper svg {
  color: #94a3b8;
  flex-shrink: 0;
}

.export-search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 14px;
  color: #0f172a;
}

.export-session-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.empty-export-list {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #94a3b8;
  text-align: center;
}

.empty-export-list svg {
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-export-list p {
  font-size: 14px;
  margin: 0;
}

.export-session-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.export-session-item:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.export-session-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.export-session-info {
  flex: 1;
  min-width: 0;
}

.export-session-name {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 4px;
}

.export-session-id {
  font-size: 12px;
  color: #64748b;
}

.export-icon {
  color: #667eea;
  flex-shrink: 0;
}

.mobile-overlay {
  display: none;
}

@media (max-width: 1024px) {
  .mobile-overlay {
    display: block;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 999;
    transition: opacity 0.3s ease;
  }
  
  .dashboard-content {
    margin-left: 0 !important;
  }
  
  .dashboard-content.sidebar-collapsed {
    margin-left: 0 !important;
  }
  
  .main-content {
    margin-top: 60px;
  }
}

@media (max-width: 768px) {
  .main-content {
    margin-top: 60px;
    padding: 16px;
  }
}
</style>
