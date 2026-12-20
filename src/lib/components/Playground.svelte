<script lang="ts">
  import { playgroundItems } from "@/data/projects";
  import type { PlaygroundCategory } from "@/types";

  const allCategories: PlaygroundCategory[] = [
    ...new Set(playgroundItems.map((item) => item.category)),
  ];

  let activeCategory = $state<PlaygroundCategory | "All">("All");

  const filteredItems = $derived(
    activeCategory === "All"
      ? playgroundItems
      : playgroundItems.filter((item) => item.category === activeCategory),
  );

  // Sticker animation
  function stick(node: HTMLAnchorElement, index: number) {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (
      index < 0 ||
      motion.matches ||
      !node.animate ||
      !("IntersectionObserver" in window)
    ) return;

    const angle = [-9, 7, -6, 9][index % 4];

    let animation: Animation | undefined;

    node.style.opacity = "0";

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        observer.disconnect();

        node.style.opacity = "";

        animation = node.animate(
          [
            {
              opacity: 0,
              transformOrigin: "50% 12%",
              transform: `perspective(850px) translateY(-32px) rotate(${angle}deg) rotateX(24deg) scale(1.1)`,
              boxShadow: "0 26px 34px #22180e38"
            },
            {
              offset: 0.32,
              opacity: 1,
              transformOrigin: "50% 12%",
              transform: `perspective(850px) translateY(-11px) rotate(${angle * 0.45}deg) rotateX(13deg) scale(1.05)`,
              boxShadow: "0 14px 24px #22180e30"
            },
            {
              offset: 0.7,
              opacity: 1,
              transformOrigin: "50% 12%",
              transform: `perspective(850px) translateY(1px) rotate(${-angle * 0.09}deg) rotateX(0deg) scale(0.985)`,
              boxShadow: "0 1px 3px #22180e18"
            },
            {
              opacity: 1,
              transform: "none",
              transformOrigin: "50% 12%",
              boxShadow: "0 0 0 transparent"
            }
          ],
          {
            duration: 560,
            delay: index * 145,
            easing: "cubic-bezier(0.32, 0.05, 0.33, 1)",
            fill: "backwards"
          }
        );
      },
      {
        rootMargin: "0px 0px -12px 0px"
      }
    );

    function reveal() {
      observer.disconnect();
      animation?.cancel();
      node.style.opacity = "";
    }

    observer.observe(node);

    node.addEventListener("focus", reveal);
    motion.addEventListener("change", reveal);

    return {
      destroy() {
        reveal();
        node.removeEventListener("focus", reveal);
        motion.removeEventListener("change", reveal);
      }
    };
  }
</script>

<section
  id="playground"
  class="overflow-x-clip py-16 px-6 bg-stone-50/50"
>
  <div class="max-w-content mx-auto">

    <!-- Title -->
    <h2
      class="font-display text-3xl md:text-4xl italic text-stone-800 mb-2"
    >
      Playground
    </h2>

    <p class="text-stone-500 mb-8">
      Side projects I've worked on
    </p>

    <!-- Category filter -->
    <div class="flex flex-wrap gap-2 mb-8">
      <button
        class="px-4 py-1.5 rounded-full text-sm transition-colors {activeCategory ===
        'All'
          ? 'bg-stone-900 text-white'
          : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'}"
        onclick={() => (activeCategory = "All")}
      >
        All
      </button>

      {#each allCategories as cat}
        <button
          class="px-4 py-1.5 rounded-full text-sm transition-colors {activeCategory ===
          cat
            ? 'bg-stone-900 text-white'
            : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'}"
          onclick={() => (activeCategory = cat)}
        >
          {cat}
        </button>
      {/each}
    </div>

    <!-- Playground grid -->
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">

      {#each filteredItems as item, i (activeCategory + ":" + item.slug)}

        <a
          use:stick={i}
          href="/projects/{item.slug}"
          class="playground-item group aspect-square rounded-xl overflow-hidden bg-stone-200 relative"
        >
          <img
            src={item.thumbnail}
            alt={item.title}
            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onerror={(e: Event) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />

          <!-- Hover overlay -->
          <div
            class="absolute inset-0 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-t from-black/60 to-transparent z-10"
          >
            <h3 class="text-white font-medium text-sm">
              {item.title}
            </h3>

            <span class="text-white/70 text-xs mt-0.5">
              View &rarr;
            </span>
          </div>
        </a>

      {/each}

    </div>
  </div>
</section>