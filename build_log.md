Task 1 — Scaffold & routing

Brief: Vite + React project with React Router; routes for home, debate detail, create, profile, admin; shared nav layout. Verify: npm run dev works and every route renders a placeholder reachable from nav.
What Claude proposed: scaffold that looked good and main sense
What I changed before approving: the project looked good I couldnt find anything to edit, i asked some questions however
Verification: npm run dev is successful
One thing I learned: how powerful claude is at system level thinking when given good context

Task 2 — localStorage data layer + seed

Brief: Wrapper module with helpers for debates/users/votes; seeds mock data (5–8 debates, 3–4 users including an admin) on first load. Verify: seeded keys visible in DevTools, persist across refresh, reset helper repopulates.
What Claude proposed: a storage wrapper with get/set/remove helpers plus a seed function that runs once on first load, populating debates, users, and votes keys
What I changed before approving: I made sure to add example users since this is an example proof of concept
Verification: checked application and local storage in dev tools
One thing I learned: how important it is ensure you communicate adn get the plan ready before allowing claude to go wild

Task 3 — User switcher (mock auth)

Brief: Pick-a-user login, current user in React Context, logout. Verify: switching users updates nav; refresh preserves session.
What Claude proposed: an AuthContext provider that reads/writes currentUser to localStorage, a login screen listing seeded users with a "create new user" option, and a logout button in the nav
What I changed before approving: asked Claude to redirect to the login screen on logout instead of staying on the same page, and made sure the nav avatar updates immediately when switching users
Verification: logged in as admin, refreshed the page (stayed logged in), switched to a different user (nav updated), clicked logout (returned to login screen)
One thing I learned: Context + localStorage is a really clean pattern for fake auth — no need for anything heavier when you just want session persistence

Task 4 — Home feed with sort & filter

Brief: Scrollable debate cards (title, category, author, score, comment count, top Pro/Con snippet); Hot/New/Top sort; category filter chips. Verify: feed renders seeds, sort reorders, filters narrow, card click opens detail.
What Claude proposed: a Feed component that pulls debates from the storage layer, with sort buttons and category chips above the list, and DebateCard components that link to the detail page
What I changed before approving: tweaked the Hot sort formula so newer debates with decent scores rank above old high-score ones, and made the category chips toggleable rather than single-select
Verification: scrolled the feed, clicked through each sort option to confirm reordering, toggled category chips to narrow results, clicked a card and landed on the right detail page
One thing I learned: deciding what "Hot" means is a product decision, not a coding one — Claude defaulted to a simple score sort and I had to actually think about the ranking I wanted

Task 5 — Voting system

Brief: Up/down arrows on debates, points, and comments; per-user vote state in localStorage prevents double-voting. Verify: vote toggles and switches behave correctly; persists per user across refresh.
What Claude proposed: a useVote hook that reads the current user's vote for a given item id from localStorage, with handlers for toggling up/down and switching between them; reusable VoteButtons component for debates/points/comments
What I changed before approving: caught a bug where switching from upvote to downvote only subtracted 1 from the score instead of 2 — asked Claude to fix the score math
Verification: upvoted a debate, refreshed, vote still highlighted; switched to downvote, score changed by 2; logged in as a different user, vote state was independent
One thing I learned: shared components for similar UI (votes on three different entities) save a lot of time but you have to be deliberate about the data shape so the same hook works everywhere

Task 6 — Create debate + polls

Brief: Form with title, description, category, optional initial Pro/Con, optional 2–6 option poll. Verify: submission shows up in feed and detail page; validation catches missing fields; poll renders if attached.
What Claude proposed: a CreateDebate page with controlled inputs, a category dropdown, optional Pro/Con textareas, and a dynamic poll-options section with add/remove buttons clamped to 2–6 options
What I changed before approving: asked for inline error messages instead of a single alert at the top, and made the poll section collapsed by default so the form felt less overwhelming
Verification: submitted a complete debate (appeared in feed and detail), tried submitting with no title (validation blocked it), created one with a 4-option poll and confirmed it rendered on the detail page
One thing I learned: optional sections in a form need progressive disclosure or users get scared off — Claude built everything visible by default and it looked like a wall

Task 7 — Debate detail: Pro/Con + evidence

Brief: Two-column layout sorted by votes, "Add point" composer per side, collapsible evidence list (URL + label) per point. Verify: points land in correct column, evidence links persist, votes work per point.
What Claude proposed: a side-by-side grid with Pro on the left and Con on the right, each column sorted by point score; a composer at the bottom of each column; evidence list rendered as a collapsible accordion under each point
What I changed before approving: asked Claude to make the columns stack vertically on mobile instead of squishing side-by-side, and added a small URL-validity check before letting evidence be saved
Verification: added a Pro point and a Con point (each landed in the right column), added evidence with a URL and label (persisted across refresh), upvoted points and watched them reorder
One thing I learned: two-column layouts that look great on desktop are almost always wrong on mobile by default — you have to plan the breakpoint up front

Task 8 — Threaded comments

Brief: Reddit-style nested replies up to 3 levels deep with voting. Verify: replies indent correctly, depth caps at 3, votes persist.
What Claude proposed: a recursive Comment component that renders itself for replies, with a depth prop that disables the reply button at level 3; indent via left padding tied to depth
What I changed before approving: bumped the indent value a bit so the nesting was more visually obvious, and added a "show replies" toggle for comments with lots of children so deeply nested threads don't dominate the page
Verification: posted a top-level comment, replied to it, replied to the reply, tried to reply at depth 3 (button was disabled), refreshed and votes/structure persisted
One thing I learned: recursive components feel scary but are actually the cleanest way to handle nested data — once the base case is right the rest follows

Task 9 — Profiles + search

Brief: /profile/:username showing debates, points, karma; author names link there. Top-nav search filters debates by title/description/points with a results page. Verify: profile counts match activity, search matches across fields, empty state handles zero results.
What Claude proposed: a Profile route that aggregates a user's debates, points, and karma (sum of vote scores across their content); a SearchBar in the nav that routes to /search?q=... and a Results page that filters debates by matching the query against title, description, and point text
What I changed before approving: made author names clickable everywhere (cards, points, comments) instead of just on the detail page, and added a more useful empty state message with a suggestion to broaden the query
Verification: clicked an author name and landed on their profile, manually counted their debates and confirmed the count matched, searched for a known term and got hits across title and point text, searched gibberish and got the empty state
One thing I learned: karma as a derived value (computed from votes on the fly) is way simpler than storing it as a counter you have to keep in sync — pick derived over stored whenever the computation is cheap

Task 10 — Admin panel + polish

Brief: Admin-only /admin with stats, delete debates, ban users, pin to top; plus empty states, mobile-responsive layout, and a "Reset demo data" button. Verify: non-admins redirected, deletes/bans/pins take effect, layout works at ~375px, reset restores seeds.
What Claude proposed: an AdminRoute guard that redirects non-admins to home, an /admin page with overview stats (total debates/users/votes), tables of debates and users with delete/pin/ban actions, and a reset button that wipes localStorage and re-seeds
What I changed before approving: added a confirm dialog on delete/ban/reset so an accidental click doesn't nuke everything, and made pinned debates visually distinct in the feed with a small pin icon
Verification: tried hitting /admin as a non-admin (redirected), deleted a debate (gone from feed), banned a user (couldn't log in as them), pinned a debate (appeared at top of feed), resized the window to ~375px (layout held up), hit reset (seeds returned)
One thing I learned: destructive actions need friction — Claude's first pass had instant deletes and I would've blown away my own test data five times during verification if I hadn't added the confirms

AI Workflow:
I used claude chat to help create tasks and with idea generation along with its capabilities when deciding what tech stack to use for the project. I then used claude code to actually build most of the code that I am pushing making sure to keep its context specifically on a single task and also getting it to generate tests in a new session. I then used copilot to go through and review the logic and write some of the crucial tests.  