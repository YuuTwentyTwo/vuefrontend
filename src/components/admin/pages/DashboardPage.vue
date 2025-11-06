<template>
  <div class="dashboard-page">
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon videos">
          <Video :size="24" stroke-width="2" />
        </div>
        <div class="stat-content">
          <h3 class="stat-value">{{ stats.totalVideos || 0 }}</h3>
          <p class="stat-label">Total Videos</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon files">
          <Folder :size="24" stroke-width="2" />
        </div>
        <div class="stat-content">
          <h3 class="stat-value">{{ stats.totalFiles || 0 }}</h3>
          <p class="stat-label">Total Files</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon chats">
          <MessageSquare :size="24" stroke-width="2" />
        </div>
        <div class="stat-content">
          <h3 class="stat-value">{{ stats.totalChats || 0 }}</h3>
          <p class="stat-label">Active Chats</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon users">
          <Users :size="24" stroke-width="2" />
        </div>
        <div class="stat-content">
          <h3 class="stat-value">{{ stats.totalUsers || 0 }}</h3>
          <p class="stat-label">Total Users</p>
        </div>
      </div>
    </div>
    
    <div class="dashboard-grid">
      <div class="dashboard-card">
        <h3 class="card-title">Recent Activity</h3>
        <div class="activity-list">
          <div v-for="activity in recentActivities" :key="activity.id" class="activity-item">
            <div class="activity-icon">
              <component :is="activity.icon" :size="16" stroke-width="2" />
            </div>
            <div class="activity-content">
              <p class="activity-text">{{ activity.text }}</p>
              <span class="activity-time">{{ activity.time }}</span>
            </div>
          </div>
          <div v-if="recentActivities.length === 0" class="empty-activity">
            <p>No recent activity</p>
          </div>
        </div>
      </div>
      
      <div class="dashboard-card">
        <h3 class="card-title">Quick Actions</h3>
        <div class="quick-actions">
          <button @click="$emit('navigate', 'videos')" class="action-btn">
            <Video :size="20" stroke-width="2" />
            <span>Manage Videos</span>
          </button>
          <button @click="$emit('navigate', 'files')" class="action-btn">
            <Folder :size="20" stroke-width="2" />
            <span>Manage Files</span>
          </button>
          <button @click="$emit('navigate', 'chats')" class="action-btn">
            <MessageSquare :size="20" stroke-width="2" />
            <span>View Chats</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { Video, Folder, MessageSquare, Users, Clock, FileText, UserPlus } from 'lucide-vue-next'

export default {
  name: 'DashboardPage',
  components: {
    Video,
    Folder,
    MessageSquare,
    Users,
    Clock,
    FileText,
    UserPlus
  },
  props: {
    stats: {
      type: Object,
      default: () => ({
        totalVideos: 0,
        totalFiles: 0,
        totalChats: 0,
        totalUsers: 0
      })
    }
  },
  data() {
    return {
      recentActivities: [
        {
          id: 1,
          text: 'New video uploaded',
          time: '2 minutes ago',
          icon: 'Video'
        },
        {
          id: 2,
          text: 'User registered',
          time: '15 minutes ago',
          icon: 'UserPlus'
        },
        {
          id: 3,
          text: 'Chat session started',
          time: '1 hour ago',
          icon: 'MessageSquare'
        }
      ]
    }
  }
}
</script>

<style scoped>
.dashboard-page {
  padding: 24px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  border: 1px solid #e5e7eb;
  transition: all 0.2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.stat-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
}

.stat-icon.videos {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.files {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.chats {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.users {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 4px 0;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #64748b;
  margin: 0;
  font-weight: 500;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 24px;
}

.dashboard-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #0f172a;
  margin: 0 0 20px 0;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  background: #f8fafc;
  transition: background-color 0.2s;
}

.activity-item:hover {
  background: #f1f5f9;
}

.activity-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #667eea;
  flex-shrink: 0;
}

.activity-content {
  flex: 1;
}

.activity-text {
  font-size: 14px;
  font-weight: 500;
  color: #0f172a;
  margin: 0 0 4px 0;
}

.activity-time {
  font-size: 12px;
  color: #64748b;
}

.empty-activity {
  text-align: center;
  padding: 40px 20px;
  color: #94a3b8;
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: #0f172a;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
  transform: translateX(4px);
}

.action-btn svg {
  color: #667eea;
}

@media (max-width: 768px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
