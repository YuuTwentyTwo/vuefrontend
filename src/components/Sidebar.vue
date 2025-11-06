<template>
  <aside :class="['sidebar', { 'collapsed': isCollapsed, 'mobile-open': mobileOpen }]">
    <div class="sidebar-header">
      <div class="logo-section">
        <img :src="logoImage" alt="Bram Archive" class="logo-img" />
        <div class="logo-text-wrapper">
          <h2 class="logo-text">Bram Archive</h2>
        </div>
      </div>
    </div>
    
    <nav class="sidebar-nav">
      <div class="nav-section">
        <h3 class="nav-section-title">Menu</h3>
        <a 
          v-for="item in menuItems" 
          :key="item.key"
          href="#" 
          :class="['nav-item', { 'active': currentPage === item.key, 'disabled': loginModalOpen }]" 
          @click.prevent="loginModalOpen ? null : $emit('navigate', item.key)"
        >
          <component :is="item.icon" :size="20" stroke-width="2" class="nav-icon" />
          <span class="nav-text">{{ item.label }}</span>
        </a>
      </div>
    </nav>
  </aside>
</template>

<script>
import { Video, Folder, User, MessageCircle, X } from 'lucide-vue-next'
import logoImage from '@/assets/bram.png'

export default {
  name: 'Sidebar',
  components: {
    Video,
    Folder,
    User,
    MessageCircle,
    X
  },
  props: {
    isOpen: {
      type: Boolean,
      default: true
    },
    currentPage: {
      type: String,
      default: 'video'
    },
    isCollapsed: {
      type: Boolean,
      default: false
    },
    mobileOpen: {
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
      logoImage: logoImage,
      menuItems: [
        { key: 'video', label: 'Video', icon: 'Video' },
        { key: 'files', label: 'Files', icon: 'Folder' },
        { key: 'AI', label: 'BramAI', icon: 'MessageCircle' },
        { key: 'profile', label: 'Profile', icon: 'User' }
      ]
    }
  },
  emits: ['navigate', 'close-sidebar']
}
</script>

<style scoped>
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  width: 260px;
  height: 100vh;
  background: transparent;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  z-index: 10000;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.04);
}

.sidebar.collapsed {
  width: 80px;
}

.sidebar-header {
  padding: 24px 20px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f9fafb;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: center;
  width: 100%;
}

.logo-img {
  width: 40px;
  height: 40px;
  object-fit: contain;
  border-radius: 8px;
  background: #f3f4f6;
  padding: 6px;
  flex-shrink: 0;
}

.logo-text-wrapper {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.logo-text {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #3b82f6;
  letter-spacing: -0.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  padding: 16px 0;
  background: #ffffff;
}

.nav-section {
  margin-bottom: 24px;
}

.nav-section-title {
  font-size: 11px;
  font-weight: 600;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 0 20px 12px 20px;
  margin: 0;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  color: #6b7280;
  text-decoration: none;
  transition: all 0.2s;
  border-left: 3px solid transparent;
  position: relative;
}

.nav-item:hover {
  background: #f3f4f6;
  color: #374151;
}

.nav-item.active {
  background: #dbeafe;
  color: #3b82f6;
  border-left-color: #3b82f6;
  font-weight: 600;
}

.nav-item.active .nav-icon {
  color: #3b82f6;
}

.nav-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

.nav-item.disabled:hover {
  background: transparent;
}

.nav-icon {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  color: #9ca3af;
  transition: color 0.2s;
}

.nav-item:hover .nav-icon {
  color: #6b7280;
}

.nav-text {
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.sidebar.collapsed .logo-text-wrapper {
  display: none;
}

.sidebar.collapsed .logo-section {
  justify-content: center;
}

.sidebar.collapsed .nav-text {
  display: none;
}

.sidebar.collapsed .nav-item {
  justify-content: center;
  padding: 12px;
}

/* Scrollbar */
.sidebar-nav::-webkit-scrollbar {
  width: 6px;
}

.sidebar-nav::-webkit-scrollbar-track {
  background: #f9fafb;
}

.sidebar-nav::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 3px;
}

.sidebar-nav::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}

@media (min-width: 1025px) {
  .sidebar {
    display: none !important;
  }
}

@media (max-width: 1024px) {
  .sidebar {
    width: 260px;
    transform: translateX(-100%);
    transition: transform 0.3s ease;
  }
  
  .sidebar.mobile-open {
    transform: translateX(0);
    box-shadow: 4px 0 16px rgba(0, 0, 0, 0.1);
  }
}
</style>
