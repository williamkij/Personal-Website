<script lang="ts">
    import { publications } from "@/data/publications";
    import TorquePods from "./TorquePods.svelte";
    import LiquidTimeline from "./LiquidTimeline.svelte";

    const enableTorquePodsLinks = false;
    const torquePodsDetails = "/torquepods.html";

    const papers = [...publications].sort(
  (a, b) => b.year - a.year
);

const authorLinks: Record<string, string> = {
  "Jiawen Yao": "https://www.jiawenyao.com/",
  "Liang He": "https://www.lianghe.me/",
  "Ken Nakagaki": "https://www.ken-nakagaki.com/"
};

const demos = [
  "Boxing glove",
  "Table tennis paddle",
  "Dumbbell",
  "Stopper"
];

let active = $state(-1);
    const pubTitle = "Publications";

let pubText = $state(pubTitle);
let pubTyping = $state(false);

function typePublications(node: HTMLElement) {
  if (
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) return;

  let index = 0;
  let deleting = false;
  let timer: number;
  let running = false;

  pubText = "";

  function type() {
    if (!running) return;

    if (!deleting) {
      index++;
      pubText = pubTitle.slice(0, index);

      if (index === pubTitle.length) {
        deleting = true;
        timer = window.setTimeout(type, 2000);
        return;
      }
    } else {
      index--;
      pubText = pubTitle.slice(0, index);

      if (index === 0) {
        deleting = false;
      }
    }

    timer = window.setTimeout(type, 120);
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        if (running) return;

        running = true;
        pubTyping = true;

        timer = window.setTimeout(type, 120);
      } else {
        running = false;
        clearTimeout(timer);
      }
    },
    {
      threshold: 0.1
    }
  );

  observer.observe(node);

  return {
    destroy() {
      running = false;
      observer.disconnect();
      clearTimeout(timer);
    }
  };
}
  
    function preview(i: number, event: PointerEvent) {
      if (
        event.pointerType === "mouse" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        active = i;
      }
    }

    /* Publications Scroll Reveal */

function publicationReveal(node: HTMLElement) {
  const reduce = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  if (
    reduce.matches ||
    !("IntersectionObserver" in window) ||
    typeof node.animate !== "function" ||
    node.getBoundingClientRect().top < window.innerHeight
  ) return;

  let animation: Animation | undefined;

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;

      show();

      if (reduce.matches) return;

      animation = node.animate(
        [
          {
            opacity: 0,
            transform: "translateY(18px)"
          },
          {
            opacity: 1,
            transform: "translateY(0)"
          }
        ],
        {
          duration: 650,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)"
        }
      );
    },
    {
      rootMargin: "0px 0px -20px 0px"
    }
  );

  function show() {
    observer.disconnect();
    node.style.removeProperty("opacity");
    node.removeEventListener("focusin", show);
  }

  node.style.opacity = "0";

  node.addEventListener("focusin", show);

  observer.observe(node);

  return {
    destroy() {
      show();
      animation?.cancel();
    }
  };
}
  </script>
  
  <section
    id="publications"
    class="py-16 px-6"
    aria-labelledby="pub-heading"
  >
    <!-- Section title -->
    <h2
    id="pub-heading"
    use:typePublications
    class="font-display text-4xl md:text-5xl italic text-stone-800 mb-10 text-center"
  >
    <span class="sr-only">Publications</span>
  
    <span aria-hidden="true">{pubText}</span>{#if pubTyping}<span
      aria-hidden="true"
      class="inline-block w-[2px] h-[1em] bg-stone-800 ml-1 animate-pulse align-middle"
    ></span>{/if}
  </h2>

    <!-- Featured Publication: TorquePods -->
    <div
  class="mb-20 md:mb-24"
  use:publicationReveal
>
        <TorquePods detailsHref={torquePodsDetails}>
  
          <div class="mt-4 flex flex-wrap gap-2">
  
            <a
              href={enableTorquePodsLinks
                ? "https://drive.google.com/file/d/1ooqcxN05aL3Hmz1GgKbpVH4dR74S2wnB/view?usp=sharing"
                : undefined}
              aria-disabled={!enableTorquePodsLinks}
              tabindex={enableTorquePodsLinks ? undefined : 0}
              aria-label={enableTorquePodsLinks ? undefined : "Paper, coming soon"}
              target="_blank"
              rel="noopener noreferrer"
              class="tp-resource" id="tp-paper-link"
            >
              Paper ↗
            </a>
  
            <a
              href={enableTorquePodsLinks
                ? "https://drive.google.com/file/d/11YQ7csV57K2Z3pOVkM8tT3lMSsnKkMf8/view?usp=sharing"
                : undefined}
              aria-disabled={!enableTorquePodsLinks}
              tabindex={enableTorquePodsLinks ? undefined : 0}
              aria-label={enableTorquePodsLinks ? undefined : "Video, coming soon"}
              target="_blank"
              rel="noopener noreferrer"
              class="tp-resource" id="tp-video-link"
            >
              Video ↗
            </a>

            <a
              href={torquePodsDetails}
              data-sveltekit-reload
              class="tp-resource tp-details"
              aria-label="TorquePods details"
            >
              Details ↗
            </a>
  
          </div>
  
        </TorquePods>
      </div>

    <!-- Other Publications -->
    <div class="max-w-[1200px] mx-auto space-y-16">
  
      {#each papers as paper, i (paper.slug)}
  
        {@const primary = paper.links.find(link => link.label === "Paper") ?? paper.links[0]}
  
        <article
        class="publication"
        use:publicationReveal
        data-year={i === 0 || papers[i - 1].year !== paper.year
          ? paper.year
          : ""}
      >
  
          <!-- Year -->
          <div class="text-lg font-semibold text-stone-800">
            {#if i === 0 || papers[i - 1].year !== paper.year}
              {paper.year}
            {/if}
          </div>
  
          <!-- Publication cover -->
          {#if paper.slug === "massmov"}
  <div
    class="cover strips"
    role="group"
    aria-label="Mass.mov demonstrations"
    class:playing={active >= 0}
    onpointerleave={e => {
      if (e.pointerType === "mouse") active = -1;
    }}
  >
    {#each paper.images as image, j}
      <button
        type="button"
        class="relative min-w-0 overflow-hidden"
        class:expanded={active === j}
        aria-label={"Preview " + demos[j]}
        aria-pressed={active === j}
        onpointerenter={e => preview(j, e)}
        onclick={() => active = active === j ? -1 : j}
        onkeydown={e => {
          if (e.key === "Escape") active = -1;
        }}
        onblur={() => {
          if (active === j) active = -1;
        }}
      >
        <img
          src={image.src}
          alt=""
          loading="lazy"
          style:object-position={image.position}
        />

        {#if active === j}
          <video
            class="absolute inset-0 h-full w-full object-cover"
            src={"/images/publications/massmov/mass" + (j + 1) + ".mp4"}
            autoplay
            muted
            loop
            playsinline
            aria-hidden="true"
            onplaying={e => e.currentTarget.style.opacity = "1"}
            onerror={() => active = -1}
          ></video>
        {/if}
      </button>
    {/each}

    <span class="caption" aria-hidden="true">
      {paper.projectName}
      <span>{paper.title}</span>
    </span>
  </div>

{:else}

  <a
    class="cover"
    href={primary?.href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={paper.projectName + ": " + paper.title}
  >
    {#each paper.images as image}
      <img
        src={image.src}
        alt=""
        loading="lazy"
        style:object-position={image.position}
      />
    {/each}

    <span class="caption" aria-hidden="true">
      {paper.projectName}
      <span>{paper.title}</span>
    </span>
  </a>
{/if}
  
          <!-- Publication information -->
          <div class="min-w-0 lg:pl-5">
  
            <!-- Paper title -->
            <h3 class="text-2xl lg:text-[clamp(28px,2.6vw,34px)] font-semibold text-stone-900 leading-[1.25] tracking-tight">
              {paper.title}
            </h3>
  
            <!-- Authors -->
            <p class="mt-4 text-base leading-7 text-stone-600">
                {#each paper.authors as author, j}
                {@const isMe = author === "Yue Jin" || author === "Memphis Yue Jin"}
              
                {#if authorLinks[author]}
                  <a
                    class="author-link"
                    href={authorLinks[author]}
                    target="_blank"
                    rel="noopener noreferrer"
                  >{author}</a>
                {:else}
                  <span class:me={isMe}>{author}</span>
                {/if}{j < paper.authors.length - 1 ? ", " : ""}
              {/each}
            </p>
  
            <!-- Venue -->
            <p class="mt-3 text-base text-stone-500">
              {paper.venue} · {paper.year}
            </p>
  
            <!-- Resource buttons -->
            <div class="mt-4 flex flex-wrap gap-2">
              {#each paper.links as link}
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="glass-button"
                >
                  {link.label} ↗
                </a>
              {/each}
            </div>
  
          </div>
  
        </article>
  
      {/each}
  
    </div>
    <LiquidTimeline />

  </section>

  <style>
    /* Publication layout */
  
    .publication {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: center;
  gap: 24px;
}

.publication > div:first-child {
  display: none;
}
  
    /* Highlight my name */
  
    .me {
      font-weight: 700;
      color: #1c1917;
    }
  
    /* Cover container */
  
    .cover {
      position: relative;
  
      width: 100%;
      aspect-ratio: 16 / 9;
  
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr);
  
      container-type: inline-size;
  
      overflow: hidden;
      border-radius: 16px;
  
      background: #222;
    }
  
    /* Cover images */
  
    .cover img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  
    /* Dark overlay and project name */
  
    .caption {
  position: absolute;
  inset: 0;
  padding-top: 15.7cqw;

  background: linear-gradient(
    #08090c08,
    #08090c50 40%,
    #08090c60 68%,
    #08090c0a
  );

  color: white;
  text-align: center;
  font: 500 13.4cqw/1 Arial, sans-serif;
  letter-spacing: -0.045em;
  text-shadow: 0 1px 3px #0009, 0 2px 10px #0008;

  pointer-events: none;
  transition: opacity 0.18s ease;
}
  
    /* Cover subtitle */
  
    .caption span {
      display: block;
  
      width: 90%;
      margin: 4.6cqw auto 0;
  
      font: 500 3.65cqw/1.15 Arial, sans-serif;
  
      letter-spacing: -0.01em;
      text-wrap: balance;
    }
  
    /* Responsive layout */
  
    @media (max-width: 800px) {
      .publication {
        grid-template-columns: minmax(0, 1fr);
        gap: 16px;
        max-width: 520px;
        margin-inline: auto;
      }
  
      .publication > div:first-child:empty {
        display: none;
      }
    }

    /* Mass.mov Interactive Cover */

.cover.strips {
  display: flex;
  position: relative;
  overflow: hidden;
  isolation: isolate;
}

/* Default image strips */

.strips button {
  position: relative;
  flex: 1 1 0%;
  min-width: 0;
  padding: 0;
  margin: 0;
  border: 0;
  overflow: hidden;
  background: transparent;
  cursor: pointer;

  transition:
    flex-grow 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Expand the selected strip */

.strips button.expanded {
  flex-grow: 3;
}

/* Image and video positioning */

.strips img,
.strips video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}

/* Video fade in */

.strips video {
  opacity: 0;
  transition: opacity 0.18s ease;
  z-index: 1;
}

/* Cover title */

.strips .caption {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;

  transition: opacity 0.18s ease;

  background: linear-gradient(
    #08090c08,
    #08090c50 40%,
    #08090c60 68%,
    #08090c0a
  );

  text-shadow:
    0 1px 3px #0009,
    0 2px 10px #0008;
}

/* Hide title during playback */

.strips.playing .caption {
  opacity: 0;
}

/* Keyboard accessibility */

.strips button:focus-visible {
  outline: 3px solid white;
  outline-offset: -4px;
  z-index: 3;
}

/* Reduced motion */

@media (prefers-reduced-motion: reduce) {
  .strips button,
  .strips .caption,
  .strips video {
    transition: none;
  }
}

.author-link {
  color: inherit;
  text-decoration: underline;
  text-decoration-color: #a8a29e;
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
  transition: color 0.25s ease,
              text-decoration-color 0.25s ease;
}

.author-link:hover {
  color: #1c1917;
  text-decoration-color: #1c1917;
}

/* Unified Liquid Glass Buttons */

#publications .glass-button,
#publications .tp-resource {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  height: 44px;
  padding: 0 24px;

  box-sizing: border-box;
  border: none;
  border-radius: 999px;

  font-size: 15px;
  font-weight: 500;
  letter-spacing: -0.015em;
  text-decoration: none;
  white-space: nowrap;
  color: #1d1d1f;

  cursor: pointer;
  overflow: hidden;
  isolation: isolate;

  background:
    linear-gradient(
      175deg,
      rgba(255, 255, 255, 0.28),
      transparent 42%
    ),
    var(--pub-fill, #f0f0f3);

  box-shadow:
    0 1px 2px rgba(20, 22, 30, 0.05),
    0 3px 8px rgba(20, 22, 30, 0.04);

    transition:
  transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
  box-shadow 0.35s ease;
}

/* TorquePods Paper */

#publications #tp-paper-link,
#publications .tp-paper {
  --pub-fill: #ffda37;
}

/* TorquePods Video */

#publications #tp-video-link,
#publications .tp-video {
  --pub-fill: #e8e8ed;
}

#publications .tp-resource.tp-details {
  background: #101010;
  color: #fff;
}

@media (max-width: 420px) {
  #publications .tp-resource {
    padding-inline: clamp(10px, 3.5vw, 15px);
  }
}

/* Remove previous glass reflections */

#publications .glass-button::before,
#publications .glass-button::after,
#publications .tp-resource::before,
#publications .tp-resource::after {
  content: none;
}

/* Hover */

@media (hover: hover) and (pointer: fine) {
  #publications .glass-button:hover,
  #publications .tp-resource:hover {
    transform: translateY(-2px) scale(1.035);

    box-shadow:
      0 2px 4px rgba(20, 22, 30, 0.05),
      0 6px 16px rgba(20, 22, 30, 0.09);
  }
}

/* Press */

#publications .glass-button:active,
#publications .tp-resource:active {
  transform: scale(0.975);

  box-shadow:
    0 1px 2px rgba(20, 22, 30, 0.06);
}

/* Keyboard focus */

#publications .glass-button:focus-visible,
#publications .tp-resource:focus-visible {
  outline: 2px solid #0066cc;
  outline-offset: 3px;
}

/* Reduced motion */

@media (prefers-reduced-motion: reduce) {
  #publications .glass-button,
  #publications .tp-resource,
  #publications .glass-button:hover,
  #publications .tp-resource:hover,
  #publications .glass-button:active,
  #publications .tp-resource:active {
    transition: none;
    transform: none;
  }
}

/* Coming Soon Liquid Glass Tooltip */

#publications .tp-resource[aria-disabled="true"] {
  position: relative;
  overflow: visible;
  cursor: default;
}

#publications .tp-resource[aria-disabled="true"]::after {
  content: "Coming soon";
  position: absolute;
  inset: auto;
  bottom: calc(100% + 10px);
  left: 50%;
  width: max-content;
  padding: 8px 15px;
  border-radius: 999px;
  background: rgba(245, 245, 247, 0.82);
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.75);
  box-shadow:
    0 3px 10px rgba(0, 0, 0, 0.06),
    0 8px 24px rgba(0, 0, 0, 0.06);
  color: #1d1d1f;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.015em;
  line-height: 1.3;
  white-space: nowrap;
  opacity: 0;
  transform: translate(-50%, 6px) scale(0.94);
  pointer-events: none;
  z-index: 20;
  transition:
    opacity 0.22s ease,
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

#publications .tp-resource[aria-disabled="true"]:is(:hover, :focus-visible) {
  z-index: 10;
}

#publications .tp-resource[aria-disabled="true"]:is(:hover, :focus-visible)::after {
  opacity: 1;
  transform: translate(-50%, 0) scale(1);
}

@media (prefers-reduced-motion: reduce) {
  #publications .tp-resource[aria-disabled="true"]::after {
    transition: none;
  }
}

    /* Publications Timeline */

/* Responsive Liquid Glass Timeline */

#publications {
  position: relative;

  --timeline-width: clamp(
    54px,
    calc(22px + 5.15vw),
    96px
  );

  --publication-right: clamp(
    12px,
    calc(15vw - 112px),
    var(--timeline-width)
  );

  padding-left: var(--timeline-width);
  padding-right: var(--publication-right);
}

/* 保持 Publications 标题居中 */

#publications #pub-heading {
  margin-left: calc(-1 * var(--timeline-width));
  margin-right: calc(-1 * var(--publication-right));
}

/* 保证 TorquePods 不会覆盖时间轴 */

#publications :global(.tp-feature) {
  width: 100%;
  max-width: 1200px;
  margin-inline: auto;
}

/* 隐藏原来的静态年份 */

#publications .publication > div:first-child {
  display: none;
}

  
  </style>