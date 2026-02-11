<template>
  <t-upload
    action="http://localhost:3000/common/upload"
    :format-response="formatResponse"
    v-model="files"
    theme="image"
    accept="image/*"
    :max-size="5"
    @fail="handleFail"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { MessagePlugin } from 'tdesign-vue-next';

const files = ref([]);

const formatResponse = (res: any) => {
  if (res.url) {
    return { url: res.url, name: res.filename };
  }
  return { error: 'Upload failed' };
};

const handleFail = ({ file }: any) => {
  MessagePlugin.error(`Upload failed: ${file.name}`);
};
</script>
