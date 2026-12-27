<script lang="ts">
  import Lab from '../components/Lab.svelte'

  let decl = $state<'object' | 'string'>('object')
  let compiled = $state(false)
  let ran = $state(false)

  function compile() {
    compiled = true
    ran = false
  }
  function run() {
    compiled = true
    ran = true
  }
  function pick(v: 'object' | 'string') {
    decl = v
    compiled = false
    ran = false
  }
</script>

<Lab title="Дыра в звуковости: ковариантные массивы Java">
  <div class="lab-row">
    <span class="lab-label">Объявление</span>
    <button class="lab-btn" aria-pressed={decl === 'object'} onclick={() => pick('object')}>
      Object[] objs = new String[1]
    </button>
    <button class="lab-btn" aria-pressed={decl === 'string'} onclick={() => pick('string')}>
      String[] objs = new String[1]
    </button>
  </div>

  <pre class="term">{decl === 'object'
      ? 'Object[] objs = new String[1];\nobjs[0] = 42;'
      : 'String[] objs = new String[1];\nobjs[0] = 42;'}</pre>

  <div class="lab-row">
    <button class="lab-btn" onclick={compile}>Скомпилировать</button>
    <button class="lab-btn lab-btn--warn" onclick={run}>Запустить</button>
  </div>

  {#if compiled}
    {#if decl === 'string'}
      <div class="lab-out lab-out--bad">ошибка компиляции: incompatible types: int cannot be converted to String
строка objs[0] = 42; отвергнута статически</div>
    {:else}
      <div class="lab-out lab-out--ok">компиляция прошла: String[] &lt;: Object[], запись в элемент Object[] статически разрешена</div>
      {#if ran}
        <div class="lab-out lab-out--bad">Exception in thread "main" java.lang.ArrayStoreException: java.lang.Integer
  at Main.main(Main.java:2)
присваивание прошло статическую проверку и упало в рантайме</div>
      {/if}
    {/if}
  {/if}
</Lab>
