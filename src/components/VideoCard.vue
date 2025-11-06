<template>
  <div class="video-card" @click="handleClick">
    <div class="video-thumbnail">
      <img :src="thumbnail" :alt="title" />
      <div class="video-duration" v-if="duration">{{ duration }}</div>
    </div>
    <div class="video-info">
      <div class="video-channel-avatar" v-if="channelAvatar">
        <img :src="channelAvatar" :alt="channelName" />
      </div>
      <div class="video-details">
        <h3 class="video-title" :title="title">{{ title }}</h3>
        <div class="video-meta">
          <span class="channel-name">{{ channelName }}</span>
          <span class="view-count">{{ viewCount }}</span>
          <span class="upload-date">{{ uploadDate }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'VideoCard',
  props: {
    videoId: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    thumbnail: {
      type: String,
      required: true
    },
    channelName: {
      type: String,
      required: true
    },
    channelAvatar: {
      type: String,
      default: ''
    },
    viewCount: {
      type: String,
      default: '0'
    },
    uploadDate: {
      type: String,
      default: ''
    },
    duration: {
      type: String,
      default: ''
    },
    videoUrl: {
      type: String,
      default: ''
    }
  },
  methods: {
    handleClick() {
      this.$emit('video-click', {
        videoId: this.videoId,
        videoUrl: this.videoUrl || this.videoId,
        title: this.title,
        thumbnail: this.thumbnail,
        channelName: this.channelName
      })
    }
  }
}
</script>

<style scoped>
.video-card {
  cursor: pointer;
  width: 100%;
  display: flex;
  flex-direction: column;
}

.video-thumbnail {
  position: relative;
  width: 100%;
  padding-bottom: 56.25%; /* 16:9 aspect ratio */
  background: #000;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 12px;
}

.video-thumbnail::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.2);
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: 1;
  pointer-events: none;
}

.video-card:hover .video-thumbnail::before {
  opacity: 1;
}

.video-thumbnail img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: filter 0.3s ease;
}

.video-card:hover .video-thumbnail img {
  filter: grayscale(0.2);
}

.video-duration {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.8);
  color: #fff;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  z-index: 2;
}

.video-info {
  display: flex;
  gap: 12px;
}

.video-channel-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  background: #f0f0f0;
}

.video-channel-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.video-details {
  flex: 1;
  min-width: 0;
}

.video-title {
  font-size: 16px;
  font-weight: 500;
  color: #0f0f0f;
  margin: 0 0 8px 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.video-meta {
  font-size: 14px;
  color: #606060;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.video-meta span::before {
  content: '•';
  margin-right: 4px;
}

.video-meta span:first-child::before {
  content: '';
  margin-right: 0;
}

.channel-name {
  color: #606060;
}

.view-count,
.upload-date {
  color: #606060;
}

@media (max-width: 768px) {
  .video-card {
    margin-bottom: 24px;
  }
  
  .video-title {
    font-size: 14px;
  }
  
  .video-meta {
    font-size: 12px;
  }
}
</style>
