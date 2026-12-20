<script lang="ts">
    import { publications } from "@/data/publications";
  
    const papers = [...publications].sort((a, b) => b.year - a.year);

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
  
    function preview(i: number, event: PointerEvent) {
      if (
        event.pointerType === "mouse" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        active = i;
      }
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
      class="font-display text-4xl md:text-5xl italic text-stone-800 mb-10 text-center"
    >
      Publications
    </h2>
  
    <div class="max-w-[1200px] mx-auto space-y-16">
  
      {#each papers as paper, i (paper.slug)}
  
        {@const primary = paper.links.find(link => link.label === "Paper") ?? paper.links[0]}
  
        <article class="publication">
  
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

/* Liquid Glass Button */

.glass-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  padding: 11px 24px;
  border-radius: 999px;

  font-size: 15px;
  font-weight: 500;
  letter-spacing: -0.015em;
  color: #292524;
  text-decoration: none;

  background: linear-gradient(
    145deg,
    rgba(255, 255, 255, 0.8),
    rgba(235, 235, 235, 0.35)
  );

  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);

  border: 1px solid rgba(255, 255, 255, 0.85);

  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 1),
    inset 0 -1px 2px rgba(0, 0, 0, 0.05),
    0 2px 6px rgba(0, 0, 0, 0.04),
    0 6px 18px rgba(0, 0, 0, 0.06);

  overflow: hidden;
  isolation: isolate;
  cursor: pointer;

  transition:
    transform 0.4s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.4s ease;
}

/* Glass reflection */

.glass-button::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;

  background: linear-gradient(
    115deg,
    transparent 20%,
    rgba(255, 255, 255, 0.85) 48%,
    transparent 75%
  );

  transform: translateX(-120%);
  transition: transform 0.65s ease;
  pointer-events: none;
}

/* Hover */

.glass-button:hover {
  transform: translateY(-2px) scale(1.035);

  box-shadow:
    inset 0 1px 2px rgba(255, 255, 255, 1),
    inset 0 -1px 2px rgba(0, 0, 0, 0.04),
    0 4px 10px rgba(0, 0, 0, 0.06),
    0 10px 24px rgba(0, 0, 0, 0.09);
}

.glass-button:hover::before {
  transform: translateX(120%);
}

/* Press */

.glass-button:active {
  transform: scale(0.96);
  transition-duration: 0.12s;
}

.glass-button:focus-visible {
  outline: 2px solid #78716c;
  outline-offset: 4px;
}

@media (prefers-reduced-motion: reduce) {
  .glass-button,
  .glass-button::before {
    transition: none;
    transform: none !important;
  }
}
  </style>