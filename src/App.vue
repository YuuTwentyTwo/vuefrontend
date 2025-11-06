<template>
  <div class="app">
    <!-- Background Video -->
    <div class="video-background">
      <video
        autoplay
        loop
        muted
        playsinline
        class="bg-video"
      >
        <source :src="bgVideo" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      <div class="video-overlay"></div>
    </div>
    
    <!-- Content -->
    <div class="app-content">
      <AdminDashboard v-if="isAdminPage" />
      <HomePage v-else-if="isHomePage" />
    </div>
  </div>
</template>

<script>
import AdminDashboard from './components/AdminDashboardNew.vue'
import HomePage from './components/HomePage.vue'
import bgVideo from './assets/bg.mp4'

export default {
  name: 'App',
  components: {
    AdminDashboard,
    HomePage
  },
  data() {
    return {
      isAdminPage: false,
      isHomePage: false,
      bgVideo: bgVideo
    }
  },
  mounted() {
    // Check current route
    this.checkRoute()
    
    // Listen for hash changes
    window.addEventListener('hashchange', this.checkRoute)
  },
  beforeUnmount() {
    window.removeEventListener('hashchange', this.checkRoute)
  },
  methods: {
    checkRoute() {
      const path = window.location.pathname
      const hash = window.location.hash
      
      // Check if admin page
      if (path === '/admin' || hash === '#/admin') {
        // Check for unified token (chatbot_token) and admin role
        const chatbotToken = localStorage.getItem('chatbot_token')
        const chatbotUserDetails = localStorage.getItem('chatbot_user_details')
        
        // CRITICAL: If user types /admin directly without authentication, redirect to home
        if (!chatbotToken) {
          console.log('App: No token found, redirecting to home')
          window.location.href = '/'
          return
        }
        
        // Check if user has admin role
        let isAdmin = false
        if (chatbotUserDetails) {
          try {
            const userDetails = JSON.parse(chatbotUserDetails)
            const role = userDetails?.Role || userDetails?.role || 'user'
            isAdmin = role.toLowerCase() === 'admin'
          } catch (e) {
            console.error('Error parsing user details:', e)
          }
        }
        
        // If user is not admin, redirect to home
        if (!isAdmin) {
          console.log('App: User is not admin, redirecting to home')
          window.location.href = '/'
          return
        }
        
        this.isAdminPage = true
        this.isHomePage = false
      } 
      // Check if home page or root
      else if (path === '/' || path === '/home' || hash === '#/home' || hash === '') {
        this.isHomePage = true
        this.isAdminPage = false
      }
      // Default to home page
      else {
        this.isHomePage = true
        this.isAdminPage = false
      }
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow-x: hidden;
}

.app {
  position: relative;
  min-height: 100vh;
  width: 100%;
  overflow-x: hidden;
}

.video-background {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  overflow: hidden;
}

.bg-video {
  position: absolute;
  top: 50%;
  left: 50%;
  min-width: 100%;
  min-height: 100%;
  width: auto;
  height: auto;
  transform: translate(-50%, -50%);
  object-fit: cover;
}

.video-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(249, 250, 251, 0.7);
  z-index: 1;
}

.app-content {
  position: relative;
  z-index: 1;
  min-height: 100vh;
  width: 100%;
}
</style>