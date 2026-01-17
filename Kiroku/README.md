Project Title: Kiroku - High-Performance Anime Discovery Dashboard

Overview
Kiroku (Japanese for Record) is a modern, high-performance web application designed for anime discovery and personalized tracking. Built as a major project for the final year of a Bachelor of Computer Applications (BCA) degree, the platform focuses on providing a "clinical" and minimalist user interface inspired by premium dashboard aesthetics.

The application utilizes a sophisticated frontend architecture to deliver an immersive, app-like experience within the browser, moving away from traditional static web layouts to a dynamic, multi-column system.

Core Features
Independent Viewport Architecture: Utilizes a locked-height layout with independent scrolling for the main content grid and the deep-data sidebar, ensuring the navigation context is never lost.

Real-time Search with Debouncing: Implemented a custom useDebounce hook to optimize API calls to the Jikan (MAL) database, reducing network overhead and preventing rate-limiting.

Dynamic Information Layer: A context-aware details panel that renders synopses, metadata, and high-resolution posters using advanced CSS techniques like blurred-background scaling.

Reactive Visual Feedback: Real-time state management ensures that active records are visually highlighted in the grid, providing a clear link between the list and the details sidebar.

Staggered Motion Design: Leverages Framer Motion for staggered entrance animations and smooth layout transitions, enhancing the "masterpiece" quality of the user experience.

Technical Stack
Frontend: React.js with Hooks and Functional Components.

Styling: Tailwind CSS (v4) for a utility-first, responsive design.

Animations: Framer Motion for layout and entrance effects.

Icons: Lucide-React for a consistent and sharp icon system.

API: Jikan (Official MyAnimeList API) for live data fetching.

Version Control: Private Git repository for source management.

Current Project Status
The frontend infrastructure is currently optimized for discovery and data visualization. The upcoming development phase for this 6th-semester project involves implementing a full-stack architecture with Node.js and PostgreSQL/MySQL to enable user authentication and persistent watchlist storage.