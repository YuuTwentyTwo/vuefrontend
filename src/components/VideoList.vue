<template>
  <div class="video-list">
    <div class="video-grid">
      <VideoCard
        v-for="video in videos"
        :key="video.videoId || video.id"
        :video-id="video.videoId || video.id"
        :title="video.title"
        :thumbnail="video.thumbnail"
        :channel-name="video.channelName || video.channel"
        :channel-avatar="video.channelAvatar"
        :view-count="video.viewCount || video.views"
        :upload-date="video.uploadDate || video.date"
        :duration="video.duration"
        :video-url="video.videoUrl || video.url"
        @video-click="handleVideoClick"
      />
    </div>
  </div>
</template>

<script>
import VideoCard from './VideoCard.vue'

export default {
  name: 'VideoList',
  components: {
    VideoCard
  },
  props: {
    videos: {
      type: Array,
      required: true,
      default: () => []
    }
  },
  methods: {
    handleVideoClick(video) {
      this.$emit('video-click', video)
    }
  }
}
</script>

<style scoped>
.video-list {
  width: 100%;
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  padding: 24px;
}

@media (max-width: 1024px) {
  .video-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
    padding: 20px;
  }
}

@media (max-width: 768px) {
  .video-grid {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 16px;
  }
}
</style>
