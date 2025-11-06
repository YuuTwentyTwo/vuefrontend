<template>
  <header class="header" :class="{ 'sidebar-shifted': sidebarMobileOpen }">
    <div class="header-content">
      <div class="header-left">
        <button 
          v-if="isMobile" 
          @click="toggleSidebar" 
          class="menu-btn" 
          :disabled="loginModalOpen"
          aria-label="Toggle menu"
        >
          <transition name="icon-rotate" mode="out-in">
            <X v-if="sidebarMobileOpen" key="close" :size="20" stroke-width="2" />
            <Menu v-else key="menu" :size="20" stroke-width="2" />
          </transition>
        </button>
        <div v-if="!isMobile" class="logo-section">
          <img :src="logoImage" alt="Bram Archive" class="logo-img" />
          <h2 class="logo-text">Bram Archive</h2>
        </div>
        <div v-if="isMobile" class="page-title-mobile">
          <h2 class="mobile-page-title">{{ displayTitle }}</h2>
        </div>
      </div>
      
      <nav v-if="!isMobile" class="header-nav">
        <a
          v-for="item in navItems"
          :key="item.key"
          href="#"
          :class="['nav-link', { 'active': currentPage === item.key, 'disabled': loginModalOpen }]"
          @click.prevent="loginModalOpen ? null : handleNavigate(item.key)"
        >
          <component :is="item.icon" :size="18" stroke-width="2" class="nav-link-icon" />
          <span class="nav-link-text">{{ item.label }}</span>
        </a>
      </nav>
      
      <div class="header-right">
        <ProfileDropdown
          v-if="isLoggedIn"
          :key="`profile-${userPhotoURL ? 'with-photo' : 'no-photo'}-${userNIK || userEmail || 'default'}`"
          :user-display-name="userDisplayName"
          :user-email="userEmail"
          :user-photo-url="userPhotoURL"
          :user-tlp="userTlp"
          :user-nik="userNIK"
          :login-modal-open="loginModalOpen"
          @settings="handleSettings"
          @logout="handleLogout"
          @photo-uploaded="handlePhotoUploaded"
        />
        <button v-else @click="handleLogin" class="login-btn" :disabled="loginModalOpen">
          Masuk
        </button>
      </div>
    </div>
  </header>
</template>

<script>
import { Menu, X, Video, Folder, User, MessageCircle } from 'lucide-vue-next'
import ProfileDropdown from './ProfileDropdown.vue'
import logoImage from '@/assets/bram.png'

export default {
  name: 'Header',
  components: {
    Menu,
    X,
    Video,
    Folder,
    User,
    MessageCircle,
    ProfileDropdown
  },
  data() {
    return {
      logoImage: logoImage,
      isMobile: false,
      navItems: [
        { key: 'video', label: 'Video', icon: 'Video' },
        { key: 'files', label: 'Files', icon: 'Folder' },
        { key: 'AI', label: 'BramAI', icon: 'MessageCircle' },
        { key: 'profile', label: 'Profile', icon: 'User' }
      ]
    }
  },
  props: {
    pageTitle: {
      type: String,
      default: ''
    },
    currentPage: {
      type: String,
      default: 'video'
    },
    isLoggedIn: {
      type: Boolean,
      default: false
    },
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
    sidebarCollapsed: {
      type: Boolean,
      default: false
    },
    sidebarMobileOpen: {
      type: Boolean,
      default: false
    },
    loginModalOpen: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    displayTitle() {
      if (this.pageTitle) return this.pageTitle
      const titles = {
        'video': 'Video',
        'files': 'Files',
        'AI': 'BramAI',
        'profile': 'Profile'
      }
      return titles[this.currentPage] || 'Bram Archive'
    }
  },
  mounted() {
    this.checkMobile()
    this.handleResize = () => {
      this.checkMobile()
    }
    window.addEventListener('resize', this.handleResize)
  },
  beforeUnmount() {
    if (this.handleResize) {
      window.removeEventListener('resize', this.handleResize)
    }
  },
  methods: {
    checkMobile() {
      this.isMobile = window.innerWidth <= 1024
    },
    toggleSidebar() {
      this.$emit('toggle-sidebar')
    },
    handleNavigate(page) {
      this.$emit('navigate', page)
    },
    handleLogin() {
      this.$emit('login')
    },
    handleSettings() {
      this.$emit('settings')
    },
    handleLogout() {
      this.$emit('logout')
    },
    handlePhotoUploaded(profile) {
      // Forward photo upload event to parent
      this.$emit('photo-uploaded', profile)
    }
  }
}
</script>

<style scoped>
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  z-index: 10001;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s ease;
}

.header-content {
  width: 100%;
  padding: 0 24px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  height: 100%;
  background: #f9fafb;
  gap: 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
  min-width: 0;
}

.menu-btn {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 8px;
  cursor: pointer;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  position: relative;
}

.menu-btn svg {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.menu-btn:hover:not(:disabled) {
  background: #f3f4f6;
  border-color: #d1d5db;
  color: #374151;
}

.menu-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.logo-img {
  width: 56px;
  height: 56px;
  object-fit: contain;
  border-radius: 8px;
  background: #f3f4f6;
  padding: 6px;
  flex-shrink: 0;
}

.logo-text {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #3b82f6;
  letter-spacing: -0.5px;
  white-space: nowrap;
}

.page-title-mobile {
  display: flex;
  align-items: center;
  margin-left: 12px;
}

.mobile-page-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #0f172a;
  white-space: nowrap;
}

.header-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  color: #6b7280;
  text-decoration: none;
  border-radius: 8px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: 14px;
  font-weight: 500;
  position: relative;
  overflow: hidden;
}

.nav-link::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.1), transparent);
  transition: left 0.5s ease;
}

.nav-link:hover::before {
  left: 100%;
}

.nav-link:hover {
  background: #f3f4f6;
  color: #374151;
  transform: translateY(-2px);
}

.nav-link.active {
  background: #dbeafe;
  color: #3b82f6;
  font-weight: 600;
  animation: activePulse 0.5s ease-out;
}

@keyframes activePulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
}

.nav-link.active .nav-link-icon {
  color: #3b82f6;
}

.nav-link.disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

.nav-link.disabled:hover {
  background: transparent;
  transform: none;
}

.nav-link-icon {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  color: #9ca3af;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.nav-link:hover .nav-link-icon {
  color: #6b7280;
  transform: scale(1.1);
}

.nav-link.active .nav-link-icon {
  animation: iconBounce 0.5s ease-out;
}

@keyframes iconBounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-3px);
  }
}

.nav-link-text {
  white-space: nowrap;
}

.header-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  min-width: 0;
}

.login-btn {
  padding: 10px 20px;
  background: #3b82f6;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.login-btn:hover:not(:disabled) {
  background: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.login-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (min-width: 1025px) {
  .menu-btn {
    display: none;
  }
}

@media (max-width: 1024px) {
  .header-content {
    padding: 0 16px;
  }
  
  .header-nav {
    display: none;
  }
  
  .logo-text {
    font-size: 16px;
  }
  
  .logo-img {
    width: 48px;
    height: 48px;
  }
}

@media (max-width: 768px) {
  .header {
    height: 70px;
  }
  
  .header-content {
    display: flex;
    justify-content: space-between;
    padding: 0 16px;
    gap: 16px;
  }
  
  .header-left {
    gap: 14px;
    flex: 0 1 auto;
    min-width: 0;
    display: flex;
    align-items: center;
  }
  
  .header-right {
    flex: 0 0 auto;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    margin-left: auto;
  }
  
  .logo-text {
    font-size: 16px;
  }
  
  .logo-img {
    width: 48px;
    height: 48px;
  }
  
  .menu-btn {
    width: 36px;
    height: 36px;
    padding: 8px;
  }
  
  .login-btn {
    padding: 8px 16px;
    font-size: 13px;
  }
  
  .header.sidebar-shifted {
    transform: translateX(260px);
  }
}

/* Icon Rotate Animation for Menu/X */
.icon-rotate-enter-active,
.icon-rotate-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.icon-rotate-enter-from {
  opacity: 0;
  transform: rotate(-90deg) scale(0.8);
}

.icon-rotate-leave-to {
  opacity: 0;
  transform: rotate(90deg) scale(0.8);
}

.icon-rotate-enter-to,
.icon-rotate-leave-from {
  opacity: 1;
  transform: rotate(0deg) scale(1);
}

</style>
