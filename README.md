# 🖼️ BuroCratik Image Trail Animation

A smooth, GPU-accelerated cursor trail effect that displays images following your mouse movement — inspired by [BuroCratik](https://www.burocratik.com/). Built with vanilla JavaScript and optimized for performance.

![Preview](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)
![Vanilla JS](https://img.shields.io/badge/Vanilla-JavaScript-yellow)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Cursor Trail Effect** | Images appear and follow your cursor as you move within the container |
| **Scroll Trail Support** | Trail images also spawn during scroll interactions |
| **Idle Cursor Spawning** | Images continue appearing when cursor is stationary in the container |
| **Smooth Animations** | Scale-in/out transitions with customizable easing curves |
| **Random Rotation** | Each image spawns with slight random rotation for organic feel |
| **GPU Accelerated** | Uses CSS transforms for smooth 60fps animations |
| **Performance Optimized** | Object pooling, image preloading, throttled events |

---

## 🚀 Quick Start

### 1. Clone or Download

```bash
git clone https://github.com/Thakuma07/BuroCratik-ImageTrailAnimation.git
cd BuroCratik-ImageTrailAnimation
```

### 2. Add Your Images

Place 15 images in the `assets/` folder named:
```
assets/
├── img1.jpg
├── img2.jpg
├── img3.jpg
...
└── img15.jpg
```

### 3. Open in Browser

Simply open `index.html` in your browser — no build tools required!

---

## 📁 Project Structure

```
BuroCratik Image Trail/
├── assets/               # Trail images (img1.jpg - img15.jpg)
│   ├── img1.jpg
│   ├── img2.jpg
│   └── ... (15 images total)
├── font/                 # Custom fonts
│   ├── ppneuemontreal-book.otf
│   └── AkkuratMono-Regular.ttf
├── index.html            # Main HTML structure
├── styles.css            # Styling and animations
├── script.js             # Core animation logic
└── README.md             # This file
```

---

## ⚙️ Configuration

All animation parameters are configurable in `script.js`:

```javascript
const config = {
    imageCount: 15,           // Number of images to cycle through
    imageLifespan: 550,       // How long each image stays visible (ms)
    removalDelay: 50,         // Delay between image removals (ms)
    mouseThreshold: 100,      // Pixels cursor must move to spawn new image
    scrollThreshold: 50,      // Scroll throttle threshold (ms)
    idleCursorInterval: 300,  // Spawn interval when cursor is idle (ms)
    inDuration: 750,          // Scale-in animation duration (ms)
    outDuration: 1000,        // Scale-out animation duration (ms)
    inEasing: "cubic-bezier(.07,.5,.5,1)",   // Entry easing curve
    outEasing: "cubic-bezier(.87, 0, .13, 1)", // Exit easing curve
    poolSize: 30,             // Object pool size for DOM reuse
};
```

### Configuration Tips

| Parameter | Effect |
|-----------|--------|
| ↑ `imageLifespan` | Images stay longer, more overlap |
| ↓ `mouseThreshold` | More images spawn, denser trail |
| ↑ `inDuration` | Slower, more dramatic entrances |
| ↓ `idleCursorInterval` | Faster spawning when idle |

---

## 🎨 Styling

The trail images are styled in `styles.css`:

```css
.trail-img {
    position: absolute;
    width: 200px;              /* Image size */
    height: 200px;
    object-fit: cover;         /* Crop to fit */
    border-radius: 4px;        /* Rounded corners */
    transform-origin: center;
    pointer-events: none;      /* Click-through */
    will-change: transform;    /* GPU acceleration hint */
}
```

### Customization Ideas

- **Change image size**: Modify `width` and `height`
- **Add shadows**: `box-shadow: 0 10px 30px rgba(0,0,0,0.3);`
- **Rounded images**: `border-radius: 50%;`
- **Grayscale effect**: `filter: grayscale(100%);`

---

## ⚡ Performance Optimizations

This implementation includes several performance optimizations:

### 1. Image Preloading
All images are preloaded on page load to prevent loading jank during animation.

### 2. Object Pooling
DOM elements are reused instead of created/destroyed, reducing garbage collection overhead.

### 3. Cached Bounding Rectangle
`getBoundingClientRect()` is cached and only refreshed every 100ms instead of every frame.

### 4. Optimized Distance Calculation
Uses squared comparison instead of `Math.sqrt()` for faster distance checks.

### 5. Smart Animation Loop
The `requestAnimationFrame` loop only runs when:
- Cursor is inside the container, OR
- There are active trail images to animate

### 6. Throttled Event Listeners
- `mousemove`: Throttled to ~60fps (16ms)
- `scroll`: Uses passive listeners with throttling

### 7. Combined Event Handlers
Duplicate scroll handlers merged into a single listener.

---

## 🔗 Dependencies

| Library | Version | Purpose | Required |
|---------|---------|---------|----------|
| [Lenis](https://github.com/studio-freight/lenis) | 1.0.42 | Smooth scrolling | Optional |

Lenis is loaded via CDN and provides smooth scrolling. The animation works without it — a warning will appear in console if unavailable.

---

## 🌐 Browser Support

| Browser | Supported |
|---------|-----------|
| Chrome | ✅ |
| Firefox | ✅ |
| Safari | ✅ |
| Edge | ✅ |
| IE11 | ❌ |

---

## 📜 How It Works

```
┌─────────────────────────────────────────────────────────────┐
│                     Animation Flow                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. User moves cursor into .trail-container                 │
│                    ↓                                        │
│  2. mousemove event triggers (throttled to 60fps)           │
│                    ↓                                        │
│  3. Check if cursor moved beyond threshold                  │
│                    ↓                                        │
│  4. Get pooled <img> element (or create new)                │
│                    ↓                                        │
│  5. Position at cursor, apply scale(0) + rotation           │
│                    ↓                                        │
│  6. Trigger CSS transition → scale(1)                       │
│                    ↓                                        │
│  7. After imageLifespan, trigger scale(0) exit              │
│                    ↓                                        │
│  8. Return element to pool for reuse                        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Development

### Local Development

```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx serve .

# Using PHP
php -S localhost:8000
```

### Adding More Images

1. Add images to `assets/` folder (naming: `img16.jpg`, `img17.jpg`, etc.)
2. Update `imageCount` in config:
   ```javascript
   const config = {
       imageCount: 20, // Updated count
       // ...
   };
   ```

---

## 📝 License

MIT License — feel free to use in personal and commercial projects.

---

## 🙏 Credits

- Original concept inspired by [BuroCratik](https://www.burocratik.com/)
- Smooth scrolling by [Lenis](https://github.com/studio-freight/lenis)
- Developed by [thakuma.dev](https://thakuma.dev)

---

## 📬 Contact

For questions or suggestions, reach out via:
- Website: [thakuma.dev](https://thakuma.dev)
- GitHub: [@Thakuma07](https://github.com/Thakuma07)
