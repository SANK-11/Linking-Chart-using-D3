# 🔗 Linking Charts & Adding Interactivity (D3.js)

Build an interactive interface in **D3.js (v7)** that links a **treemap** and a **Sankey diagram**. Users paste text into a textarea; the app parses the characters, renders a hierarchical treemap (vowels, consonants, punctuation), and on rectangle click, generates a Sankey diagram showing character flow (preceding → selected → following). Tooltips and interactions tie everything together.

---

## ✨ What this project does

- Parse user-entered text into a **string dataset**
- Visualize character **distribution** in a **treemap**
- Visualize character **flow context** in a **Sankey diagram**
- **Link** the two charts via click interactions
- Provide **interactive tooltips** that follow the cursor

![Interface Example](imgs/interface.png)
![Interface ](imgs/click_treemap.gif)
![Check](imgs/tooltip_treemap.gif)
---

## 🧠 Data Model

The dataset is derived from the textarea content and includes three character classes:

- **Consonants:** `bcdfghjklmnpqrstvwxz`
- **Vowels:** `aeiouy` (treat `y` as a vowel, **case-insensitive**)
- **Punctuation:** `.,!?:;` (you may support more)

Ignore spaces, line breaks, tabs, and other symbols (e.g., `$ @ " …`).

**Example input**
```text
 Lorem Ipsum Dolor Sit Amet! Consectetur Adipiscing elit?
```

**Example vowel counts (case-insensitive)**
```
a: 2, e: 5, i: 6, o: 4, u: 2, y: 0
```

You will construct a **hierarchical structure** suitable for a treemap:
- Root
  - Vowels
    - a, e, i, o, u, y
  - Consonants
    - b, c, d, …
  - Punctuation
    - ., !, ?, :, ;, …

---



## 🧩 Implementation Guide

### 1) Treemap (Character Distribution)

- On **Submit**, read the textarea text, rebuild the data structures, and (re)draw the treemap inside `#treemap_div`.
- Keep the chart **centered** and within margins inside its SVG.
- Use a **categorical color scale** (e.g., from `d3-scale-chromatic`) to color groups:
  - One color for vowels
  - One for consonants
  - One for punctuation
- Apply **1px black stroke** and small **padding** between rectangles.
- Build the hierarchy in the format expected by `d3.treemap()`.
- Reference example: [D3 Graph Gallery — Treemap (v6/7-compatible)](https://d3-graph-gallery.com/graph/treemap_custom.html)

**Tooltip (treemap)**  
Show the character and count on hover. Tooltip follows the cursor and hides on mouseout.

---

### 2) Sankey Diagram (Character Flow)

- **Click** a treemap rectangle to render a Sankey in the bottom-right panel.
- **Columns:**
  - **Left:** Characters **before** the selected character (counts)
  - **Middle:** The **selected** character (count)
  - **Right:** Characters **after** the selected character (counts)
- **Nodes:** Same colors as treemap groups; add slight vertical spacing and **1px black border**.
- **Update** the Sankey when a different treemap character is clicked.
- **Clear** the Sankey when a new text submission happens.
- Update the panel title to:
  - `Character flow for ...` when empty
  - `Character flow for 'x'` when loaded


---

### 3) Tooltips (Both Charts)

- **Treemap:** `Character 'x' appears COUNT times.`
- **Sankey:**
  - **Left node:** `Character 'left' flows into 'selected' COUNT times.`
  - **Middle node:** `Character 'selected' appears COUNT times.`
  - **Right node:** `Character 'selected' flows into 'right' COUNT times.`

**Implementation Tips**
- Use a hidden `<div>` for the tooltip; on hover, populate content, show it, and position it under the mouse (`mouseover`, `mousemove`, `mouseout`).

---

## 📐 Layout & Styling Notes

- Keep reasonable **margins** so elements don’t clip at SVG edges.
- Group rectangles logically in both charts for clarity.
- Prefer **case-insensitive** counting.
- Ensure the Sankey dataset matches the format required by your chosen library.

---

