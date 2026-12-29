# VayGo frontend audit

## Design direction

**Product** — A travel guide for finding places, attending events, and managing hotel stays in India.  
**Character** — Calm, practical, welcoming.  
**World** — Near-black ink on sage, warm paper surfaces and amber actions.  
**Moments** — Destination photography leads discovery. Maps and forecast charts carry detail where decisions depend on geography or time.  
**Signature** — A globe with routes centered on India and five links beside destination search.

## Scope and evidence

The source review covers the routes in [App.jsx](src/App.jsx), their page components, shared layouts, and UI primitives. The browser pass used mocked data at 1360 and 375 pixels on the landing page, dashboard, events, hotels, sign-in, emergency, places, weather and favorites screens. The admin URL was visited as a regular user, so admin findings come from source. External image and map requests were blocked in the browser pass. It tested fallback states and layout, not production imagery or live availability.

A scan of the page and component sources found 136 full-radius utilities, 52 large shadows, and 31 extra-bold or black font utilities. These are source occurrences, including comments, rather than counts of visible defects. Avatars, status indicators, and compact map controls have good reasons to stay circular.

## Findings and proposed changes

| Area | Finding | Proposed change |
| --- | --- | --- |
| [Global styles](src/index.css) | A full-window grain layer sits over every screen. The theme mixes terracotta, sage, navy and teal. | Remove the grain and set one neutral scale with amber for actions. |
| [Navigation](src/components/layout/Navbar.jsx) and [landing navigation](src/components/landing-page/LandingNavbar.jsx) | Navigation switches styling and action emphasis across layouts. | Keep the existing logo, a 64px bar and a consistent selected-link treatment. |
| [Landing hero](src/components/landing-page/HeroSection.jsx) | A pulsing badge, two-tone headline, three quick actions, glass search and bouncing hint compete with destination search. | Pair a solid search panel with a lazy Three.js globe and direct links to the five services. |
| [Features](src/components/landing-page/FeaturesSection.jsx), [benefits](src/components/landing-page/WhyVayGo.jsx) and [actions](src/components/landing-page/CTASection.jsx) | Colored icon tiles, blurred orbs, generic promises and a waving greeting repeat the hero's emphasis. | Keep the sections in order, use short task descriptions and reserve the strongest action for the next step. |
| [Dashboard](src/pages/Dashboard.jsx) | Empty events stretch to match the favorites grid. Four placeholders can outweigh genuine saved destinations. | Let empty states size to content and use one Add place control. Keep bookings and contribution totals visible first. |
| [Dashboard weather](src/components/dashboard/DashboardWeatherCard.jsx) | Decorative disks and tinted metric boxes compete with temperature. Partial mock data produced NaN on screen. | Use one plain dark panel and aligned readings with units. Show a dash for missing values. |
| [Places](src/components/places/PlacesHero.jsx) and [hotels](src/pages/Hotels.jsx) | Oversized headings, translucent input surfaces and large shadows make equivalent search tasks look unrelated. | Use matched solid search fields, visible focus states and one consistent filter row. |
| [Events](src/pages/Events.jsx) | When the list is empty, both the featured area and grid announce missing results. | Show one empty state below the filters and keep the three time tabs visible. |
| [Detail pages](src/pages/PlaceDetails.jsx), [event details](src/pages/EventDetails.jsx) and [hotel details](src/pages/HotelDetails.jsx) | Tracked labels, emoji placeholders, photo controls and card shadows vary across domains. | Use the same metadata and image fallback patterns, with booking and navigation actions clearly prioritized. |
| [Weather](src/pages/WeatherPage.jsx) | The page loads another font. Forecast panels mix emoji, shadows and chart colors. | Share the app font. Keep color meaningful for air quality, precipitation and temperature. |
| [Map](src/pages/MapPage.jsx) and [emergency](src/pages/EmergencyServices.jsx) | The map and controls need stronger separation from decorative backgrounds. | Use neutral surfaces. Preserve emergency shortcuts, amber call actions, red danger states and map controls. |
| [Bookings](src/pages/MyBookings.jsx), [favorites](src/pages/Favorites.jsx), profile and contributions | Large empty-state icons and lifting cards distract from status, dates and actions. | Keep controls stationary, align dates and counts, and give each empty state one next step. |
| [Authentication](src/components/auth/LoginForm.jsx), reset flows, settings and notifications | Greeting headlines, varying fonts and different border treatments weaken consistency. | Name the task directly and use the same labels, focus rings and error treatment throughout. |
| [Community forms](src/pages/SubmitEvent.jsx) | Letter-spaced banners and pill controls repeat context already in the heading. | Use compact headings and group inputs by task. Retain validation and submission order. |
| [Admin](src/pages/admin/AdminDashboard.jsx) and [sidebar](src/components/admin/AdminSidebar.jsx) | Indigo selection states, floating statistic cards, and uppercased labels create a separate visual identity. | Align navigation and controls to the public app. Keep operational tables dense with stable row heights and right-aligned figures. |
| [UI primitives](src/components/ui) | Generic pill radii and emphasis vary across controls. | Reserve round shapes for avatars and markers. Keep controls at 8px radius and content panels at 6px. |

## Shared design rules

- Use a 1140px landing layout, 56px section spacing and 8, 12, 16 and 28px gaps. Stack search above the globe on smaller screens.
- Use #d3dac6 for the page, #e5e7e0 for panels, #fdfdf9 for paper and #111111 for text. Give primary actions a #cd8407 fill with black labels. Outline secondary actions in ink.
- Set RoundHog first with a system fallback. No licensed font file is distributed. Use 36px display headings, 30px section headings, 14px body text and 15px navigation.
- Keep emergency contacts and the map in separate grid cells. Preserve call links, navigation and functional map controls.
- Stop globe rotation for reduced motion, offscreen content and hidden tabs. The labels remain usable while the globe loads.

## Browser checks

The globe moved normally and stopped after switching to reduced motion. The directory and map had disjoint bounds at 320, 375, 800, 1024 and 1360px. The pharmacy filter returned one matching fixture. The ten route visits had no document overflow at 375px and 1360px. Live services, external map tiles and authenticated writes were outside this mocked pass.

Audit method adapted from [unslop by Damir Sokolovsky](https://heydamir.design/unslop), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
