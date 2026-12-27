<script lang="ts">
  interface Props {
    class?: string;
  }

  let { class: className = "size-8" }: Props = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 32 32"
  fill="none"
  class={className}
  aria-hidden="true"
>
  <rect width="32" height="32" rx="8" class="fill-[#0f766e] dark:fill-[#115e59]" />
  <path
    d="M16 5.5 24 8.75v6.5c0 5.15-3.45 9.65-8 11.25-4.55-1.6-8-6.1-8-11.25v-6.5L16 5.5Z"
    fill="#ffffff"
    fill-opacity="0.1"
    stroke="#f6f6f3"
    stroke-width="1.75"
    stroke-linejoin="round"
  />
  <rect x="11.25" y="10.75" width="9.5" height="1.8" rx="0.9" fill="#f6f6f3" />
  <rect x="11.25" y="14.35" width="9.5" height="2.6" rx="1.2" fill="#5eead4" />
  <rect x="11.25" y="18.65" width="6" height="1.8" rx="0.9" fill="#f6f6f3" fill-opacity="0.85" />
</svg>
