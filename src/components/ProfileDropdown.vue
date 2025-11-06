<template>
  <div class="profile-dropdown-wrapper">
    <button @click="toggleDropdown" class="profile-btn" ref="profileBtn" :disabled="loginModalOpen">
      <img 
        v-if="hasPhoto" 
        :src="photoSrc" 
        :alt="userDisplayName || 'User'"
        class="profile-avatar"
        @error="handleImageError"
        @load="handleImageLoad"
      />
      <div v-else class="profile-avatar-placeholder">
        {{ userInitials }}
      </div>
    </button>
    
    <transition name="dropdown-fade">
      <div v-if="showDropdown" class="dropdown-menu" ref="dropdownMenu">
      <div class="dropdown-header">
        <div class="dropdown-avatar-wrapper">
          <img 
            v-if="hasPhoto" 
            :src="photoSrc" 
            :alt="userDisplayName || 'User'"
            class="dropdown-avatar"
            @error="handleImageError"
            @load="handleImageLoad"
          />
          <div v-else class="dropdown-avatar-placeholder">
            {{ userInitials }}
          </div>
        </div>
        <div class="dropdown-user-info">
          <p class="dropdown-name">{{ userDisplayName || 'User' }}</p>
          <p class="dropdown-phone">{{ userTlp || 'No telepon' }}</p>
        </div>
      </div>
      
      <div class="dropdown-divider"></div>
      
      <div class="dropdown-items">
        <button @click="handleSettings" class="dropdown-item" :disabled="loginModalOpen">
          <Settings v-if="isAdminContext" :size="20" stroke-width="2" />
          <User v-else :size="20" stroke-width="2" />
          <span>Profile</span>
        </button>
        <button v-if="isAdminContext || isAdmin" @click="handleAdminOrHome" class="dropdown-item admin-item" :disabled="loginModalOpen">
          <Home v-if="isAdminContext" :size="20" stroke-width="2" />
          <LayoutDashboard v-else :size="20" stroke-width="2" />
          <span>{{ isAdminContext ? 'Home' : 'Admin' }}</span>
        </button>
      </div>
      
      <div class="dropdown-footer">
        <button @click="handleLogout" class="dropdown-item logout-item" :disabled="loginModalOpen">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
          <span>Keluar</span>
        </button>
      </div>
      </div>
    </transition>
  </div>
</template>

<script>
import axios from 'axios'
import { Settings, User, Home, LayoutDashboard } from 'lucide-vue-next'

export default {
  name: 'ProfileDropdown',
  components: {
    Settings,
    User,
    Home,
    LayoutDashboard
  },
  props: {
    userDisplayName: {
      type: String,
      default: ''
    },
    userEmail: {
      type: String,
      default: ''
    },
    userPhotoURL: {
      type: String,
      default: ''
    },
    userTlp: {
      type: String,
      default: ''
    },
    userNIK: {
      type: String,
      default: ''
    },
    isAdminContext: {
      type: Boolean,
      default: false
    },
    loginModalOpen: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      showDropdown: false,
      imageError: false,
      cachedPhoto: null, // Cache for profile photo (same as VideoPlayer comments)
      loadingPhoto: false
    }
  },
  computed: {
    userInitials() {
      if (!this.userDisplayName) return 'U'
      const names = this.userDisplayName.split(' ')
      if (names.length >= 2) {
        return (names[0][0] + names[1][0]).toUpperCase()
      }
      return names[0][0].toUpperCase()
    },
    currentPhoto() {
      // Priority: 1. cachedPhoto (from API), 2. userPhotoURL (from prop), 3. null
      return this.cachedPhoto || this.userPhotoURL || null
    },
    hasPhoto() {
      const photo = this.currentPhoto
      const has = photo && 
                  typeof photo === 'string' && 
                  photo.trim().length > 0 && 
                  !this.imageError
      return has
    },
    photoSrc() {
      if (!this.hasPhoto) {
        return ''
      }
      return this.currentPhoto.trim()
    },
    currentUserId() {
      // Get current user ID (same logic as VideoPlayer comments)
      // Try prop first, then localStorage
      if (this.userNIK) return this.userNIK
      if (this.userEmail) return this.userEmail
      // Try to get from localStorage
      const userDetails = this.getUserDetails()
      return userDetails?.NIK || userDetails?.Nik || userDetails?.nik || 
             userDetails?.Email || userDetails?.email || null
    },
    isAdmin() {
      // Check if current user is admin
      // Show Admin option if user has admin role in chatbot_user_details (unified - only chatbot_token)
      try {
        // Check chatbot_user_details (unified token system)
        const chatbotUserDetails = localStorage.getItem('chatbot_user_details')
        if (chatbotUserDetails) {
          const user = JSON.parse(chatbotUserDetails)
          const role = user.Role || user.role || ''
          // If role is 'admin', return true
          if (role.toLowerCase() === 'admin') {
            return true
          }
        }
        return false
      } catch (e) {
        console.error('Error checking admin status:', e)
        return false
      }
    }
  },
  watch: {
    userPhotoURL: {
      handler(newVal) {
        try {
          // Reset error state when photo URL changes
          this.imageError = false
          // If prop has photo and we don't have cached photo, update cache
          if (newVal && !this.cachedPhoto) {
            if (this.$set) {
              this.$set(this, 'cachedPhoto', newVal)
            } else {
              this.cachedPhoto = newVal
            }
          }
          // Only force update if component is mounted (avoid during initialization)
          if (this._isMounted || this.$el) {
            this.$nextTick(() => {
              try {
                if (this.$forceUpdate) {
                  this.$forceUpdate()
                }
              } catch (e) {
                // Silently fail if component is not ready
              }
            })
          }
        } catch (error) {
          console.warn('ProfileDropdown: Error in userPhotoURL watcher:', error)
        }
      },
      immediate: true
    },
    cachedPhoto: {
      handler(newVal) {
        try {
          // When cached photo changes, reset error and update
          this.imageError = false
          // Only force update if component is mounted (avoid during initialization)
          if (this._isMounted || this.$el) {
            this.$nextTick(() => {
              try {
                if (this.$forceUpdate) {
                  this.$forceUpdate()
                }
              } catch (e) {
                // Silently fail if component is not ready
              }
            })
          }
        } catch (error) {
          console.warn('ProfileDropdown: Error in cachedPhoto watcher:', error)
        }
      }
      // Removed immediate: true to avoid calling forceUpdate during initialization
    },
    userNIK: {
      handler(newVal, oldVal) {
        // Reload photo when NIK changes (user logs in) - same as VideoPlayer comments
        // Only load if value changed and component is mounted
        if (newVal && newVal !== oldVal && (this._isMounted || this.$el)) {
          this.$nextTick(() => {
            this.loadUserPhoto(newVal)
          })
        }
      }
      // Removed immediate: true - load photo in mounted hook instead
    },
    userEmail: {
      handler(newVal, oldVal) {
        // Reload photo when email changes (user logs in) - same as VideoPlayer comments
        // Only load if value changed, no NIK, and component is mounted
        if (newVal && newVal !== oldVal && !this.userNIK && (this._isMounted || this.$el)) {
          this.$nextTick(() => {
            this.loadUserPhoto(newVal)
          })
        }
      }
      // Removed immediate: true - load photo in mounted hook instead
    }
  },
  mounted() {
    // Close dropdown when clicking outside
    document.addEventListener('click', this.handleClickOutside)
    // Load photo from API on mount (same as VideoPlayer comments)
    this.$nextTick(() => {
      const userId = this.currentUserId
      if (userId) {
        this.loadUserPhoto(userId)
      }
    })
  },
  beforeUnmount() {
    document.removeEventListener('click', this.handleClickOutside)
  },
  methods: {
    toggleDropdown() {
      if (this.loginModalOpen) return
      this.showDropdown = !this.showDropdown
    },
    handleClickOutside(event) {
      if (this.$refs.profileBtn && !this.$refs.profileBtn.contains(event.target) &&
          this.$refs.dropdownMenu && !this.$refs.dropdownMenu.contains(event.target)) {
        this.showDropdown = false
      }
    },
    handleSettings() {
      this.showDropdown = false
      this.$emit('settings')
    },
    handleAdminOrHome() {
      this.showDropdown = false
      if (this.isAdminContext) {
        // If in admin context, navigate to home
        window.location.href = '/'
      } else {
        // If in home context, navigate to admin dashboard
        window.location.href = '/admin'
      }
    },
    handleAdmin() {
      this.showDropdown = false
      // Navigate to admin dashboard
      window.location.href = '/admin'
    },
    handleLogout() {
      this.showDropdown = false
      this.$emit('logout')
    },
    handleImageError(event) {
      console.error('ProfileDropdown: Image failed to load', {
        src: event.target.src,
        currentPhoto: this.currentPhoto ? this.currentPhoto.substring(0, 50) + '...' : 'empty',
        photoSrc: this.photoSrc ? this.photoSrc.substring(0, 50) + '...' : 'empty',
        hasPhoto: this.hasPhoto,
        cachedPhoto: this.cachedPhoto ? 'set' : 'not set',
        userPhotoURL: this.userPhotoURL ? 'set' : 'not set'
      })
      this.imageError = true
      // Force update to show placeholder
      this.$forceUpdate()
    },
    handleImageLoad(event) {
      console.log('ProfileDropdown: Image loaded successfully', {
        src: event.target.src.substring(0, 50) + '...'
      })
      this.imageError = false
    },
    getUserDetails() {
      try {
        const chatbotUserDetails = localStorage.getItem('chatbot_user_details')
        if (chatbotUserDetails) {
          return JSON.parse(chatbotUserDetails)
        }
      } catch (e) {
        console.error('Error parsing user details:', e)
      }
      return null
    },
    getApiUrl() {
      return import.meta.env.VITE_WEBSITE_API_URL || 
             import.meta.env.VITE_API_URL || 
             (import.meta.env.MODE === 'production' ? 'https://archive.4yuu.xyz' : 'http://localhost:2700')
    },
    getUserIdFromStorage() {
      // Get user ID from localStorage (same as VideoPlayer comments)
      const userDetails = this.getUserDetails()
      return userDetails?.NIK || userDetails?.Nik || userDetails?.nik || 
             userDetails?.Email || userDetails?.email || null
    },
    async loadUserPhoto(userId) {
      // Load user photo from API (same method as VideoPlayer comments)
      if (!userId || this.loadingPhoto) return // Already loading or no userId
      
      this.loadingPhoto = true
      try {
        const apiUrl = this.getApiUrl()
        const response = await axios.get(`${apiUrl}/api/profile/${userId}`)
        
        if (response.data && response.data.success && response.data.data) {
          const profileData = response.data.data
          
          // IMPORTANT: Update role in chatbot_user_details if role exists in profile data
          // This ensures admin role from database is synced to localStorage
          if (profileData.role) {
            try {
              const chatbotUserDetails = localStorage.getItem('chatbot_user_details')
              if (chatbotUserDetails) {
                const userDetails = JSON.parse(chatbotUserDetails)
                // Update role if it exists in profile data
                // Always update role from database (source of truth)
                const existingRole = userDetails.role || userDetails.Role || ''
                const newRole = profileData.role || ''
                
                if (newRole && newRole.toLowerCase() !== existingRole.toLowerCase()) {
                  userDetails.role = newRole
                  userDetails.Role = newRole
                  localStorage.setItem('chatbot_user_details', JSON.stringify(userDetails))
                  console.log('ProfileDropdown: Role updated in chatbot_user_details:', newRole, 'from:', existingRole)
                  
                  // Force re-evaluation of isAdmin computed property
                  this.$forceUpdate()
                }
              }
            } catch (e) {
              console.error('ProfileDropdown: Error updating role:', e)
            }
          }
          
          // Same priority as VideoPlayer comments - photoBase64 first for backward compatibility
          let photoURL = null
          if (profileData.photoBase64) {
            // Photo base64 (for backward compatibility - same as VideoPlayer comments)
            photoURL = `data:${profileData.photoType || 'image/jpeg'};base64,${profileData.photoBase64}`
          } else if (profileData.photoURL) {
            // Photo URL from local storage (preferred for new uploads)
            photoURL = profileData.photoURL
          }
          
          // Cache profile photo (same as VideoPlayer comments)
          if (photoURL) {
            // Use Vue.set for Vue 2 compatibility, or direct assignment for Vue 3
            if (this.$set) {
              this.$set(this, 'cachedPhoto', photoURL)
            } else {
              this.cachedPhoto = photoURL
            }
            console.log('ProfileDropdown: Photo loaded and cached from API', {
              userId: userId,
              photoLength: photoURL.length,
              photoType: photoURL.substring(0, 30)
            })
            
            // Force update to ensure UI reflects the change (only if component is mounted)
            if (this._isMounted || this.$el) {
              this.$nextTick(() => {
                try {
                  if (this.$forceUpdate) {
                    this.$forceUpdate()
                  }
                } catch (e) {
                  // Silently fail if component is not ready
                }
              })
            }
            
            // Emit photo update event to parent (HomePage/Header)
            this.$emit('photo-uploaded', {
              photoURL: photoURL,
              displayName: this.userDisplayName,
              email: this.userEmail,
              nik: this.userNIK || userId
            })
            
            // Dispatch global event
            window.dispatchEvent(new CustomEvent('profile-updated', { 
              detail: {
                photoURL: photoURL,
                displayName: this.userDisplayName,
                email: this.userEmail,
                nik: this.userNIK || userId
              }
            }))
          }
        }
      } catch (error) {
        // Silently fail - user might not have profile photo (same as VideoPlayer comments)
        console.warn(`ProfileDropdown: Could not load photo for user ${userId}:`, error)
      } finally {
        this.loadingPhoto = false
      }
    },
  }
}
</script>

<style scoped>
.profile-dropdown-wrapper {
  position: relative;
}

.profile-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  border-radius: 50%;
  overflow: visible;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.profile-btn:hover:not(:disabled) {
  transform: scale(1.05);
}

.profile-btn:active:not(:disabled),
.profile-btn:focus:not(:disabled) {
  outline: none;
  transform: scale(0.98);
}

.profile-btn:active:not(:disabled) .profile-avatar,
.profile-btn:active:not(:disabled) .profile-avatar-placeholder,
.profile-btn:focus:not(:disabled) .profile-avatar,
.profile-btn:focus:not(:disabled) .profile-avatar-placeholder {
  border-color: #4285f4;
  box-shadow: 0 0 0 3px rgba(66, 133, 244, 0.2);
}

.profile-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.profile-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e5e7eb;
  display: block;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.profile-btn:hover:not(:disabled) .profile-avatar {
  border-color: #cbd5e1;
}

.profile-avatar-placeholder {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 600;
  border: 2px solid #e5e7eb;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.profile-btn:hover:not(:disabled) .profile-avatar-placeholder {
  border-color: #cbd5e1;
}

/* Dropdown Animation */
.dropdown-fade-enter-active {
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.dropdown-fade-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.dropdown-fade-enter-from {
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
}

.dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-5px) scale(0.98);
}

.dropdown-fade-enter-to,
.dropdown-fade-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  min-width: 280px;
  z-index: 1000;
  overflow: hidden;
}

.dropdown-header {
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  background: #f9fafb;
}

.dropdown-avatar-wrapper {
  position: relative;
  display: inline-block;
}

.dropdown-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e5e7eb;
  display: block;
}

.dropdown-avatar-placeholder {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 600;
  border: 2px solid #e5e7eb;
  flex-shrink: 0;
}

.dropdown-user-info {
  flex: 1;
  min-width: 0;
}

.dropdown-name {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-phone {
  margin: 0;
  font-size: 12px;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-divider {
  height: 1px;
  background: #e5e7eb;
  margin: 8px 0;
}

.dropdown-items {
  padding: 8px 0;
}

.dropdown-item {
  width: 100%;
  padding: 12px 16px;
  background: none;
  border: none;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: #334155;
  transition: background-color 0.2s;
}

.dropdown-item:hover {
  background: #f3f4f6;
}

.dropdown-item:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.dropdown-item:disabled:hover {
  background: transparent;
}

.dropdown-item.success {
  color: #10b981;
}

.dropdown-item.success svg {
  color: #10b981;
}

.dropdown-item.success:hover {
  background: #d1fae5;
}

.dropdown-avatar-reject-btn {
  position: absolute;
  top: -4px;
  left: -4px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #dc2626;
  border: 2px solid #fff;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: transform 0.2s;
}

.dropdown-avatar-reject-btn:hover {
  transform: scale(1.1);
  background: #b91c1c;
}

.dropdown-avatar-reject-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.dropdown-avatar-upload-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.dropdown-item svg {
  color: #64748b;
  flex-shrink: 0;
}

.dropdown-item.logout-item {
  color: #dc2626;
}

.dropdown-item.logout-item svg {
  color: #dc2626;
}

.dropdown-item.logout-item:hover {
  background: #fee2e2;
  color: #b91c1c;
}

.dropdown-item.admin-item {
  color: #667eea;
}

.dropdown-item.admin-item svg {
  color: #667eea;
}

.dropdown-item.admin-item:hover {
  background: #eef2ff;
  color: #5568d3;
}

.dropdown-footer {
  border-top: 1px solid #e5e7eb;
  padding: 8px 0;
}

@media (max-width: 768px) {
  .dropdown-menu {
    min-width: 260px;
  }
  
  .dropdown-footer {
    padding: 8px 0;
    margin-top: 0;
  }
  
  .dropdown-footer .dropdown-item {
    border-radius: 0;
  }
}
</style>
