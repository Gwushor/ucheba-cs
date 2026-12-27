<script lang="ts">
  let { title, tag = 'Стенд', children } = $props()
</script>

<div class="lab">
  <div class="lab__head">
    <span class="lab__tag">{tag}</span>
    <span class="lab__title">{title}</span>
  </div>
  <div class="lab__body">
    {@render children()}
  </div>
</div>
