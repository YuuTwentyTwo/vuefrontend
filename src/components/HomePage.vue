<template>
  <div class="homepage">
    
    <Sidebar 
      :is-open="sidebarOpen"
      :current-page="currentPage"
      :is-collapsed="sidebarCollapsed"
      :mobile-open="sidebarMobileOpen"
      :login-modal-open="showLoginModal"
      @navigate="handleNavigate"
      @toggle-collapse="toggleSidebarCollapse"
    />
    
    <Header 
      :key="`header-${userPhotoURL ? 'with-photo' : 'no-photo'}-${userNIK || userEmail || 'default'}`"
      :page-title="pageTitle"
      :current-page="currentPage"
      :is-logged-in="isLoggedIn"
      :user-display-name="userDisplayName"
      :user-email="userEmail"
      :user-photo-url="userPhotoURL"
      :user-tlp="userTlp"
      :user-nik="userNIK"
      :sidebar-collapsed="sidebarCollapsed"
      :sidebar-mobile-open="sidebarMobileOpen"
      :login-modal-open="showLoginModal"
      @toggle-sidebar="toggleSidebar"
      @navigate="handleNavigate"
      @login="showLoginModal = true"
      @settings="handleSettings"
      @logout="handleLogout"
      @photo-uploaded="handlePhotoUploaded"
    />
    <div class="dashboard-content" :class="{ 'sidebar-shifted': sidebarMobileOpen }">
      <main class="main-content">
      <!-- Video Page -->
      <transition :name="transitionName" mode="out-in">
        <div v-if="currentPage === 'video'" key="video-page">
          <div v-if="selectedVideo" class="video-view">
            <VideoPlayer 
              :key="`video-player-${selectedVideoId || selectedVideo?.id || 'none'}`"
              :current-video="selectedVideo" 
              @login="showLoginModal = true"
              @views-updated="handleViewsUpdated"
            />
          </div>
          <div v-else class="videos-view">
            <VideosPage 
              ref="videosPage"
              :videos="filteredVideos" 
              :loading="loadingVideos"
              :sidebar-mobile-open="sidebarMobileOpen"
              @video-click="handleVideoClick" 
            />
          </div>
        </div>
        
        <!-- Files Page -->
        <div v-else-if="currentPage === 'files'" key="files-page" class="page-content">
          <FilesPage ref="filesPage" :sidebar-mobile-open="sidebarMobileOpen" />
        </div>
        
        <!-- Chatbot Page -->
        <ChatbotPage
          v-else-if="currentPage === 'AI'"
          key="bramai-page"
          :login-modal-open="showLoginModal"
          :sidebar-mobile-open="sidebarMobileOpen"
          @login-success="handleLoginSuccess"
          @logout="handleLogout"
          @show-login="showLoginModal = true"
        />
        
        <!-- Settings Page -->
        <div v-else-if="currentPage === 'profile'" key="profile-page" class="page-content">
          <SettingsPage 
            :is-logged-in="isLoggedIn"
            :user-profile="userProfile"
            @logout="handleLogout"
            @login="showLoginModal = true"
            @profile-updated="handleProfileUpdated"
          />
        </div>
      </transition>
    </main>
          </div>
          
    <!-- Login Modal -->
    <transition name="modal-fade">
      <LoginModal
        v-if="showLoginModal"
        @close="showLoginModal = false"
        @login-success="handleLoginSuccess"
      />
    </transition>
    
  </div>
</template>

<script>
import Header from './Header.vue'
import Sidebar from './Sidebar.vue'
import VideosPage from './VideosPage.vue'
import VideoPlayer from './VideoPlayer.vue'
import FilesPage from './FilesPage.vue'
import SettingsPage from './SettingsPage.vue'
import ChatbotPage from './ChatbotPage.vue'
import LoginModal from './LoginModal.vue'
import axios from 'axios'

export default {
  name: 'HomePage',
  components: {
    Header,
    Sidebar,
    VideosPage,
    FilesPage,
    SettingsPage,
    ChatbotPage,
    LoginModal,
    VideoPlayer
  },
  data() {
    return {
      sidebarOpen: true,
      sidebarCollapsed: false,
      sidebarMobileOpen: false,
      previousPage: null,
      // Initialize currentPage from URL hash if available, otherwise default to 'chatbot'
      currentPage: (() => {
        if (typeof window !== 'undefined') {
          const hash = window.location.hash
          if (hash && hash !== '#' && hash !== '') {
            const hashParts = hash.replace('#', '').split('/').filter(p => p)
            if (hashParts.length > 0) {
              const page = hashParts[0]
              if (['video', 'files', 'AI', 'profile'].includes(page)) {
                console.log('HomePage: Initializing currentPage from URL hash:', page)
                return page
              }
            }
          }
          // Fallback to localStorage
          const lastPage = localStorage.getItem('lastPage')
          if (lastPage && ['video', 'files', 'AI', 'profile'].includes(lastPage)) {
            console.log('HomePage: Initializing currentPage from localStorage:', lastPage)
            return lastPage
          }
        }
        console.log('HomePage: Initializing currentPage to default: AI')
        return 'AI'
      })(),
      searchQuery: '',
      isLoggedIn: false,
      userProfile: null,
      userDisplayName: '',
      userEmail: '',
      userPhotoURL: '',
      userTlp: '',
      userNIK: '',
      showLoginModal: false,
      selectedVideo: null,
      // Initialize selectedVideoId from URL hash if available
      selectedVideoId: (() => {
        if (typeof window !== 'undefined') {
          const hash = window.location.hash
          if (hash && hash !== '#' && hash !== '') {
            const hashParts = hash.replace('#', '').split('/').filter(p => p)
            if (hashParts.length > 1 && hashParts[0] === 'video') {
              const videoId = hashParts[1]
              console.log('HomePage: Initializing selectedVideoId from URL hash:', videoId)
              return videoId
            }
          }
          // Fallback to localStorage
          const lastVideoId = localStorage.getItem('lastVideoId')
          if (lastVideoId) {
            console.log('HomePage: Initializing selectedVideoId from localStorage:', lastVideoId)
            return lastVideoId
          }
        }
        return null
      })(),
      videos: [],
      loadingVideos: false,
      windowWidth: typeof window !== 'undefined' ? window.innerWidth : 1920
    }
  },
  computed: {
    filteredVideos() {
      if (!this.searchQuery) {
        return this.videos
      }
      
      const query = this.searchQuery.toLowerCase()
      return this.videos.filter(video => 
        video.title.toLowerCase().includes(query) ||
        video.channelName.toLowerCase().includes(query)
      )
    },
    pageTitle() {
      const titles = {
        'video': 'Video',
        'files': 'Files',
        'AI': 'BramAI',
        'profile': 'Profile'
      }
      return titles[this.currentPage] || 'Bram Archive'
    },
    transitionName() {
      if (!this.previousPage) return 'slide-left'
      
      const pageOrder = ['video', 'files', 'AI', 'profile']
      const currentIndex = pageOrder.indexOf(this.currentPage)
      const previousIndex = pageOrder.indexOf(this.previousPage)
      
      if (currentIndex === -1 || previousIndex === -1) return 'slide-left'
      
      // If moving forward (right), slide from right to left
      // If moving backward (left), slide from left to right
      return currentIndex > previousIndex ? 'slide-left' : 'slide-right'
    }
  },
  mounted() {
    // Load user profile on mount
    this.loadUserProfile()
    
    // Check screen size
    this.checkScreenSize = () => {
      if (this.windowWidth > 1024) {
        this.sidebarOpen = true
        this.sidebarMobileOpen = false
      } else {
        this.sidebarMobileOpen = false
      }
    }
    
    this.checkScreenSize()
    this.handleResize = () => {
      this.windowWidth = window.innerWidth
      this.checkScreenSize()
      // Close mobile sidebar if window is resized to desktop
      if (this.windowWidth > 1024 && this.sidebarMobileOpen) {
        this.sidebarMobileOpen = false
        document.body.style.overflow = ''
      }
    }
    window.addEventListener('resize', this.handleResize)
    
    // Listen for storage changes (when chatbot logs in/out)
    this.handleStorageChange = (e) => {
      if (e.key === 'chatbot_token' || e.key === 'chatbot_user_details' || e.key === null) {
        this.loadUserProfile()
      }
      // Also reload photo if user_profile changes
      if (e.key === 'user_profile' || e.key === null) {
        this.$nextTick(() => {
          this.loadPhotoFromAPI()
        })
      }
    }
    window.addEventListener('storage', this.handleStorageChange)
    window.addEventListener('chatbot-login', () => {
      this.loadUserProfile()
      this.$nextTick(() => {
        this.loadPhotoFromAPI()
      })
    })
    window.addEventListener('chatbot-logout', () => {
      this.loadUserProfile()
      this.userPhotoURL = ''
    })
    
    // Listen for profile updates (from SettingsPage)
    this.handleProfileUpdatedEvent = (event) => {
      console.log('HomePage: Global profile-updated event received:', event.detail)
      if (event.detail) {
        // Handle the profile update with the detail data
        this.handleProfileUpdated(event.detail)
      } else {
        // If no detail, reload from API
        this.$nextTick(async () => {
          await this.loadPhotoFromAPI()
          this.$forceUpdate()
        })
      }
    }
    window.addEventListener('profile-updated', this.handleProfileUpdatedEvent)
    
    // Listen for profile photo confirmed event (after centang)
    this.handleProfilePhotoConfirmedEvent = (event) => {
      console.log('HomePage: Profile photo confirmed event received, performing hard refresh')
      
      // Save current page state to URL hash before refresh
      this.saveCurrentPageStateToURL()
      
      // Wait a bit for changes to be saved, then hard refresh
      setTimeout(() => {
        console.log('HomePage: Hard refreshing page after profile photo confirmation (state saved in URL)')
        window.location.reload(true) // Hard refresh - will reload from URL hash
      }, 500)
    }
    window.addEventListener('profile-photo-confirmed', this.handleProfilePhotoConfirmedEvent)
    
    // Listen for login-success event (for auto refresh after login)
    // This listener must be set up BEFORE any login happens to catch the event early
    // Use capture: true to catch event in capture phase (before it bubbles)
    this.handleLoginSuccessEvent = (event) => {
      console.log('HomePage: Login success event received (global, capture phase), verifying state and performing hard refresh')
      
      // Verify state is already in URL (should be saved by LoginModal before this event)
      const currentHash = window.location.hash
      console.log('HomePage: Current URL hash:', currentHash)
      console.log('HomePage: Current URL:', window.location.href)
      
      // If no hash or hash is empty, create one from current state or localStorage
      if (!currentHash || currentHash === '#' || currentHash === '') {
        let currentPage = this.currentPage || localStorage.getItem('lastPage') || 'AI'
        let currentVideoId = this.selectedVideoId || this.selectedVideo?.id || this.selectedVideo?.videoId || localStorage.getItem('lastVideoId') || null
        
        let hash = `#/${currentPage}`
        if (currentPage === 'video' && currentVideoId) {
          hash += `/${currentVideoId}`
        }
        window.history.replaceState(null, '', hash)
        localStorage.setItem('lastPage', currentPage)
        if (currentVideoId) {
          localStorage.setItem('lastVideoId', currentVideoId)
        }
        console.log('HomePage: State saved to URL (fallback):', { currentPage, currentVideoId, hash })
      } else {
        // Hash already exists, extract and save to localStorage for consistency
        const hashParts = currentHash.replace('#', '').split('/').filter(p => p)
        if (hashParts.length > 0 && ['video', 'files', 'profile'].includes(hashParts[0])) {
          localStorage.setItem('lastPage', hashParts[0])
          if (hashParts.length > 1 && hashParts[0] === 'video') {
            localStorage.setItem('lastVideoId', hashParts[1])
          }
          console.log('HomePage: State extracted from existing hash:', { 
            page: hashParts[0], 
            videoId: hashParts.length > 1 && hashParts[0] === 'video' ? hashParts[1] : null,
            hash: currentHash
          })
        }
      }
      
      // Load user profile immediately to update isLoggedIn status
      this.loadUserProfile()
      
      // Wait a bit for localStorage to be updated by login process and profile loaded, then hard refresh
      setTimeout(() => {
        const finalHash = window.location.hash
        console.log('HomePage: Hard refreshing page after login - final hash:', finalHash)
        console.log('HomePage: Final URL:', window.location.href)
        window.location.reload(true) // Hard refresh - will reload from URL hash
      }, 500) // Increased delay to ensure localStorage is saved and profile is loaded
    }
    // Use capture phase to catch event before it bubbles to parent components
    window.addEventListener('login-success', this.handleLoginSuccessEvent, true)
    
    // Listen for global logout event (synchronized logout from admin dashboard)
    this.handleGlobalLogoutEvent = (event) => {
      // Handle logout event from other components (e.g., admin dashboard)
      // This ensures synchronized logout even if called from different page
      if (event && event.detail && event.detail.source === 'admin') {
        console.log('HomePage: Received logout event from admin dashboard')
        // Clear all user/home data
        localStorage.removeItem('chatbot_token')
        localStorage.removeItem('chatbot_user_details')
        localStorage.removeItem('user_profile')
        
        // Reset user state
        this.isLoggedIn = false
        this.userProfile = null
        this.userDisplayName = ''
        this.userEmail = ''
        this.userPhotoURL = ''
        this.userTlp = ''
        this.userNIK = ''
        
        // Reload page to reset all state
        window.location.href = '/'
      }
    }
    window.addEventListener('logout-all', this.handleGlobalLogoutEvent)
    
    // Apply saved theme on mount
    const savedTheme = localStorage.getItem('theme') || 'light'
    const root = document.documentElement
    
    if (savedTheme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      root.classList.toggle('dark-theme', prefersDark)
      root.classList.remove('light-theme')
    } else {
      root.classList.remove('dark-theme', 'light-theme')
      root.classList.add(`${savedTheme}-theme`)
    }
    
    // Call loadPageStateFromURL to handle video loading (if needed)
    // But currentPage should already be set from mounted() above
    this.$nextTick(() => {
      this.loadPageStateFromURL()
      
      // Triple-check after delays to ensure state is loaded correctly
      setTimeout(() => {
        const hashCheck = window.location.hash
        if (hashCheck && hashCheck !== '#' && hashCheck !== '') {
          const hashParts = hashCheck.replace('#', '').split('/').filter(p => p)
          if (hashParts.length > 0) {
            const pageFromHash = hashParts[0]
            if (['video', 'files', 'profile'].includes(pageFromHash)) {
              // Verify currentPage matches URL hash
              if (this.currentPage !== pageFromHash) {
                console.warn('HomePage: currentPage mismatch detected after delays, fixing:', {
                  currentPage: this.currentPage,
                  pageFromHash: pageFromHash
                })
                this.currentPage = pageFromHash
                this.$forceUpdate()
              } else {
                console.log('HomePage: currentPage verified and matches URL hash:', this.currentPage)
              }
            }
          }
        }
      }, 200)
      
      // Final verification after all async operations
      setTimeout(() => {
        const finalHash = window.location.hash
        const finalPage = finalHash && finalHash !== '#' && finalHash !== '' 
          ? finalHash.replace('#', '').split('/').filter(p => p)[0]
          : null
        
        if (finalPage && ['video', 'files', 'profile'].includes(finalPage) && this.currentPage !== finalPage) {
          console.error('HomePage: CRITICAL - currentPage still mismatched after all checks, forcing update:', {
            currentPage: this.currentPage,
            finalPage: finalPage,
            hash: finalHash
          })
          this.currentPage = finalPage
          this.$forceUpdate()
        }
      }, 500)
    })
    
    // Listen for hash changes
    window.addEventListener('hashchange', this.loadPageStateFromURL)
    
    // Also save state whenever page changes (but only AFTER initial load from URL)
    // Use immediate: false to prevent watcher from firing on initial setup
    // Add a flag to track if initial load is complete
    this._initialLoadComplete = false
    setTimeout(() => {
      this._initialLoadComplete = true
    }, 500)
    
    this.$watch('currentPage', () => {
      // Only save if initial load is complete
      if (!this._initialLoadComplete) return
      
      // Only save if currentPage is different from what's in URL hash
      const hash = window.location.hash
      const hashParts = hash ? hash.replace('#', '').split('/').filter(p => p) : []
      const pageFromHash = hashParts.length > 0 ? hashParts[0] : null
      
      // Only save if page actually changed (not initial load)
      if (pageFromHash !== this.currentPage) {
        this.saveCurrentPageStateToURL()
      }
    }, { immediate: false })
    
    this.$watch('selectedVideoId', () => {
      // Only save if initial load is complete and we have a videoId (not clearing)
      if (this._initialLoadComplete && this.selectedVideoId) {
        this.saveCurrentPageStateToURL()
      }
    }, { immediate: false })
    
    // Load videos from API first, then ensure state is loaded
    // This ensures videos are loaded before we try to load a specific video from URL
    this.loadVideos().then(() => {
      console.log('HomePage: Videos loaded successfully, checking for video to load')
      console.log('HomePage: Current URL hash:', window.location.hash)
      console.log('HomePage: Current selectedVideoId:', this.selectedVideoId)
      console.log('HomePage: Current currentPage:', this.currentPage)
      
      // Priority: URL hash > selectedVideoId > localStorage
      const hash = window.location.hash
      let videoIdToLoad = null
      
      if (hash && hash !== '#' && hash !== '') {
        const hashParts = hash.replace('#', '').split('/').filter(p => p)
        if (hashParts.length > 1 && hashParts[0] === 'video') {
          videoIdToLoad = hashParts[1]
          console.log('HomePage: Video ID from URL hash:', videoIdToLoad)
        }
      }
      
      // If no videoId from hash, use selectedVideoId
      if (!videoIdToLoad && this.selectedVideoId) {
        videoIdToLoad = this.selectedVideoId
        console.log('HomePage: Using selectedVideoId:', videoIdToLoad)
      }
      
      // If still no videoId, check localStorage
      if (!videoIdToLoad && this.currentPage === 'video') {
        const lastVideoId = localStorage.getItem('lastVideoId')
        if (lastVideoId) {
          videoIdToLoad = lastVideoId
          console.log('HomePage: Using videoId from localStorage:', videoIdToLoad)
        }
      }
      
      // Load the video if we have a videoId and we're on video page
      // Same pattern as Files and Settings - ensure currentPage is set first
      if (videoIdToLoad) {
        console.log('HomePage: Video ID found, preparing to load:', videoIdToLoad)
        console.log('HomePage: Current page:', this.currentPage)
        console.log('HomePage: Videos array length:', this.videos.length)
        
        // Ensure we're on video page (same as Files/Settings)
        if (this.currentPage !== 'video') {
          console.log('HomePage: Setting currentPage to video before loading')
          this.currentPage = 'video'
        }
        
        // Update selectedVideoId to ensure consistency
        this.selectedVideoId = videoIdToLoad
        
        // Load video immediately since videos are already loaded (we're in .then())
        if (this.videos.length > 0) {
          console.log('HomePage: Videos ready, loading video now:', videoIdToLoad)
          this.$nextTick(() => {
            this.loadSelectedVideoFromId(videoIdToLoad)
          })
        } else {
          console.warn('HomePage: Videos array is empty, cannot load video')
        }
      } else {
        console.log('HomePage: No video ID to load, showing video list')
        // Clear selectedVideo if no video ID
        this.selectedVideo = null
        this.selectedVideoId = null
      }
    }).catch((error) => {
      console.error('HomePage: Error loading videos in mounted:', error)
    })
  },
  methods: {
    getApiUrl() {
      // Website backend - untuk videos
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
    async loadVideos() {
      this.loadingVideos = true
      try {
        const response = await axios.get(`${this.getApiUrl()}/videos`)
        if (response.data && response.data.success) {
          const videos = response.data.videos || []
          // Load views from Firebase for each video
          this.videos = await Promise.all(
            videos.map(async (video) => {
              const videoId = video.id || video.videoId
              if (!videoId) {
                console.warn('Video missing ID:', video)
                return video
              }
              
              try {
                const viewsResponse = await axios.get(`${this.getApiUrl()}/api/videos/${videoId}/views`)
                if (viewsResponse.data && viewsResponse.data.success) {
                  const views = viewsResponse.data.views || 0
                  return {
                    ...video,
                    id: videoId,
                    viewCount: views,
                    views: views
                  }
                }
              } catch (err) {
                // If views endpoint fails, use original viewCount
                console.warn(`Failed to load views for video ${videoId}:`, err)
              }
              return {
                ...video,
                id: videoId
              }
            })
          )
          
          // Videos loaded successfully
          // Note: Video selection from URL is handled in mounted() after loadVideos() resolves
          console.log('HomePage: Videos loaded successfully, count:', this.videos.length)
        } else {
          this.videos = []
        }
      } catch (error) {
        console.error('Error loading videos:', error)
        this.videos = []
      } finally {
        this.loadingVideos = false
      }
    },
    async refreshVideoViews(videoId) {
      // Refresh views for a specific video
      if (!videoId) return
      
      try {
        const viewsResponse = await axios.get(`${this.getApiUrl()}/api/videos/${videoId}/views`)
        if (viewsResponse.data && viewsResponse.data.success) {
          const views = viewsResponse.data.views || 0
          // Update video in list (Vue 3 - direct assignment is reactive)
          const videoIndex = this.videos.findIndex(v => (v.id === videoId) || (v.videoId === videoId))
          if (videoIndex !== -1) {
            // Vue 3 - direct assignment works
            this.videos[videoIndex].viewCount = views
            this.videos[videoIndex].views = views
          }
          // Also update selectedVideo if it's the current video
          if (this.selectedVideo && (this.selectedVideo.id === videoId || this.selectedVideo.videoId === videoId)) {
            // Vue 3 - direct assignment works
            this.selectedVideo.viewCount = views
            this.selectedVideo.views = views
          }
        }
      } catch (error) {
        console.error('Error refreshing video views:', error)
      }
    },
    toggleSidebar() {
      if (this.windowWidth <= 1024) {
        // Mobile: toggle open/closed
        if (!this.sidebarMobileOpen) {
          // Opening sidebar: hide search bar/input bar/login button first, then open sidebar after animation
          const hasSearchBar = (this.currentPage === 'video' && this.$refs.videosPage?.showSearchBar) ||
                               (this.currentPage === 'files' && this.$refs.filesPage?.showSearchBar)
          const hasInputBar = this.currentPage === 'AI' && this.$refs.chatbotPage?.showInputBar
          const hasLoginButton = this.currentPage === 'AI' && this.$refs.chatbotPage && 
                                !this.$refs.chatbotPage.isLoggedIn && this.$refs.chatbotPage.showLoginButton
          
          if (hasSearchBar || hasInputBar || hasLoginButton) {
            // Hide search bar/input bar/login button first
            if (this.currentPage === 'video' && this.$refs.videosPage) {
              this.$refs.videosPage.showSearchBar = false
            } else if (this.currentPage === 'files' && this.$refs.filesPage) {
              this.$refs.filesPage.showSearchBar = false
            } else if (this.currentPage === 'AI' && this.$refs.chatbotPage) {
              if (hasInputBar) {
                this.$refs.chatbotPage.showInputBar = false
              }
              if (hasLoginButton) {
                this.$refs.chatbotPage.showLoginButton = false
              }
            }
            // Wait for hide animation (200ms for login button, 150ms for search/input bar) before opening sidebar
            const delay = hasLoginButton ? 200 : 150
            setTimeout(() => {
              this.sidebarMobileOpen = true
              document.body.style.overflow = 'hidden'
            }, delay)
          } else {
            // No search bar/input bar/login button visible, open sidebar immediately
            this.sidebarMobileOpen = true
            document.body.style.overflow = 'hidden'
          }
        } else {
          // Closing sidebar: close immediately
          this.sidebarMobileOpen = false
          document.body.style.overflow = ''
        }
      } else {
        // Desktop: toggle collapse
        this.toggleSidebarCollapse()
      }
    },
    toggleSidebarCollapse() {
      this.sidebarCollapsed = !this.sidebarCollapsed
    },
    handleNavigate(page) {
      // Store previous page before changing
      this.previousPage = this.currentPage
      
      // If navigating from Video or Files page, hide search bar first, then navigate after 120ms
      if (this.currentPage === 'video' && this.$refs.videosPage) {
        // Trigger hide animation first
        this.$refs.videosPage.showSearchBar = false
        // Navigate after 120ms
        setTimeout(() => {
          this.currentPage = page
          this.selectedVideo = null
          this.selectedVideoId = null
          this.searchQuery = ''
          // Update URL hash
          this.updateURLHash(page, null)
          // Close mobile sidebar after navigation
          if (this.windowWidth <= 1024 && this.sidebarMobileOpen) {
            this.sidebarMobileOpen = false
            document.body.style.overflow = ''
          }
        }, 120)
      } else if (this.currentPage === 'files' && this.$refs.filesPage) {
        // Trigger hide animation first
        this.$refs.filesPage.showSearchBar = false
        // Navigate after 120ms
        setTimeout(() => {
          this.currentPage = page
          this.selectedVideo = null
          this.selectedVideoId = null
          this.searchQuery = ''
          // Update URL hash
          this.updateURLHash(page, null)
          // Close mobile sidebar after navigation
          if (this.windowWidth <= 1024 && this.sidebarMobileOpen) {
            this.sidebarMobileOpen = false
            document.body.style.overflow = ''
          }
        }, 120)
      } else {
        // For other pages, navigate immediately
        this.currentPage = page
        this.selectedVideo = null
        this.selectedVideoId = null
        this.searchQuery = ''
        // Update URL hash
        this.updateURLHash(page, null)
        // Close mobile sidebar after navigation
        if (this.windowWidth <= 1024 && this.sidebarMobileOpen) {
          this.sidebarMobileOpen = false
          document.body.style.overflow = ''
        }
      }
    },
    handleSearch() {
      // Search is handled by the input binding
      this.selectedVideo = null // Reset video player saat search
    },
    handleSearchInput() {
      // Real-time search updates
      this.selectedVideo = null
    },
    handleVideoClick(video) {
      // Map video data to match expected format
      const videoData = {
        id: video.id || video.videoId,
        videoId: video.videoId || video.id,
        videoUrl: video.videoUrl || video.url,
        title: video.title,
        thumbnail: video.thumbnail,
        channelName: video.channelName || video.channel,
        channelAvatar: video.channelAvatar,
        viewCount: video.viewCount || video.views,
        uploadDate: video.uploadDate || video.date,
        duration: video.duration
      }
      this.selectedVideo = videoData
      this.selectedVideoId = videoData.id || videoData.videoId
      // Update URL hash
      this.updateURLHash('video', this.selectedVideoId)
      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    handleViewsUpdated(videoId) {
      // Refresh views for the video that was just played
      if (videoId) {
        this.refreshVideoViews(videoId)
      }
    },
    loadPageStateFromURL() {
      // Load page state from URL hash (priority) or localStorage (fallback)
      const hash = window.location.hash
      
      console.log('HomePage: loadPageStateFromURL called')
      console.log('HomePage: Loading page state from URL hash:', hash)
      console.log('HomePage: Current URL:', window.location.href)
      console.log('HomePage: Current currentPage BEFORE load:', this.currentPage)
      
      if (hash && hash !== '#' && hash !== '') {
        // Parse hash: #/video, #/files, #/settings, #/video/:id
        const hashParts = hash.replace('#', '').split('/').filter(p => p)
        
        console.log('HomePage: Hash parts:', hashParts)
        
        if (hashParts.length > 0) {
          const page = hashParts[0]
          
          // Valid pages
          if (['video', 'files', 'AI', 'profile'].includes(page)) {
            // Force update using direct assignment (Vue 3 compatible)
      this.currentPage = page
            // Ensure Vue detects the change
            this.$forceUpdate()
            
            console.log('HomePage: Page SET from URL hash:', page)
            console.log('HomePage: currentPage AFTER set:', this.currentPage)
            console.log('HomePage: Verifying currentPage value:', this.currentPage === page)
            
            // Save to localStorage for consistency
            localStorage.setItem('lastPage', page)
            
            // If video page with ID, set selectedVideoId and try to load video immediately
            // This mimics how Files and Settings work - they just need currentPage to be correct
            if (page === 'video' && hashParts.length > 1) {
              const videoId = hashParts[1]
              this.selectedVideoId = videoId
              localStorage.setItem('lastVideoId', videoId)
              console.log('HomePage: Video ID set from URL hash in loadPageStateFromURL:', videoId)
              console.log('HomePage: Videos count:', this.videos.length)
              console.log('HomePage: Will load video in loadVideos().then() callback')
              
              // Don't load here - let loadVideos().then() handle it
              // This ensures videos array is ready before we try to load
            } else {
              // Not a video page with ID, clear selected video
      this.selectedVideo = null
              this.selectedVideoId = null
              if (page === 'video') {
                localStorage.removeItem('lastVideoId')
              }
            }
          }
        }
      } else {
        // No hash, check localStorage for last page (fallback)
        const lastPage = localStorage.getItem('lastPage')
        const lastVideoId = localStorage.getItem('lastVideoId')
        
        console.log('HomePage: No hash found, checking localStorage:', { lastPage, lastVideoId })
        
        if (lastPage && ['video', 'files', 'AI', 'profile'].includes(lastPage)) {
          // Force update using direct assignment and Vue reactivity
          this.currentPage = lastPage
          // Ensure Vue detects the change
          this.$forceUpdate()
          
          console.log('HomePage: Page SET from localStorage:', lastPage)
          console.log('HomePage: currentPage AFTER set:', this.currentPage)
          
          // If last page was video and we have video ID, restore it
          if (lastPage === 'video' && lastVideoId) {
            this.selectedVideoId = lastVideoId
            // Update URL hash to match
            this.updateURLHash(lastPage, lastVideoId)
            // Video will be loaded in loadVideos().then() callback after videos are ready
            console.log('HomePage: Video ID set from localStorage, will load after videos ready:', lastVideoId)
          } else {
            // Update URL hash
            this.updateURLHash(lastPage, null)
          }
          
          console.log('HomePage: Page restored from localStorage:', lastPage)
        } else {
          // Default to AI page if no state found
          this.currentPage = 'AI'
          this.$forceUpdate()
          this.updateURLHash('AI', null)
          console.log('HomePage: No state found, defaulting to AI page')
        }
      }
    },
    updateURLHash(page, videoId) {
      // Update URL hash without triggering page reload
      let hash = `#/${page}`
      if (page === 'video' && videoId) {
        hash += `/${videoId}`
      }
      
      // Update hash without triggering hashchange event (for programmatic updates)
      if (window.location.hash !== hash) {
        window.history.replaceState(null, '', hash)
        localStorage.setItem('lastPage', page)
      }
    },
    saveCurrentPageStateToURL() {
      // Save current page state to URL hash before hard refresh
      // This ensures the page state persists after refresh
      const currentPage = this.currentPage || 'AI'
      const currentVideoId = this.selectedVideoId || this.selectedVideo?.id || this.selectedVideo?.videoId || null
      
      // Update URL hash with current state
      this.updateURLHash(currentPage, currentVideoId)
      
      // Also save to localStorage as backup
      localStorage.setItem('lastPage', currentPage)
      if (currentVideoId) {
        localStorage.setItem('lastVideoId', currentVideoId)
      }
      
      console.log('HomePage: Current page state saved to URL:', {
        page: currentPage,
        videoId: currentVideoId,
        hash: window.location.hash
      })
    },
    async loadSelectedVideoFromId(videoId) {
      if (!videoId) {
        console.warn('HomePage: loadSelectedVideoFromId called without videoId')
        return
      }
      
      if (this.videos.length === 0) {
        console.warn('HomePage: loadSelectedVideoFromId called but videos array is empty, waiting...')
        // Wait for videos to load
        const checkVideos = setInterval(() => {
          if (this.videos.length > 0) {
            clearInterval(checkVideos)
            console.log('HomePage: Videos now available, loading video:', videoId)
            this.loadSelectedVideoFromId(videoId)
          }
        }, 100)
        setTimeout(() => clearInterval(checkVideos), 5000)
        return
      }
      
      console.log('HomePage: loadSelectedVideoFromId called with videoId:', videoId)
      console.log('HomePage: Available videos count:', this.videos.length)
      
      // Debug: Log all video IDs in the array
      console.log('HomePage: Available video IDs:', this.videos.map(v => ({
        id: v.id,
        videoId: v.videoId,
        title: v.title
      })))
      
      // Find video in current list - check multiple possible ID fields
      const video = this.videos.find(v => {
        const vId = v.id || v.videoId
        const vVideoId = v.videoId || v.id
        
        // Try exact match first
        if (vId === videoId || vVideoId === videoId || v.id === videoId || v.videoId === videoId) {
          return true
        }
        
        // Try string comparison (case-insensitive, trimmed)
        const videoIdStr = String(videoId).trim().toLowerCase()
        const vIdStr = String(vId).trim().toLowerCase()
        const vVideoIdStr = String(vVideoId).trim().toLowerCase()
        
        if (vIdStr === videoIdStr || vVideoIdStr === videoIdStr) {
          return true
        }
        
        return false
      })
      
      if (video) {
        console.log('HomePage: Video found, loading:', video.title || videoId)
        // Map video data to match expected format
        const videoData = {
          id: video.id || video.videoId,
          videoId: video.videoId || video.id,
          videoUrl: video.videoUrl || video.url,
          title: video.title,
          thumbnail: video.thumbnail,
          channelName: video.channelName || video.channel,
          channelAvatar: video.channelAvatar,
          viewCount: video.viewCount || video.views,
          uploadDate: video.uploadDate || video.date,
          duration: video.duration
        }
        // CRITICAL: Set selectedVideo and selectedVideoId FIRST (same pattern as Files/Settings)
        // This ensures VideoPlayer component receives the video data
        this.selectedVideo = videoData
        this.selectedVideoId = videoData.id || videoData.videoId
        
        // Ensure currentPage is set to 'video' (same pattern as Files/Settings)
        if (this.currentPage !== 'video') {
          console.log('HomePage: Setting currentPage to video')
          this.currentPage = 'video'
          this.$forceUpdate()
        }
        
        // Update URL hash to match
        this.updateURLHash('video', this.selectedVideoId)
        
        // Force Vue to update to ensure VideoPlayer component receives selectedVideo
        // Use $nextTick to ensure reactivity (same pattern as Files/Settings)
        this.$nextTick(() => {
          this.$forceUpdate()
          console.log('HomePage: After $nextTick in loadSelectedVideoFromId')
          console.log('HomePage: selectedVideo:', this.selectedVideo ? 'SET (' + this.selectedVideo.title + ')' : 'NULL')
          console.log('HomePage: selectedVideoId:', this.selectedVideoId)
          console.log('HomePage: currentPage:', this.currentPage)
          
      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' })
        })
        
        console.log('HomePage: Video loaded successfully:', videoData.title)
      } else {
        // Video not found in list
        console.error('HomePage: Video NOT FOUND in videos array')
        console.error('HomePage: Looking for videoId:', videoId)
        console.error('HomePage: Available video IDs:', this.videos.map(v => v.id || v.videoId))
        
        // Try to load from API again (in case videos array is stale)
        try {
          console.log('HomePage: Attempting to reload videos from API...')
          const apiUrl = this.getApiUrl()
          const response = await axios.get(`${apiUrl}/videos`)
          if (response.data && response.data.success) {
            const videos = response.data.videos || []
            console.log('HomePage: Reloaded videos from API, count:', videos.length)
            console.log('HomePage: Reloaded video IDs:', videos.map(v => v.id || v.videoId))
            
            // Try to find video again in fresh data
            const video = videos.find(v => {
              const vId = v.id || v.videoId
              const vVideoId = v.videoId || v.id
              
              // Try exact match first
              if (vId === videoId || vVideoId === videoId || v.id === videoId || v.videoId === videoId) {
                return true
              }
              
              // Try string comparison
              const videoIdStr = String(videoId).trim().toLowerCase()
              const vIdStr = String(vId).trim().toLowerCase()
              const vVideoIdStr = String(vVideoId).trim().toLowerCase()
              
              return vIdStr === videoIdStr || vVideoIdStr === videoIdStr
            })
            
            if (video) {
              console.log('HomePage: Video found in fresh API data:', video.title)
              // Update videos array with fresh data
              this.videos = videos.map(v => ({
                ...v,
                id: v.id || v.videoId,
                videoId: v.videoId || v.id
              }))
              
              const videoData = {
                id: video.id || video.videoId,
                videoId: video.videoId || video.id,
                videoUrl: video.videoUrl || video.url,
                title: video.title,
                thumbnail: video.thumbnail,
                channelName: video.channelName || video.channel,
                channelAvatar: video.channelAvatar,
                viewCount: video.viewCount || video.views,
                uploadDate: video.uploadDate || video.date,
                duration: video.duration
              }
              
              this.selectedVideo = videoData
              this.selectedVideoId = videoData.id || videoData.videoId
              
              // Ensure currentPage is set to 'video'
              if (this.currentPage !== 'video') {
                this.currentPage = 'video'
              }
              
              // Update URL hash
              this.updateURLHash('video', this.selectedVideoId)
              
              // Force Vue to update
              this.$nextTick(() => {
                this.$forceUpdate()
                console.log('HomePage: Video loaded from fresh API data successfully')
              })
            } else {
              console.error('HomePage: Video still not found even after reloading from API')
              console.error('HomePage: Invalid video ID:', videoId)
              
              // Clear invalid video ID and show video list instead
              this.selectedVideo = null
              this.selectedVideoId = null
              this.currentPage = 'video'
              
              // Update URL hash to remove invalid video ID
              this.updateURLHash('video', null)
              localStorage.removeItem('lastVideoId')
            }
          }
        } catch (error) {
          console.error('HomePage: Error reloading videos from API:', error)
          
          // Clear invalid video ID and show video list instead
          this.selectedVideo = null
          this.selectedVideoId = null
          this.currentPage = 'video'
          
          // Update URL hash to remove invalid video ID
          this.updateURLHash('video', null)
          localStorage.removeItem('lastVideoId')
        }
      }
    },
    handleLogout() {
      // Clear all data and redirect
      localStorage.clear()
      window.location.href = '/'
    },
    handleAutoplayChanged(autoplay) {
      // Store autoplay preference for video player
      localStorage.setItem('autoplay', autoplay)
      console.log('Autoplay changed:', autoplay)
    },
    handleSubtitlesChanged(subtitles) {
      // Store subtitles preference
      localStorage.setItem('autoSubtitles', subtitles)
      console.log('Auto subtitles changed:', subtitles)
    },
    handleLoginSuccess({ token, userDetails }) {
      console.log('HomePage: Login success event received, loading user profile and performing hard refresh')
      // Close login modal
      this.showLoginModal = false
      
      // Load user profile immediately to update isLoggedIn status
      this.loadUserProfile()
      
      // Save current page state to URL hash before refresh
      this.saveCurrentPageStateToURL()
      
      // Wait a bit for localStorage to be updated and profile loaded, then hard refresh
      setTimeout(() => {
        console.log('HomePage: Hard refreshing page after login (state saved in URL)')
        window.location.reload(true) // Hard refresh - will reload from URL hash
      }, 500) // Increased delay to ensure profile is loaded
    },
    handleLogout() {
      // UNIVERSAL LOGOUT: Clear ALL authentication data (unified - only chatbot_token)
      localStorage.removeItem('chatbot_token')
      localStorage.removeItem('chatbot_user_details')
      localStorage.removeItem('user_profile')
      
      // Clear admin page state
      localStorage.removeItem('admin_currentPage')
      localStorage.removeItem('admin_selectedChatId')
      
      // Reset user state
      this.isLoggedIn = false
      this.userProfile = null
      this.userDisplayName = ''
      this.userEmail = ''
      this.userPhotoURL = ''
      this.userTlp = ''
      this.userNIK = ''
      
      // Dispatch global logout event for other components
      window.dispatchEvent(new CustomEvent('logout-all', {
        detail: { source: 'home' }
      }))
      
      // Reload page to reset all state
      window.location.href = '/'
    },
    handleSettings() {
      // Navigate to settings page
      this.currentPage = 'profile'
    },
    async handleProfileUpdated(profile) {
      console.log('HomePage: handleProfileUpdated called with profile, performing hard refresh')
      
      // Update localStorage for consistency before refresh
      const chatbotUserDetails = localStorage.getItem('chatbot_user_details')
      if (chatbotUserDetails) {
        try {
          const userDetails = JSON.parse(chatbotUserDetails)
          if (profile?.photoURL || profile?.PhotoURL) {
            userDetails.PhotoURL = profile.photoURL || profile.PhotoURL
          }
          if (profile?.displayName || profile?.NamaLengkap) {
            userDetails.NamaLengkap = profile.displayName || profile.NamaLengkap
            userDetails.displayName = profile.displayName || profile.NamaLengkap // Add displayName for session ID
          }
          localStorage.setItem('chatbot_user_details', JSON.stringify(userDetails))
        } catch (e) {
          console.error('Error updating chatbot_user_details:', e)
        }
      }
      
      // Save current page state to URL hash before refresh
      this.saveCurrentPageStateToURL()
      
      // Wait a bit for changes to be saved, then hard refresh
      setTimeout(() => {
        console.log('HomePage: Hard refreshing page after profile update (state saved in URL)')
        window.location.reload(true) // Hard refresh - will reload from URL hash
      }, 500)
    },
    handlePhotoUploaded(profile) {
      // Handle photo upload from dropdown
      console.log('Photo uploaded from dropdown:', profile)
      
      // Immediately update userPhotoURL with the new photo (don't wait for API reload)
      if (profile && profile.photoURL) {
        this.userPhotoURL = profile.photoURL
        this.userPhotoURL = profile.photoURL
        
        // Update userProfile
        if (this.userProfile) {
          this.userProfile = {
            ...this.userProfile,
            PhotoURL: profile.photoURL,
            photoURL: profile.photoURL
          }
        }
        
        // Force update to show new photo immediately
        this.$nextTick(() => {
          this.$forceUpdate()
        })
      }
      
      // Don't call handleProfileUpdated which might reload from API and override
      // The photo is already uploaded and confirmed, so just update state directly
    },
    async loadUserProfile() {
      // Check chatbot token (unified - only chatbot_token)
      const chatbotToken = localStorage.getItem('chatbot_token')
      const chatbotUserDetails = localStorage.getItem('chatbot_user_details')
      
      console.log('loadUserProfile: Checking login status', {
        hasToken: !!chatbotToken,
        hasUserDetails: !!chatbotUserDetails,
        tokenLength: chatbotToken ? chatbotToken.length : 0
      })
      
      if (chatbotToken && chatbotUserDetails) {
        try {
          const userDetails = JSON.parse(chatbotUserDetails)
          this.isLoggedIn = true
          this.userProfile = userDetails
          this.userDisplayName = userDetails?.NamaLengkap || userDetails?.Name || ''
          this.userEmail = userDetails?.Email || ''
          this.userTlp = userDetails?.Tlp || ''
          this.userNIK = userDetails?.NIK || userDetails?.Nik || userDetails?.nik || ''
          
          console.log('User details loaded:', {
            NIK: userDetails?.NIK || userDetails?.Nik || userDetails?.nik || 'not found',
            Email: userDetails?.Email || userDetails?.email || 'not found',
            NamaLengkap: userDetails?.NamaLengkap || userDetails?.Name || 'not found'
          })
          
          // Try to load from localStorage first for instant display
          const cachedPhoto = userDetails?.PhotoURL || ''
          if (cachedPhoto) {
            this.userPhotoURL = cachedPhoto
            console.log('Using cached photo from localStorage for instant display')
          }
          
          // Ensure userProfile is fully set before calling loadPhotoFromAPI
          // Use $nextTick to ensure reactive updates are complete
          await this.$nextTick()
          
          // Then load photo from API to get the latest version (userProfile is now set, so loadPhotoFromAPI can find userId)
          // Load immediately (don't wait for nextTick) to ensure prop updates
          await this.loadPhotoFromAPI()
          
          // Force update after loading photo
          this.$nextTick(() => {
            console.log('Force updating after loadPhotoFromAPI in loadUserProfile')
            this.$forceUpdate()
          })
          
          // If API didn't return photo, keep the cached one
          if (!this.userPhotoURL) {
            this.userPhotoURL = userDetails?.PhotoURL || ''
            console.log('Using photo from localStorage as fallback:', this.userPhotoURL ? 'Found' : 'Not found')
          }
          
          // Also store in user_profile for compatibility
          localStorage.setItem('user_profile', JSON.stringify({
            uid: userDetails?.NIK || '',
            email: userDetails?.Email || '',
            displayName: userDetails?.NamaLengkap || userDetails?.Name || '',
            photoURL: this.userPhotoURL,
            birthdate: userDetails?.TanggalLahir || '',
            nik: userDetails?.NIK || ''
          }))
          
          // Get userId for logging
          const loggedUserId = userDetails?.NIK || userDetails?.Nik || userDetails?.nik || 
                              userDetails?.Email || userDetails?.email || 'undefined'
          
          console.log('User profile loaded successfully:', {
            isLoggedIn: this.isLoggedIn,
            hasPhoto: !!this.userPhotoURL,
            photoURL: this.userPhotoURL ? this.userPhotoURL.substring(0, 50) + '...' : 'empty',
            userId: loggedUserId,
            userProfileNIK: this.userProfile?.NIK || this.userProfile?.Nik || this.userProfile?.nik || 'not set',
            userProfileEmail: this.userProfile?.Email || this.userProfile?.email || 'not set',
            userDisplayName: this.userDisplayName || 'not set'
          })
          
          // Force reactive update to ensure components receive the updated isLoggedIn status
          this.$forceUpdate()
          
          // Force update after setting photo
          this.$nextTick(() => {
            console.log('After nextTick - userPhotoURL:', this.userPhotoURL ? 'Set' : 'Not set')
          })
        } catch (e) {
          console.error('Error loading user profile:', e)
          this.isLoggedIn = false
        }
      } else {
        this.isLoggedIn = false
        this.userPhotoURL = ''
        console.log('loadUserProfile: No token or user details found, user not logged in', {
          hasToken: !!chatbotToken,
          hasUserDetails: !!chatbotUserDetails
        })
        
        // Force reactive update to ensure components receive the updated isLoggedIn status
        this.$forceUpdate()
      }
    },
    async loadPhotoFromAPI() {
      // Load photo from API to get the latest version
      // Try multiple ways to get user ID
      let userId = null
      
      // First try from userProfile (most reliable)
      if (this.userProfile) {
        userId = this.userProfile.NIK || this.userProfile.Nik || this.userProfile.nik || 
                 this.userProfile.Email || this.userProfile.email || null
      }
      
      // If still no userId, try from userEmail
      if (!userId && this.userEmail) {
        userId = this.userEmail
      }
      
      // If still no userId, try to get from localStorage
      if (!userId) {
        const chatbotUserDetails = localStorage.getItem('chatbot_user_details')
        if (chatbotUserDetails) {
          try {
            const userDetails = JSON.parse(chatbotUserDetails)
            userId = userDetails?.NIK || userDetails?.Nik || userDetails?.nik || 
                     userDetails?.Email || userDetails?.email || null
          } catch (e) {
            console.warn('Could not parse chatbot_user_details:', e)
          }
        }
      }
      
      if (!userId) {
        console.warn('No user ID available for loading photo. userProfile:', this.userProfile)
        console.warn('userEmail:', this.userEmail)
        return
      }
      
      console.log('Loading photo for userId:', userId)
      
      try {
        const apiUrl = this.getApiUrl()
        console.log(`Loading photo from API for user: ${userId}`)
        const response = await axios.get(`${apiUrl}/api/profile/${userId}`)
        
        if (response.data && response.data.success && response.data.data) {
          const profileData = response.data.data
          
          // Update photo URL from API (same priority as VideoPlayer comments - photoBase64 first for backward compatibility)
          let newPhotoURL = null
          if (profileData.photoBase64) {
            // Photo base64 (for backward compatibility - same as VideoPlayer comments)
            newPhotoURL = `data:${profileData.photoType || 'image/jpeg'};base64,${profileData.photoBase64}`
            console.log('HomePage: Photo loaded from API (base64), length:', newPhotoURL.length)
          } else if (profileData.photoURL) {
            // Photo URL from local storage (preferred for new uploads)
            newPhotoURL = profileData.photoURL
            console.log('HomePage: Photo loaded from API (Storage URL):', newPhotoURL)
          } else {
            console.warn('HomePage: No photo found in API response')
            return
          }
          
          // Set photo URL (Vue 3 - direct assignment is reactive)
          this.userPhotoURL = newPhotoURL
          
          console.log('userPhotoURL set to:', newPhotoURL.substring(0, 50) + '...')
          console.log('userPhotoURL value check:', this.userPhotoURL === newPhotoURL ? 'Match' : 'Not match')
          console.log('Current userPhotoURL length:', this.userPhotoURL ? this.userPhotoURL.length : 0)
          
          // Force Vue to recognize the change and update child components
          this.$nextTick(() => {
            console.log('After nextTick in loadPhotoFromAPI - userPhotoURL:', this.userPhotoURL ? 'Set' : 'Not set')
            console.log('After nextTick - userPhotoURL length:', this.userPhotoURL ? this.userPhotoURL.length : 0)
            // Force update to ensure child components receive the new value
            this.$forceUpdate()
          })
          
          // Update localStorage
          const chatbotUserDetails = localStorage.getItem('chatbot_user_details')
          if (chatbotUserDetails) {
            try {
              const userDetails = JSON.parse(chatbotUserDetails)
              if (profileData.photoBase64) {
                const dataURL = `data:${profileData.photoType || 'image/jpeg'};base64,${profileData.photoBase64}`
                userDetails.PhotoURL = dataURL
              } else if (profileData.photoURL) {
                userDetails.PhotoURL = profileData.photoURL
              }
              localStorage.setItem('chatbot_user_details', JSON.stringify(userDetails))
              
              // Also update user_profile
              const userProfileStr = localStorage.getItem('user_profile')
              if (userProfileStr) {
                try {
                  const userProfile = JSON.parse(userProfileStr)
                  if (profileData.photoBase64) {
                    const dataURL = `data:${profileData.photoType || 'image/jpeg'};base64,${profileData.photoBase64}`
                    userProfile.photoURL = dataURL
                  } else if (profileData.photoURL) {
                    userProfile.photoURL = profileData.photoURL
                  }
                  localStorage.setItem('user_profile', JSON.stringify(userProfile))
                } catch (e) {
                  console.warn('Could not update user_profile:', e)
                }
              }
            } catch (e) {
              console.error('Error updating chatbot_user_details:', e)
            }
          }
        }
      } catch (error) {
        // Silently fail - use existing photo
        console.warn(`Could not load photo from API for user ${userId}:`, error)
      }
    }
  },
  mounted() {
    // Load user profile on mount
    this.loadUserProfile()
    
    // Check screen size
    this.checkScreenSize = () => {
      if (this.windowWidth > 1024) {
        this.sidebarOpen = true
        this.sidebarMobileOpen = false
      } else {
        this.sidebarMobileOpen = false
      }
    }
    
    this.checkScreenSize()
    this.handleResize = () => {
      this.windowWidth = window.innerWidth
      this.checkScreenSize()
      // Close mobile sidebar if window is resized to desktop
      if (this.windowWidth > 1024 && this.sidebarMobileOpen) {
        this.sidebarMobileOpen = false
        document.body.style.overflow = ''
      }
    }
    window.addEventListener('resize', this.handleResize)
    
    // Apply saved theme on mount
    const savedTheme = localStorage.getItem('theme') || 'light'
    const root = document.documentElement
    
    if (savedTheme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      root.classList.toggle('dark-theme', prefersDark)
      root.classList.remove('light-theme')
    } else {
      root.classList.remove('dark-theme', 'light-theme')
      root.classList.add(`${savedTheme}-theme`)
    }
    
    // Load videos from API
    this.loadVideos()
  },
  beforeUnmount() {
    // Cleanup event listeners
    if (this.checkScreenSize) {
      window.removeEventListener('resize', this.checkScreenSize)
    }
    if (this.handleResize) {
      window.removeEventListener('resize', this.handleResize)
    }
    if (this.handleStorageChange) {
      window.removeEventListener('storage', this.handleStorageChange)
    }
    window.removeEventListener('chatbot-login', this.handleStorageChange)
    window.removeEventListener('chatbot-logout', this.handleStorageChange)
    if (this.handleProfileUpdatedEvent) {
      window.removeEventListener('profile-updated', this.handleProfileUpdatedEvent)
    }
    if (this.handleProfilePhotoConfirmedEvent) {
      window.removeEventListener('profile-photo-confirmed', this.handleProfilePhotoConfirmedEvent)
    }
    if (this.handleLoginSuccessEvent) {
      window.removeEventListener('login-success', this.handleLoginSuccessEvent, true)
    }
    if (this.handleGlobalLogoutEvent) {
      window.removeEventListener('logout-all', this.handleGlobalLogoutEvent)
    }
  }
}
</script>

<style scoped>
.homepage {
  min-height: 100vh;
  background: transparent;
  position: relative;
}

.dashboard-content {
  margin-left: 0;
  margin-top: 70px;
  min-height: calc(100vh - 70px);
  background: transparent;
  transition: transform 0.3s ease;
  position: relative;
}

.dashboard-content.sidebar-collapsed {
  margin-left: 0;
}

.main-content {
  margin-top: 0;
  padding: 0;
  min-height: calc(100vh - 70px);
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;
  z-index: 1;
}

.page-content.chatbot-page-wrapper {
  padding: 0 !important;
  margin: 0 !important;
  height: calc(100vh - 70px);
  overflow: hidden;
}

@media (max-width: 1024px) {
  .dashboard-content {
    margin-left: 0;
    margin-top: 70px;
    transition: transform 0.3s ease;
    position: relative;
    min-height: calc(100vh - 70px);
  }
  
  .dashboard-content.sidebar-shifted {
    transform: translateX(260px);
  }
  
  .main-content {
    padding: 0;
    z-index: 1;
    margin-top: 0;
  }
  
  .main-content .page-content.chatbot-page-wrapper {
    padding: 0 !important;
    margin: 0 !important;
  }
}

.video-view {
  max-width: 1280px;
  margin: 0 auto;
}

.videos-view {
  width: 100%;
}


.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: #64748b;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e5e7eb;
  border-top-color: #065fd4;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 16px;
}

.loading-container p {
  font-size: 14px;
  color: #64748b;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.empty-videos {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
  background: transparent;
  border-radius: 12px;
  border: 1px dashed #e5e7eb;
  margin-top: 24px;
}

.empty-videos svg {
  margin-bottom: 16px;
  opacity: 0.4;
  color: #9ca3af;
}

.empty-videos p {
  font-size: 16px;
  color: #6b7280;
  margin: 0;
  font-weight: 500;
}

.section-title {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
  margin: 32px 0 24px 0;
  letter-spacing: -0.5px;
}

.related-videos {
  margin-top: 24px;
}

.page-content {
  padding: 0;
  min-height: calc(100vh - 70px);
  overflow-y: auto;
  overflow-x: hidden;
}

.page-content.chatbot-page-wrapper {
  height: calc(100vh - 70px);
  overflow: hidden;
}

.page-content > .chatbot-page {
  height: 100%;
}

.files-container,
.settings-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
  color: #606060;
}

.empty-state svg {
  margin-bottom: 16px;
  color: #999;
}

.empty-state p {
  font-size: 18px;
  font-weight: 500;
  color: #0f0f0f;
  margin-bottom: 8px;
}

.empty-state .hint {
  font-size: 14px;
  color: #999;
}

.settings-section {
  background: transparent;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  border: 1px solid #e5e5e5;
}

.settings-title {
  font-size: 18px;
  font-weight: 600;
  color: #0f0f0f;
  margin-bottom: 20px;
}

.settings-item {
  margin-bottom: 20px;
}

.settings-item:last-child {
  margin-bottom: 0;
}

.settings-item label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #0f0f0f;
  margin-bottom: 8px;
}

.settings-select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
  background: #fff;
}

.settings-select:focus {
  border-color: #065fd4;
}

.settings-item label input[type="checkbox"] {
  margin-right: 8px;
}

.settings-btn {
  padding: 10px 24px;
  background: #c00;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.settings-btn:hover {
  background: #aa0000;
}

@media (max-width: 1312px) {
  .main-content {
    margin-left: 0;
  }
  
  .main-content.sidebar-open {
    margin-left: 0;
  }
  
  .section-title {
    margin: 16px 16px 12px 16px;
    font-size: 18px;
  }
}

/* Page Transition Animation - Slide Left (moving forward) */
.slide-left-enter-active,
.slide-left-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-left-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.slide-left-leave-to {
  opacity: 0;
  transform: translateX(-100%);
}

.slide-left-enter-to,
.slide-left-leave-from {
  opacity: 1;
  transform: translateX(0);
}

/* Page Transition Animation - Slide Right (moving backward) */
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-right-enter-from {
  opacity: 0;
  transform: translateX(-100%);
}

.slide-right-leave-to {
  opacity: 0;
  transform: translateX(100%);
}

.slide-right-enter-to,
.slide-right-leave-from {
  opacity: 1;
  transform: translateX(0);
}

/* Modal Animation */
.modal-fade-enter-active {
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-fade-leave-active {
  transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-fade-enter-active :deep(.modal-overlay) {
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-fade-leave-active :deep(.modal-overlay) {
  transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-fade-enter-active :deep(.modal-overlay .modal-content),
.modal-fade-leave-active :deep(.modal-overlay .modal-content) {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-fade-enter-from {
  opacity: 0;
}

.modal-fade-enter-from :deep(.modal-overlay) {
  opacity: 0;
}

.modal-fade-enter-from :deep(.modal-overlay .modal-content) {
  opacity: 0;
  transform: scale(0.9) translateY(-30px);
}

.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-leave-to :deep(.modal-overlay) {
  opacity: 0;
}

.modal-fade-leave-to :deep(.modal-overlay .modal-content) {
  opacity: 0;
  transform: scale(0.95) translateY(-10px);
}

.modal-fade-enter-to,
.modal-fade-leave-from {
  opacity: 1;
}

.modal-fade-enter-to :deep(.modal-overlay),
.modal-fade-leave-from :deep(.modal-overlay) {
  opacity: 1;
}

.modal-fade-enter-to :deep(.modal-overlay .modal-content),
.modal-fade-leave-from :deep(.modal-overlay .modal-content) {
  opacity: 1;
  transform: scale(1) translateY(0);
}
</style>
