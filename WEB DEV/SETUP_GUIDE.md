# 🚀 ProfitPilot Setup Guide

## Complete Folder Structure

```
ProfitPilot/
│
├── app/
│   ├── layout.tsx                    # Root layout with metadata & providers
│   ├── page.tsx                      # Main landing page
│   └── globals.css                   # Global styles, Tailwind, animations
│
├── components/
│   ├── ui/
│   │   ├── Button.tsx               # Reusable button with variants
│   │   └── Card.tsx                 # Animated card component
│   │
│   ├── providers/
│   │   ├── SidebarProvider.tsx      # Sidebar state context
│   │   └── ThemeProvider.tsx        # Dark/Light theme context
│   │
│   ├── Features.tsx                  # Feature cards section
│   ├── Footer.tsx                    # Footer with links & AWS badge
│   ├── Hero.tsx                      # Hero section with CTA buttons
│   ├── Loader.tsx                    # Animated loading screen
│   ├── Navbar.tsx                    # Top navigation bar
│   ├── ParticleBackground.tsx        # Canvas particle animation
│   └── Sidebar.tsx                   # Collapsible sidebar navigation
│
├── lib/
│   └── utils.ts                      # Utility functions (cn helper)
│
├── public/                           # Static assets (add images here)
│
├── .eslintrc.json                    # ESLint configuration
├── .gitignore                        # Git ignore rules
├── next.config.mjs                   # Next.js configuration
├── next-env.d.ts                     # Next.js TypeScript definitions
├── package.json                      # Dependencies & scripts
├── postcss.config.mjs                # PostCSS configuration
├── README.md                         # Project documentation
├── tailwind.config.ts                # Tailwind CSS configuration
└── tsconfig.json                     # TypeScript configuration
```

## 📦 Step 1: Install Dependencies

Open your terminal in the project directory and run:

```bash
npm install
```

This will install all required packages:
- React & Next.js
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React
- And all other dependencies

## 🎨 Step 2: Verify Configuration Files

All configuration files are already created:
- ✅ `package.json` - Dependencies defined
- ✅ `tsconfig.json` - TypeScript settings
- ✅ `tailwind.config.ts` - Tailwind customization
- ✅ `next.config.mjs` - Next.js settings
- ✅ `postcss.config.mjs` - PostCSS for Tailwind

## 🚀 Step 3: Run Development Server

```bash
npm run dev
```

The application will start at `http://localhost:3000`

## ✨ Features Included

### 🎭 Components

1. **Loader Component** (`components/Loader.tsx`)
   - Animated ProfitPilot logo
   - Spring animation with rotation
   - Pulsing glow effect
   - Loading progress bar

2. **Navbar Component** (`components/Navbar.tsx`)
   - Sticky top navigation
   - Glass morphism effect
   - Theme toggle (dark/light)
   - Profile avatar button
   - Mobile hamburger menu

3. **Sidebar Component** (`components/Sidebar.tsx`)
   - Auto-collapse after 3 seconds
   - Icon-only mode (collapsed)
   - Smooth expansion on hover
   - 3D icon rotation effects
   - Navigation items:
     - Home
     - Dashboard
     - Clients
     - Forecast
     - Reports
     - Settings

4. **Hero Section** (`components/Hero.tsx`)
   - Animated AWS badge
   - Large gradient heading
   - Three CTA buttons:
     - Launch Dashboard (primary)
     - Learn More (outline)
     - Login (ghost)
   - Dashboard preview mockup
   - Animated stats cards

5. **Features Section** (`components/Features.tsx`)
   - Three feature cards:
     - **Profit Analytics** (Blue gradient)
     - **Smart Forecasting** (Purple gradient)
     - **Growth Insights** (Orange gradient)
   - Slide-up animations on scroll
   - Hover effects with scale
   - Additional CTA section

6. **Footer Component** (`components/Footer.tsx`)
   - Brand logo
   - Links section
   - AWS powered badge
   - Copyright info
   - Gradient divider line

7. **Particle Background** (`components/ParticleBackground.tsx`)
   - Canvas-based animation
   - 50 floating particles
   - Connected lines
   - Responsive to window resize

### 🎨 UI Components

1. **Button** (`components/ui/Button.tsx`)
   - Variants: default, outline, ghost, link
   - Sizes: sm, default, lg, icon
   - Gradient backgrounds
   - Hover effects with scale

2. **Card** (`components/ui/Card.tsx`)
   - Glass morphism effect
   - Hover lift animation
   - Border glow on hover

### 🔧 Utilities

1. **cn function** (`lib/utils.ts`)
   - Merges Tailwind classes
   - Prevents class conflicts

2. **Context Providers** (`components/providers/`)
   - `SidebarProvider`: Manages sidebar open/close state
   - `ThemeProvider`: Manages dark/light theme

## 🎨 Styling Features

### Custom CSS Classes

**In `app/globals.css`:**

- `.text-gradient` - Blue to purple gradient text
- `.glow-effect` - Blue neon glow shadow
- `.grid-glow` - Grid pattern background
- `.glass-effect` - Frosted glass effect

### Color Scheme

- **Background**: Dark slate with blue undertones
- **Primary**: Blue (#3B82F6)
- **Secondary**: Purple (#A855F7)
- **Accent**: Pink (#EC4899)
- **Text**: White / Slate gray

### Animations

- `float` - Vertical floating motion
- `glow` - Pulsing opacity
- `accordion-down` - Expand animation
- `accordion-up` - Collapse animation

## 🔥 Key Features Explained

### 1. Loading Animation
- Logo fades in with rotation
- Scale spring animation
- Pulsing glow ring
- Progress bar
- Auto-dismisses after 2.5s

### 2. Sidebar Behavior
- Starts collapsed (icons only)
- Expands on hover
- Auto-collapses after 3 seconds
- Smooth width transitions
- 3D icon rotations

### 3. Hero Section
- AWS SageMaker badge
- Gradient text headings
- Three-button CTA group
- Dashboard mockup with:
  - Browser chrome
  - Grid background
  - Animated stat cards

### 4. Feature Cards
- Scroll-triggered animations
- Staggered appearance
- Gradient icon backgrounds
- Hover lift effect
- Responsive grid layout

### 5. Theme System
- Dark mode by default
- Toggle in navbar
- Persists across sessions
- Smooth transitions

## 📱 Responsive Design

- **Mobile** (< 768px): Single column, hamburger menu
- **Tablet** (768px - 1024px): Two columns, collapsible sidebar
- **Desktop** (> 1024px): Three columns, auto-expanding sidebar

## 🎯 Next Steps

### Add Real Data
1. Connect to AWS services
2. Integrate AWS Cognito for auth
3. Set up AWS SageMaker for predictions
4. Connect DynamoDB for data storage

### Enhance Features
1. Add client management pages
2. Create dashboard with charts
3. Build forecasting interface
4. Implement settings page

### Deploy
1. Push to GitHub
2. Deploy to Vercel
3. Configure custom domain
4. Set up environment variables

## 🐛 Troubleshooting

### Issue: TypeScript Errors

**Solution:** The errors shown are expected before `npm install`. They will resolve after installing dependencies.

### Issue: Port Already in Use

**Solution:** 
```bash
# Kill process on port 3000
npx kill-port 3000

# Or use a different port
npm run dev -- -p 3001
```

### Issue: Styles Not Loading

**Solution:**
```bash
# Rebuild Tailwind
npm run dev
# Or clear Next.js cache
rm -rf .next
npm run dev
```

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Framer Motion Guide](https://www.framer.com/motion/)
- [Lucide Icons](https://lucide.dev/)

## 🎓 Code Documentation

### Component Props

**Button Component:**
```typescript
variant?: "default" | "outline" | "ghost" | "link"
size?: "default" | "sm" | "lg" | "icon"
```

**Card Component:**
```typescript
className?: string
children: React.ReactNode
```

### Context Hooks

**useSidebar:**
```typescript
const { isOpen, toggleSidebar, setIsOpen } = useSidebar();
```

**useTheme:**
```typescript
const { theme, toggleTheme } = useTheme();
```

## 🌟 Best Practices

1. **Performance**: Components use `motion` for smooth 60fps animations
2. **Accessibility**: Semantic HTML and ARIA labels
3. **SEO**: Meta tags configured in `layout.tsx`
4. **Code Quality**: TypeScript for type safety
5. **Maintainability**: Component-based architecture

---

## 🎉 You're All Set!

Run `npm run dev` and visit `http://localhost:3000` to see your ProfitPilot landing page!

For questions or issues, refer to the main README.md file.
