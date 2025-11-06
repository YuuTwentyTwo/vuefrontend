<template>
  <div class="chats-page">
    <div class="page-header">
      <div class="header-content">
        <h2 class="page-title">Chat Management</h2>
        <p class="page-subtitle">Kelola semua chat sessions</p>
      </div>
      <button @click="openExportModal" class="export-btn">
        <Download :size="20" stroke-width="2" />
        <span>Export All</span>
      </button>
    </div>
    
    <div class="chats-container">
      <!-- Category Tabs - Removed ChatAI tab, only show ChatAdmin -->

      <!-- Search Bar -->
      <div class="search-bar">
        <Search :size="20" stroke-width="2" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Cari chat..."
          class="search-input"
        />
      </div>

      <!-- Chat List -->
      <div class="chat-list-container">
        <!-- ChatAdmin Only -->
        <div v-if="filteredAdminChats.length === 0" class="empty-chat-list">
          <MessageSquare :size="48" stroke-width="1.5" />
          <p>Tidak ada chat dengan admin</p>
        </div>
        <div
          v-for="chat in filteredAdminChats"
          :key="chat.sessionId"
          class="chat-item"
          :class="{ active: selectedChat?.sessionId === chat.sessionId }"
          @click="selectChat(chat)"
        >
          <div class="chat-item-avatar">
            <MessageCircle :size="40" stroke-width="2" />
          </div>
          <div class="chat-item-content">
            <div class="chat-item-header">
              <span class="chat-item-name">{{ chat.userName }}</span>
              <span class="chat-item-time">{{ formatTime(chat.lastMessageTime) }}</span>
            </div>
            <div class="chat-item-preview">
              <span class="last-message">{{ chat.lastMessage || 'Tidak ada pesan' }}</span>
              <span v-if="chat.unreadCount > 0" class="unread-count">{{ chat.unreadCount }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Chat Detail Panel (Desktop) -->
    <div v-if="selectedChat && !isMobile" class="chat-detail-panel">
      <div class="chat-detail-header">
        <div class="chat-detail-info">
          <div class="chat-avatar">
            <MessageCircle :size="32" stroke-width="2" />
          </div>
          <div class="chat-info">
            <span class="chat-name">{{ selectedChat.userName }}</span>
            <span class="chat-session">{{ selectedChat.sessionId }}</span>
          </div>
        </div>
        <div class="chat-actions">
          <button
            v-if="selectedChat.isAdminChat"
            @click="closeAdminChat"
            class="close-btn"
            title="Tutup Session Admin"
          >
            <X :size="20" stroke-width="2.5" />
            <span>Tutup Session</span>
          </button>
        </div>
      </div>

      <!-- Messages -->
      <div class="chat-messages" ref="messagesEl">
        <div v-if="selectedChat.messages.length === 0" class="empty-chat">
          <p>Memuat pesan...</p>
        </div>
        <div
          v-for="(msg, index) in selectedChat.messages"
          :key="msg.id || msg.timestamp || index"
          class="message-row"
          :class="msg.sender"
        >
          <!-- User Message -->
          <div v-if="msg.sender === 'user'" class="message-bubble user">
            <div v-if="msg.image && msg.image.data" class="message-image-wrapper">
              <img :src="`data:${msg.image.mime_type};base64,${msg.image.data}`" alt="User image" class="message-image" />
              <button @click="downloadImage(`data:${msg.image.mime_type};base64,${msg.image.data}`)" class="download-image-btn" title="Unduh gambar">
                <Download :size="16" stroke-width="2" />
              </button>
            </div>
            <div v-if="msg.message || msg.question" class="message-text">{{ msg.message || msg.question || '' }}</div>
            <div class="message-meta">
              <span class="message-time">{{ formatTime(msg.timestamp) }}</span>
            </div>
          </div>

          <!-- Admin Message -->
          <div v-else-if="msg.sender === 'admin'" class="message-bubble admin">
            <div class="message-sender-label">Admin</div>
            <div v-if="msg.image && msg.image.data" class="message-image-wrapper">
              <img :src="`data:${msg.image.mime_type};base64,${msg.image.data}`" alt="Admin image" class="message-image" />
              <button @click="downloadImage(`data:${msg.image.mime_type};base64,${msg.image.data}`)" class="download-image-btn" title="Unduh gambar">
                <Download :size="16" stroke-width="2" />
              </button>
            </div>
            <div v-if="msg.message || msg.answer" class="message-text">{{ msg.message || msg.answer || '' }}</div>
            <div class="message-meta">
              <span class="message-time">{{ formatTime(msg.timestamp) }}</span>
            </div>
          </div>

          <!-- Bot Message -->
          <div v-else class="message-bubble bot">
            <div class="message-sender-label">Bot</div>
            <div v-if="msg.image && msg.image.data" class="message-image-wrapper">
              <img :src="`data:${msg.image.mime_type};base64,${msg.image.data}`" alt="Bot image" class="message-image" />
              <button @click="downloadImage(`data:${msg.image.mime_type};base64,${msg.image.data}`)" class="download-image-btn" title="Unduh gambar">
                <Download :size="16" stroke-width="2" />
              </button>
            </div>
            <div v-if="msg.message || msg.answer || msg.text" class="message-text">{{ msg.message || msg.answer || msg.text || '' }}</div>
            <div class="message-meta">
              <span class="message-time">{{ formatTime(msg.timestamp) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Input Bar -->
      <div v-if="selectedChat.isAdminChat" class="chat-input-bar">
        <div v-if="selectedChat.selectedImage" class="image-preview-container">
          <img :src="selectedChat.selectedImage" alt="Preview" class="image-preview" />
          <button @click="removeImage(selectedChat)" class="remove-image-btn">
            <X :size="18" stroke-width="2.5" />
          </button>
        </div>
        
        <div class="input-wrapper">
          <label for="image-upload" class="image-upload-label">
            <Paperclip :size="20" stroke-width="2.5" />
          </label>
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            @change="handleImageSelect($event, selectedChat)"
            style="display: none"
            :disabled="selectedChat.sending"
          />
          <input
            v-model="selectedChat.inputText"
            @keyup.enter="sendMessage(selectedChat)"
            type="text"
            placeholder="Ketik balasan..."
            class="chat-input"
            :disabled="selectedChat.sending"
          />
          <button
            @click="sendMessage(selectedChat)"
            class="send-btn"
            :disabled="(!selectedChat.inputText || !selectedChat.inputText.trim()) && !selectedChat.selectedImage || selectedChat.sending"
          >
            <Send :size="20" stroke-width="2.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- Chat Modal (Mobile - WhatsApp style) -->
    <div v-if="selectedChat && isMobile" class="chat-modal-overlay" @click="closeChat">
      <div class="chat-modal" @click.stop>
        <div class="chat-modal-header">
          <button @click="closeChat" class="chat-modal-back">
            <ChevronLeft :size="24" stroke-width="2" />
          </button>
          <div class="chat-modal-info">
            <div class="chat-avatar">
              <MessageCircle :size="32" stroke-width="2" />
            </div>
            <div class="chat-info">
              <span class="chat-name">{{ selectedChat.userName }}</span>
              <span class="chat-session">{{ selectedChat.sessionId }}</span>
            </div>
          </div>
          <button
            v-if="selectedChat.isAdminChat"
            @click="closeAdminChat"
            class="chat-modal-close"
            title="Tutup Session Admin"
          >
            <X :size="20" stroke-width="2.5" />
          </button>
        </div>

        <!-- Messages -->
        <div class="chat-messages" ref="messagesEl">
          <div v-if="selectedChat.messages.length === 0" class="empty-chat">
            <p>Memuat pesan...</p>
          </div>
          <div
            v-for="(msg, index) in selectedChat.messages"
            :key="msg.id || msg.timestamp || index"
            class="message-row"
            :class="msg.sender"
          >
            <!-- User Message -->
            <div v-if="msg.sender === 'user'" class="message-bubble user">
              <div v-if="msg.image && msg.image.data" class="message-image-wrapper">
                <img :src="`data:${msg.image.mime_type};base64,${msg.image.data}`" alt="User image" class="message-image" />
                <button @click="downloadImage(`data:${msg.image.mime_type};base64,${msg.image.data}`)" class="download-image-btn" title="Unduh gambar">
                  <Download :size="16" stroke-width="2" />
                </button>
              </div>
              <div v-if="msg.message || msg.question" class="message-text">{{ msg.message || msg.question || '' }}</div>
              <div class="message-meta">
                <span class="message-time">{{ formatTime(msg.timestamp) }}</span>
              </div>
            </div>

            <!-- Admin Message -->
            <div v-else-if="msg.sender === 'admin'" class="message-bubble admin">
              <div class="message-sender-label">Admin</div>
              <div v-if="msg.image && msg.image.data" class="message-image-wrapper">
                <img :src="`data:${msg.image.mime_type};base64,${msg.image.data}`" alt="Admin image" class="message-image" />
                <button @click="downloadImage(`data:${msg.image.mime_type};base64,${msg.image.data}`)" class="download-image-btn" title="Unduh gambar">
                  <Download :size="16" stroke-width="2" />
                </button>
              </div>
              <div v-if="msg.message || msg.answer" class="message-text">{{ msg.message || msg.answer || '' }}</div>
              <div class="message-meta">
                <span class="message-time">{{ formatTime(msg.timestamp) }}</span>
              </div>
            </div>

            <!-- Bot Message -->
            <div v-else class="message-bubble bot">
              <div class="message-sender-label">Bot</div>
              <div v-if="msg.image && msg.image.data" class="message-image-wrapper">
                <img :src="`data:${msg.image.mime_type};base64,${msg.image.data}`" alt="Bot image" class="message-image" />
                <button @click="downloadImage(`data:${msg.image.mime_type};base64,${msg.image.data}`)" class="download-image-btn" title="Unduh gambar">
                  <Download :size="16" stroke-width="2" />
                </button>
              </div>
              <div v-if="msg.message || msg.answer || msg.text" class="message-text">{{ msg.message || msg.answer || msg.text || '' }}</div>
              <div class="message-meta">
                <span class="message-time">{{ formatTime(msg.timestamp) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Input Bar -->
        <div v-if="selectedChat.isAdminChat" class="chat-input-bar">
          <div v-if="selectedChat.selectedImage" class="image-preview-container">
            <img :src="selectedChat.selectedImage" alt="Preview" class="image-preview" />
            <button @click="removeImage(selectedChat)" class="remove-image-btn">
              <X :size="18" stroke-width="2.5" />
            </button>
          </div>
          
          <div class="input-wrapper">
            <label for="image-upload-mobile" class="image-upload-label">
              <Paperclip :size="20" stroke-width="2.5" />
            </label>
            <input
              id="image-upload-mobile"
              type="file"
              accept="image/*"
              @change="handleImageSelect($event, selectedChat)"
              style="display: none"
              :disabled="selectedChat.sending"
            />
            <input
              v-model="selectedChat.inputText"
              @keyup.enter="sendMessage(selectedChat)"
              type="text"
              placeholder="Ketik balasan..."
              class="chat-input"
              :disabled="selectedChat.sending"
            />
            <button
              @click="sendMessage(selectedChat)"
              class="send-btn"
              :disabled="(!selectedChat.inputText || !selectedChat.inputText.trim()) && !selectedChat.selectedImage || selectedChat.sending"
            >
              <Send :size="20" stroke-width="2.5" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Export Modal -->
    <div v-if="showExportModal" class="export-modal-overlay" @click="showExportModal = false">
      <div class="export-modal" @click.stop>
        <div class="export-modal-header">
          <h3>Export Chat</h3>
          <button @click="showExportModal = false" class="export-modal-close">
            <X :size="24" stroke-width="2.5" />
          </button>
        </div>
        <div class="export-modal-content">
          <div class="export-search-wrapper">
            <Search :size="20" stroke-width="2" />
            <input
              v-model="exportSessionSearch"
              type="text"
              placeholder="Cari session..."
              class="export-search-input"
            />
          </div>
          <div class="export-session-list">
            <div v-if="filteredExportSessions.length === 0" class="empty-export-list">
              <FileText :size="48" stroke-width="1.5" />
              <p>Tidak ada session untuk diekspor</p>
            </div>
            <div
              v-for="session in filteredExportSessions"
              :key="session.sessionId"
              class="export-session-item"
              @click="exportSelectedSession(session)"
            >
              <div class="export-session-avatar">
                <MessageCircle :size="32" stroke-width="2" />
              </div>
              <div class="export-session-info">
                <div class="export-session-name">{{ session.userName }}</div>
                <div class="export-session-id">{{ session.sessionId }}</div>
              </div>
              <Download :size="20" stroke-width="2" class="export-icon" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { 
  MessageCircle,
  MessageSquare,
  Send,
  X,
  Paperclip,
  Download,
  Search,
  FileText,
  ChevronLeft
} from 'lucide-vue-next'

export default {
  name: 'ChatsPage',
  components: {
    MessageCircle,
    MessageSquare,
    Send,
    X,
    Paperclip,
    Download,
    Search,
    FileText,
    ChevronLeft
  },
  props: {
    adminChats: {
      type: Array,
      default: () => []
    },
    activeUsers: {
      type: Array,
      default: () => []
    },
    selectedChat: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      searchQuery: '',
      exportSessionSearch: '',
      showExportModal: false,
      allSessions: [],
      isMobile: false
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
  computed: {
    filteredAdminChats() {
      if (!this.searchQuery.trim()) {
        return this.adminChats
      }
      const query = this.searchQuery.toLowerCase()
      return this.adminChats.filter(chat =>
        chat.userName.toLowerCase().includes(query) ||
        chat.sessionId.toLowerCase().includes(query) ||
        chat.lastMessage.toLowerCase().includes(query)
      )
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
  methods: {
    checkMobile() {
      this.isMobile = window.innerWidth <= 1024
    },
    selectChat(chat) {
      this.$emit('select-chat', chat)
    },
    closeChat() {
      // Close chat on mobile (back button or overlay click)
      this.$emit('select-chat', null)
    },
    closeAdminChat() {
      this.$emit('close-admin-chat', this.selectedChat)
    },
    sendMessage(chat) {
      this.$emit('send-message', chat)
    },
    handleImageSelect(event, chat) {
      this.$emit('handle-image-select', event, chat)
    },
    removeImage(chat) {
      this.$emit('remove-image', chat)
    },
    downloadImage(imageData) {
      this.$emit('download-image', imageData)
    },
    openExportModal() {
      this.$emit('open-export-modal')
    },
    exportSelectedSession(session) {
      this.$emit('export-session', session)
    },
    formatTime(timestamp) {
      if (!timestamp) return ''
      const date = new Date(timestamp)
      const now = new Date()
      const diff = now - date
      const minutes = Math.floor(diff / 60000)
      const hours = Math.floor(diff / 3600000)
      const days = Math.floor(diff / 86400000)
      
      if (minutes < 1) return 'Baru saja'
      if (minutes < 60) return `${minutes} menit yang lalu`
      if (hours < 24) return `${hours} jam yang lalu`
      if (days < 7) return `${days} hari yang lalu`
      
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      })
    }
  }
}
</script>

<style scoped>
.chats-page {
  display: flex;
  height: calc(100vh - 70px);
  padding: 24px;
  gap: 24px;
}

.page-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 70px;
  border-bottom: 1px solid #e5e7eb;
  background: #fff;
  z-index: 10;
}

.header-content {
  flex: 1;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 4px 0;
}

.page-subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.export-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #667eea;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.export-btn:hover {
  background: #5568d3;
}

.chats-container {
  flex: 1;
  background: #fff;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  max-width: 400px;
}

.category-tabs {
  display: flex;
  border-bottom: 1px solid #e5e7eb;
  padding: 0 16px;
}

.category-tab {
  flex: 1;
  padding: 12px 16px;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s;
}

.category-tab:hover {
  color: #0f172a;
}

.category-tab.active {
  color: #667eea;
  border-bottom-color: #667eea;
}

.badge {
  background: #667eea;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 12px;
  min-width: 20px;
  text-align: center;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.search-bar svg {
  color: #94a3b8;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 14px;
  color: #0f172a;
}

.search-input::placeholder {
  color: #94a3b8;
}

.chat-list-container {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.empty-chat-list {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #94a3b8;
  text-align: center;
}

.empty-chat-list svg {
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-chat-list p {
  font-size: 14px;
  margin: 0;
}

.chat-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
  margin-bottom: 4px;
}

.chat-item:hover {
  background: #f8fafc;
}

.chat-item.active {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
}

.chat-item-avatar {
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

.chat-item-content {
  flex: 1;
  min-width: 0;
}

.chat-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.chat-item-name {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
}

.chat-item-time {
  font-size: 12px;
  color: #94a3b8;
}

.chat-item-preview {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.last-message {
  font-size: 13px;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.unread-count {
  background: #667eea;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 12px;
  min-width: 20px;
  text-align: center;
}

.chat-detail-panel {
  flex: 1;
  background: #fff;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chat-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
}

.chat-detail-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chat-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chat-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.chat-name {
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
}

.chat-session {
  font-size: 12px;
  color: #64748b;
}

.chat-actions {
  display: flex;
  gap: 8px;
}

.close-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #fee2e2;
  color: #dc2626;
  border: 1px solid #fecaca;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #fecaca;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.empty-chat {
  text-align: center;
  padding: 60px 20px;
  color: #94a3b8;
}

.message-row {
  display: flex;
  width: 100%;
}

.message-row.user {
  justify-content: flex-start;
}

.message-row.admin,
.message-row.bot {
  justify-content: flex-end;
}

.message-bubble {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 12px;
  position: relative;
}

.message-bubble.user {
  background: #f1f5f9;
  color: #0f172a;
  border-bottom-left-radius: 4px;
}

.message-bubble.admin {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-bottom-right-radius: 4px;
}

.message-bubble.bot {
  background: #e0f2fe;
  color: #0c4a6e;
  border-bottom-right-radius: 4px;
}

.message-sender-label {
  font-size: 11px;
  font-weight: 600;
  margin-bottom: 4px;
  opacity: 0.8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.message-image-wrapper {
  position: relative;
  margin-bottom: 8px;
}

.message-image {
  max-width: 100%;
  border-radius: 8px;
}

.download-image-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.download-image-btn:hover {
  background: rgba(0, 0, 0, 0.8);
}

.message-text {
  font-size: 14px;
  line-height: 1.5;
  word-wrap: break-word;
}

.message-meta {
  margin-top: 8px;
  display: flex;
  justify-content: flex-end;
}

.message-time {
  font-size: 11px;
  opacity: 0.7;
}

.chat-input-bar {
  border-top: 1px solid #e5e7eb;
  padding: 16px 20px;
  background: #f8fafc;
}

.image-preview-container {
  position: relative;
  margin-bottom: 12px;
}

.image-preview {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
}

.remove-image-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  background: #ef4444;
  color: #fff;
  border: none;
  border-radius: 50%;
  width: 28px;
  height: 28px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.input-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 24px;
  padding: 8px 12px;
}

.image-upload-label {
  cursor: pointer;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;
}

.image-upload-label:hover {
  color: #0f172a;
}

.chat-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 14px;
  color: #0f172a;
}

.chat-input::placeholder {
  color: #94a3b8;
}

.send-btn {
  background: #667eea;
  color: #fff;
  border: none;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.send-btn:hover:not(:disabled) {
  background: #5568d3;
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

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

/* Mobile WhatsApp-style Chat Modal */
.chat-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10000;
  display: flex;
  flex-direction: column;
  animation: fadeIn 0.2s ease-out;
}

.chat-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #fff;
  display: flex;
  flex-direction: column;
  animation: slideIn 0.3s ease-out;
}

.chat-modal-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #e5e7eb;
  background: #fff;
  flex-shrink: 0;
}

.chat-modal-back {
  background: none;
  border: none;
  cursor: pointer;
  color: #0f172a;
  padding: 8px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.chat-modal-back:hover {
  background: #f3f4f6;
}

.chat-modal-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.chat-modal-close {
  background: #fee2e2;
  color: #dc2626;
  border: none;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.chat-modal-close:hover {
  background: #fecaca;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}

@media (max-width: 1024px) {
  .chats-page {
    flex-direction: column;
    padding: 16px;
    height: calc(100vh - 70px);
    overflow: hidden;
  }
  
  .page-header {
    position: relative;
    padding: 0 0 16px 0;
    height: auto;
    border-bottom: 1px solid #e5e7eb;
    margin-bottom: 16px;
  }
  
  .header-content {
    flex: 1;
  }
  
  .page-title {
    font-size: 20px;
  }
  
  .page-subtitle {
    font-size: 13px;
  }
  
  .export-btn {
    padding: 8px 16px;
    font-size: 13px;
  }
  
  .chats-container {
    max-width: 100%;
    height: 100%;
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  
  .chat-detail-panel {
    display: none;
  }
  
  .category-tabs {
    flex-shrink: 0;
  }
  
  .category-tab {
    font-size: 13px;
    padding: 10px 12px;
  }
  
  .search-bar {
    flex-shrink: 0;
    padding: 12px;
  }
  
  .chat-list-container {
    flex: 1;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }
  
  .chat-item {
    padding: 12px;
    margin-bottom: 2px;
  }
  
  .chat-item-avatar {
    width: 48px;
    height: 48px;
  }
  
  .chat-item-name {
    font-size: 14px;
  }
  
  .chat-item-time {
    font-size: 11px;
  }
  
  .last-message {
    font-size: 12px;
  }
  
  /* Mobile chat modal styles */
  .chat-modal .chat-messages {
    flex: 1;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    padding: 16px;
  }
  
  .chat-modal .chat-input-bar {
    flex-shrink: 0;
    padding: 12px 16px;
  }
  
  .chat-modal .input-wrapper {
    padding: 6px 10px;
  }
  
  .chat-modal .chat-input {
    font-size: 14px;
  }
  
  .chat-modal .message-bubble {
    max-width: 85%;
    font-size: 14px;
    padding: 10px 14px;
  }
  
  .chat-modal .message-text {
    font-size: 14px;
    line-height: 1.4;
  }
}

@media (max-width: 768px) {
  .chats-page {
    padding: 12px;
  }
  
  .page-title {
    font-size: 18px;
  }
  
  .export-btn span {
    display: none;
  }
  
  .export-btn {
    padding: 8px;
    min-width: 40px;
  }
}
</style>
