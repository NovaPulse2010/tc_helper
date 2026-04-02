<script lang="ts" setup>
const route = useRoute() as any;

useHead({
  script: [
    { src: route.query.url },
  ]
});
onMounted(() => {
  ssq.push('chatOpen');
});
</script>
