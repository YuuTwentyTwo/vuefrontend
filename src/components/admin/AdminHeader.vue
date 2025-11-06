<template>
  <header class="header">
    <div class="header-content">
      <div class="header-left">
        <button 
          v-if="isMobile" 
          @click="$emit('toggle-sidebar')" 
          class="menu-btn" 
          aria-label="Toggle menu"
        >
          <Menu :size="20" stroke-width="2" />
        </button>
        <div class="logo-section">
          <img :src="logoImage" alt="Bram Archive" class="logo-img" />
          <h2 class="logo-text">Bram Archive</h2>
        </div>
      </div>
      
      <nav v-if="!isMobile" class="header-nav">
        <a
          v-for="item in navItems"
          :key="item.key"
          href="#"
          :class="['nav-link', { 'active': currentPage === item.key }]"
          @click.prevent="$emit('navigate', item.key)"
        >
          <component :is="item.icon" :size="18" stroke-width="2" class="nav-link-icon" />
          <span class="nav-link-text">{{ item.label }}</span>
        </a>
      </nav>
      
      <div class="header-right">
        <button class="notification-btn" aria-label="Notifications">
          <Bell :size="18" stroke-width="2" />
          <span v-if="notificationCount > 0" class="notification-badge">{{ notificationCount }}</span>
        </button>
        
        <ProfileDropdown
          v-if="isLoggedIn"
          :key="`profile-${userPhotoURL ? 'with-photo' : 'no-photo'}-${userNIK || userEmail || 'default'}`"
          :user-display-name="userName"
          :user-email="userEmail"
          :user-photo-url="userPhotoURL"
          :user-tlp="userTlp"
          :user-nik="userNIK"
          :is-admin-context="true"
          @settings="handleSettings"
          @logout="handleLogout"
          @photo-uploaded="handlePhotoUploaded"
        />
      </div>
    </div>
  </header>
</template>

<script>
import { Menu, LayoutDashboard, Video, Folder, MessageSquare, Users, Settings, Bell } from 'lucide-vue-next'
import ProfileDropdown from '../ProfileDropdown.vue'
import logoImage from '@/assets/bram.png'

export default {
  name: 'AdminHeader',
  components: {
    Menu,
    LayoutDashboard,
    Video,
    Folder,
    MessageSquare,
    Users,
    Settings,
    Bell,
    ProfileDropdown
  },
  props: {
    pageTitle: {
      type: String,
      default: 'Dashboard'
    },
    userName: {
      type: String,
      default: 'Admin'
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
    isLoggedIn: {
      type: Boolean,
      default: true
    },
    notificationCount: {
      type: Number,
      default: 0
    },
    sidebarCollapsed: {
      type: Boolean,
      default: false
    },
    currentPage: {
      type: String,
      default: 'dashboard'
    }
  },
  data() {
    return {
      logoImage: logoImage,
      isMobile: false,
      navItems: [
        { key: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
        { key: 'videos', label: 'Videos', icon: 'Video' },
        { key: 'files', label: 'Files', icon: 'Folder' },
        { key: 'chats', label: 'Chats', icon: 'MessageSquare' },
        { key: 'users', label: 'Users', icon: 'Users' },
        { key: 'settings', label: 'Profile', icon: 'Settings' }
      ]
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
    handleSettings() {
      this.$emit('navigate', 'settings')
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
  z-index: 999;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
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
}

.menu-btn:hover {
  background: #f3f4f6;
  border-color: #d1d5db;
  color: #374151;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.logo-img {
  width: 48px;
  height: 48px;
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
  transition: all 0.2s;
  font-size: 14px;
  font-weight: 500;
}

.nav-link:hover {
  background: #f3f4f6;
  color: #374151;
}

.nav-link.active {
  background: #dbeafe;
  color: #3b82f6;
  font-weight: 600;
}

.nav-link.active .nav-link-icon {
  color: #3b82f6;
}

.nav-link-icon {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  color: #9ca3af;
  transition: color 0.2s;
}

.nav-link:hover .nav-link-icon {
  color: #6b7280;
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

.notification-btn {
  position: relative;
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
}

.notification-btn:hover {
  background: #f3f4f6;
  border-color: #d1d5db;
  color: #374151;
}

.notification-badge {
  position: absolute;
  top: -2px;
  right: -2px;
  background: #ef4444;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
  border: 2px solid #ffffff;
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
    width: 44px;
    height: 44px;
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
    grid-template-columns: none;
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
    width: 44px;
    height: 44px;
  }
  
  .menu-btn {
    width: 36px;
    height: 36px;
    padding: 8px;
  }
  
  .notification-btn {
    width: 32px;
    height: 32px;
    padding: 6px;
  }
}
</style>
